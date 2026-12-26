// Envoi des invitations e-mail Nomadly, adultes seulement.
// Chaque destinataire reçoit son propre code nominatif : envoyer ou
// renvoyer à l'un ne remplace que son code, jamais celui des autres.
// Le code ne donne aucun accès : demande puis approbation du propriétaire.
// La clé Resend et la clé service_role restent côté serveur Supabase :
// jamais dans le client, jamais dans le dépôt, jamais dans les journaux.
import { buildInvitationEmail } from './email.ts';

const SUPABASE_URL = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const FROM_EMAIL = Deno.env.get('NOMADLY_FROM_EMAIL')?.trim() || 'bonjour@nomadlytravel.com';
const SITE_URL = (Deno.env.get('NOMADLY_SITE_URL')?.trim() || 'https://nomadlytravel.com').replace(/\/+$/, '');
const IOS_APP_URL = Deno.env.get('NOMADLY_IOS_APP_URL') ?? null;
const ANDROID_APP_URL = Deno.env.get('NOMADLY_ANDROID_APP_URL') ?? null;

const ORIGINES_AUTORISEES = new Set([
  'https://nomadlytravel.com',
  'https://www.nomadlytravel.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

function corsHeaders(req: Request): HeadersInit {
  const origine = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ORIGINES_AUTORISEES.has(origine) ? origine : 'https://nomadlytravel.com',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

function json(req: Request, corps: unknown, statut = 200): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: { ...corsHeaders(req), 'Content-Type': 'application/json' },
  });
}

interface Recipient {
  journal_id: string;
  participant_client_key: string;
  email: string;
  name: string;
  attempt: number;
  // Code nominatif propre à ce destinataire, généré côté serveur.
  // Jamais de code global partagé entre destinataires.
  invitation_id: string;
  code: string;
  expires_at: string;
  role?: string;
  invited_name?: string;
}

interface PreparedInvite {
  code: string | null;
  expires_at: string | null;
  sender_name: string;
  sender_email?: string | null;
  trip: {
    id: string;
    title: string;
    destination: string;
    start_date: string | null;
    end_date: string | null;
  };
  recipients: Recipient[];
  skipped: Array<Record<string, unknown>>;
}

async function serviceRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let data: unknown = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!response.ok) {
    const message = String((data as Record<string, unknown> | null)?.message ?? '');
    if (/not trip owner/i.test(message)) throw new Error('not_trip_owner');
    if (/invalid invite/i.test(message)) throw new Error('invalid_invite_request');
    throw new Error('invite_prepare_failed');
  }
  return data as T;
}

async function completeJournal(
  journalId: string,
  status: 'sent' | 'failed',
  providerMessageId: string | null,
  errorCode: string | null,
): Promise<void> {
  await serviceRpc('complete_nomadly_invite_email', {
    p_journal_id: journalId,
    p_status: status,
    p_provider_message_id: providerMessageId,
    p_error_code: errorCode,
  });
}

async function sendWithResend(recipient: Recipient, prepared: PreparedInvite) {
  // Défense : sans code nominatif valide pour ce destinataire précis,
  // aucun e-mail ne part (journal marqué failed, renvoi possible).
  const code = String(recipient.code ?? '').toLowerCase();
  const expiresAt = String(recipient.expires_at ?? '');
  if (!/^[a-f0-9]{32}$/.test(code)
    || Number.isNaN(new Date(expiresAt).getTime())
    || new Date(expiresAt).getTime() <= Date.now()) {
    throw new Error('invite_code_missing');
  }
  const joinUrl = `${SITE_URL}/rejoindre#code=${code}`;
  const email = buildInvitationEmail({
    senderName: prepared.sender_name,
    recipientName: recipient.invited_name || recipient.name,
    tripTitle: prepared.trip.title,
    destination: prepared.trip.destination,
    startDate: prepared.trip.start_date,
    endDate: prepared.trip.end_date,
    joinUrl,
    siteUrl: SITE_URL,
    inviteCode: code,
    expiresAt,
    iosAppUrl: IOS_APP_URL,
    androidAppUrl: ANDROID_APP_URL,
  });

  const senderDisplay = prepared.sender_name.replace(/[\r\n<>"]/g, '').trim().slice(0, 60) || 'Un voyageur Nomadly';
  const ownerReplyTo = typeof prepared.sender_email === 'string'
    && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(prepared.sender_email.trim())
    ? prepared.sender_email.trim().toLowerCase()
    : FROM_EMAIL;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Même tentative relancée par le réseau : Resend ne renvoie pas un doublon.
      'Idempotency-Key': `nomadly-invite-${recipient.journal_id}-${recipient.attempt}`,
    },
    body: JSON.stringify({
      from: `${senderDisplay} via Nomadly <${FROM_EMAIL}>`,
      to: [recipient.email],
      reply_to: ownerReplyTo,
      subject: email.subject,
      html: email.html,
      text: email.text,
      tags: [{ name: 'type', value: 'trip_invite' }],
    }),
  });
  const text = await response.text();
  let data: Record<string, unknown> | null = null;
  try { data = text ? JSON.parse(text) as Record<string, unknown> : null; } catch { data = null; }
  if (!response.ok || typeof data?.id !== 'string') {
    const providerCode = String(data?.name ?? data?.error ?? `resend_${response.status}`)
      .toLowerCase().replace(/[^a-z0-9_:-]/g, '_').slice(0, 80);
    throw new Error(providerCode || 'resend_send_failed');
  }
  return data.id;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'method_not_allowed' }, 405);

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY || !RESEND_API_KEY) {
    return json(req, { error: 'invite_email_not_configured' }, 503);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(FROM_EMAIL) || !FROM_EMAIL.endsWith('@nomadlytravel.com')) {
    return json(req, { error: 'invite_email_not_configured' }, 503);
  }

  const authorization = req.headers.get('authorization') ?? '';
  if (!/^Bearer\s+.+/i.test(authorization)) return json(req, { error: 'unauthorized' }, 401);

  let user: { id?: string };
  try {
    const userResponse = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: authorization },
    });
    if (!userResponse.ok) return json(req, { error: 'unauthorized' }, 401);
    user = await userResponse.json() as { id?: string };
  } catch {
    return json(req, { error: 'unauthorized' }, 401);
  }
  if (!user.id) return json(req, { error: 'unauthorized' }, 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json() as Record<string, unknown>;
  } catch {
    return json(req, { error: 'invalid_invite_request' }, 400);
  }
  const tripId = String(body.trip_id ?? '');
  const clientKeys = body.client_keys === undefined || body.client_keys === null
    ? null
    : Array.isArray(body.client_keys)
      ? body.client_keys.map(String)
      : null;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId)
    || (body.client_keys !== undefined && body.client_keys !== null && clientKeys === null)
    || (clientKeys && (clientKeys.length > 20 || clientKeys.some((key) => !/^adult-[0-9]+$/.test(key))))) {
    return json(req, { error: 'invalid_invite_request' }, 400);
  }

  let prepared: PreparedInvite;
  try {
    prepared = await serviceRpc<PreparedInvite>('prepare_nomadly_invite_emails', {
      p_trip_id: tripId,
      p_owner_id: user.id,
      p_client_keys: clientKeys,
      p_resend: body.resend === true,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'invite_prepare_failed';
    return json(req, { error: code }, code === 'not_trip_owner' ? 403 : 500);
  }

  const results: Array<Record<string, unknown>> = [];
  // Plus de code global : chaque destinataire part avec le sien. L'échec
  // d'un envoi ne touche ni le code ni l'e-mail des autres destinataires.
  // Les codes ne sont jamais renvoyés au client ni journalisés ici.
  const codesVus = new Set<string>();
  for (const recipient of prepared.recipients ?? []) {
    try {
      const code = String(recipient.code ?? '').toLowerCase();
      if (codesVus.has(code)) throw new Error('invite_code_duplicate');
      codesVus.add(code);
      const providerMessageId = await sendWithResend(recipient, prepared);
      await completeJournal(recipient.journal_id, 'sent', providerMessageId, null);
      results.push({
        participant_client_key: recipient.participant_client_key,
        email: recipient.email,
        status: 'sent',
        invitation_id: recipient.invitation_id ?? null,
        expires_at: recipient.expires_at ?? null,
      });
    } catch (error) {
      const errorCode = error instanceof Error ? error.message : 'send_failed';
      try {
        await completeJournal(recipient.journal_id, 'failed', null, errorCode);
      } catch {
        // Le journal restera sending puis récupérable après 15 minutes.
      }
      results.push({
        participant_client_key: recipient.participant_client_key,
        email: recipient.email,
        status: 'failed',
        error_code: errorCode,
        invitation_id: recipient.invitation_id ?? null,
        expires_at: recipient.expires_at ?? null,
      });
    }
  }

  return json(req, {
    code: null,
    expires_at: null,
    sent: results.filter((r) => r.status === 'sent').length,
    failed: results.filter((r) => r.status === 'failed').length,
    skipped: prepared.skipped,
    results,
  });
});
