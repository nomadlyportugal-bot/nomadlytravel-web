export interface InvitationEmailInput {
  senderName: string;
  recipientName: string;
  tripTitle: string;
  destination: string;
  startDate?: string | null;
  endDate?: string | null;
  joinUrl: string;
  siteUrl: string;
  inviteCode: string;
  expiresAt: string;
  iosAppUrl?: string | null;
  androidAppUrl?: string | null;
}

export const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const clean = (value: unknown, fallback: string, max = 120): string => {
  const text = String(value ?? '').trim().slice(0, max);
  return text || fallback;
};

/** Seuls les liens stores officiels explicitement configurés sont affichés. */
export function officialStoreUrl(value: unknown, platform: 'ios' | 'android'): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    const host = platform === 'ios' ? 'apps.apple.com' : 'play.google.com';
    return url.protocol === 'https:' && url.hostname === host ? url.toString() : null;
  } catch {
    return null;
  }
}

export const formatInviteCode = (code: string): string =>
  code.toLowerCase().replace(/[^a-f0-9]/g, '').replace(/(.{4})/g, '$1-').replace(/-$/, '').toUpperCase();

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}

function formatExpiry(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'dans 7 jours';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon',
  }).format(date);
}

export function buildInvitationEmail(input: InvitationEmailInput) {
  const sender = clean(input.senderName, 'Un voyageur Nomadly', 60);
  const recipient = clean(input.recipientName, 'voyageur', 60);
  const trip = clean(input.tripTitle, 'un voyage Nomadly');
  const destination = clean(input.destination, 'Destination à définir', 80);
  const start = formatDate(input.startDate);
  const end = formatDate(input.endDate);
  const dates = start && end ? `du ${start} au ${end}` : start ? `à partir du ${start}` : null;
  const expiry = formatExpiry(input.expiresAt);
  const code = formatInviteCode(input.inviteCode);
  // Application Nomadly Travel pas encore synchronisée avec le travail
  // actuel : aucun bouton télécharger pour le moment, même si une URL store
  // est déjà présente en configuration. Les champs iosAppUrl/androidAppUrl
  // sont réservés au remplacement ultérieur du lien, après validation.
  void officialStoreUrl(input.iosAppUrl, 'ios');
  void officialStoreUrl(input.androidAppUrl, 'android');
  const subject = `${sender} t’invite à préparer ${trip} sur Nomadly`;
  const webInstallText = `Pour le moment, tout se passe sur nomadlytravel.com : ouvre le lien sur ton téléphone ou ton ordinateur, connecte-toi ou crée ton compte, puis demande à rejoindre le voyage. ${sender} approuvera ta demande avant que tu puisses voir le voyage et participer à son organisation.`;
  const approvalText = `Cette invitation est personnelle, à ton prénom : ne transfère pas ce lien. Il ne donne aucun accès à lui seul : après ta demande, ${sender}, propriétaire du voyage, devra l’approuver avant que tu puisses voir le voyage.`;

  const preheader = `${sender} t’invite à rejoindre « ${trip} » sur Nomadly : liste, qui prend quoi, coches et budget partagés, après son approbation.`;
  const datesLabel = dates ?? 'Dates à confirmer ensemble';

  const text = [
    'NOMADLY · QUI PREND QUOI ?',
    '',
    `Bonjour ${recipient},`,
    '',
    `${sender} t’invite à participer à l’organisation de ce voyage sur Nomadly.`,
    `Invitation envoyée par ${sender} depuis Nomadly (nomadlytravel.com).`,
    '',
    'TON VOYAGE PARTAGÉ',
    `Voyage : ${trip}`,
    `Destination : ${destination}`,
    `Dates : ${datesLabel}`,
    '',
    'REJOINDRE LE VOYAGE ENREGISTRÉ',
    input.joinUrl,
    '',
    approvalText,
    '',
    'Depuis ton téléphone ou ton ordinateur, tu pourras :',
    '- voir la checklist complète du voyage ;',
    '- décider qui prend quoi, à ton prénom ;',
    '- cocher ce qui est prêt et suivre le budget partagé.',
    '',
    webInstallText,
    '',
    'CODE DE SECOURS',
    code,
    `Lien valable jusqu’au ${expiry}. Si le bouton ne fonctionne pas, ouvre ${input.siteUrl}/rejoindre et saisis ce code.`,
    `Le code seul ne donne aucun accès : connecte-toi ou crée ton compte avec ton prénom, envoie ta demande, puis attends l’approbation de ${sender} avant de voir le voyage.`,
    '',
    `${sender} a ajouté ton prénom et ton adresse adulte à son voyage sur Nomadly, c’est pour cela que tu reçois cet e-mail. Si ce n’est pas toi, ignore simplement ce message.`,
    '',
    'Nomadly, la checklist complète de ton voyage, simple à répartir.',
    input.siteUrl,
  ].join('\n');

  // Branding 70-25-5 : sable crème dominant, vert profond texte et actions,
  // terracotta seulement en accent. Aucune image distante, donc aucun visuel
  // cassé dans les messageries ; la version texte ci-dessus reste complète.
  const html = `<!doctype html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(subject)}</title>
  <style>
    @media only screen and (max-width:680px) {
      .nomadly-shell { width:100% !important; }
      .nomadly-pad { padding-left:20px !important; padding-right:20px !important; }
      .nomadly-title { font-size:30px !important; line-height:1.12 !important; }
      .nomadly-cta { display:block !important; padding:17px 20px !important; }
      .nomadly-stack { display:block !important; width:100% !important; }
      .nomadly-stack-gap { padding-top:12px !important; }
      .nomadly-code { font-size:19px !important; letter-spacing:.03em !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f7f1e5;color:#14231d;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f7f1e5">
    <tr>
      <td align="center" style="padding:28px 14px 36px">
        <table role="presentation" class="nomadly-shell" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px;max-width:640px;background:#fffdf8;border:1px solid #e2d5bd;border-radius:30px;overflow:hidden">
          <tr>
            <td class="nomadly-pad" style="padding:30px 38px 24px;background:#174f3a;color:#f7f1e5">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-size:27px;line-height:1;font-weight:900;letter-spacing:-.02em"><span style="color:#a7d7b5">Noma</span><span style="color:#f0a35e">dly</span><div style="margin-top:5px;font-size:11px;line-height:1.2;font-weight:800;letter-spacing:.08em;color:#efe0c8">Qui prend quoi&nbsp;?</div></td>
                </tr>
              </table>
              <div aria-hidden="true" style="width:52px;height:5px;margin-top:20px;border-radius:999px;background:#c75b39;font-size:0;line-height:0">&nbsp;</div>
              <p style="margin:18px 0 0;font-size:15px;line-height:1.5;color:#dce8dd">La checklist complète de ton voyage, simple à répartir.</p>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" style="padding:34px 38px 8px">
              <p style="margin:0 0 10px;font-size:13px;line-height:1.4;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:#c75b39">Invitation de ${escapeHtml(sender)} · via Nomadly</p>
              <h1 class="nomadly-title" style="margin:0;font-size:36px;line-height:1.08;letter-spacing:-.025em;color:#14231d">Bonjour ${escapeHtml(recipient)},<br>${escapeHtml(sender)} t’invite à préparer le voyage</h1>
              <p style="margin:18px 0 0;font-size:17px;line-height:1.6;color:#42564b">Cette invitation vient de <strong style="color:#174f3a">${escapeHtml(sender)}</strong>, envoyée depuis <strong style="color:#174f3a">Nomadly</strong>. Rejoins le voyage déjà enregistré pour participer à son organisation avec tout le monde, chacun depuis son téléphone.</p>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" style="padding:24px 38px 4px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f7f1e5;border:1px solid #e2d5bd;border-radius:22px">
                <tr>
                  <td style="padding:22px 24px">
                    <p style="margin:0 0 8px;font-size:12px;line-height:1.4;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:#c75b39">Ton voyage partagé</p>
                    <p style="margin:0;font-size:24px;line-height:1.2;font-weight:900;color:#174f3a">${escapeHtml(trip)}</p>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px">
                      <tr>
                        <td class="nomadly-stack" width="50%" valign="top" style="width:50%">
                          <p style="margin:0 0 4px;font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#5d6d63">Destination</p>
                          <p style="margin:0;font-size:17px;line-height:1.4;font-weight:800;color:#14231d">${escapeHtml(destination)}</p>
                        </td>
                        <td class="nomadly-stack nomadly-stack-gap" width="50%" valign="top" style="width:50%">
                          <p style="margin:0 0 4px;font-size:12px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#5d6d63">Dates</p>
                          <p style="margin:0;font-size:17px;line-height:1.4;font-weight:800;color:#14231d">${escapeHtml(datesLabel)}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" style="padding:24px 38px 4px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%">
                <tr>
                  <td class="nomadly-stack" width="33.33%" valign="top" style="width:33.33%;padding-right:10px">
                    <p style="margin:0;font-size:15px;line-height:1.45;color:#42564b"><strong style="color:#174f3a">La liste</strong><br>Voir tout ce qu’il faut préparer.</p>
                  </td>
                  <td class="nomadly-stack nomadly-stack-gap" width="33.33%" valign="top" style="width:33.33%;padding-right:10px">
                    <p style="margin:0;font-size:15px;line-height:1.45;color:#42564b"><strong style="color:#174f3a">Qui prend quoi</strong><br>Prendre tes objets à ton prénom.</p>
                  </td>
                  <td class="nomadly-stack nomadly-stack-gap" width="33.33%" valign="top" style="width:33.33%">
                    <p style="margin:0;font-size:15px;line-height:1.45;color:#42564b"><strong style="color:#174f3a">Prêt ensemble</strong><br>Cocher et suivre le budget.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" align="center" style="padding:28px 38px 8px">
              <a class="nomadly-cta" href="${escapeHtml(input.joinUrl)}" style="display:inline-block;padding:17px 34px;border-radius:999px;background:#174f3a;color:#ffffff;font-size:17px;line-height:1.2;font-weight:900;text-align:center;text-decoration:none">Rejoindre le voyage&nbsp;&rarr;</a>
              <p style="margin:16px 0 0;font-size:15px;line-height:1.55;color:#42564b"><strong style="color:#174f3a">Invitation personnelle, à ton prénom.</strong> Ne transfère pas ce lien : il ne donne aucun accès à lui seul. Après ta demande, ${escapeHtml(sender)}, propriétaire du voyage, devra l’approuver avant que tu puisses voir le voyage.</p>
              <p style="margin:16px 0 0;font-size:15px;line-height:1.55;color:#5d6d63">${escapeHtml(webInstallText)}</p>
              <p style="margin:10px 0 0;font-size:15px;line-height:1.5"><a href="${escapeHtml(input.siteUrl)}" style="color:#174f3a;font-weight:800;text-decoration:underline">Ouvrir Nomadly sur le web</a></p>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" style="padding:24px 38px 6px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#fff3d6;border:2px dashed #c75b39;border-radius:20px">
                <tr>
                  <td align="center" style="padding:20px 22px">
                    <p style="margin:0 0 8px;font-size:12px;line-height:1.4;font-weight:900;letter-spacing:.13em;text-transform:uppercase;color:#a84a2e">Code de secours</p>
                    <p class="nomadly-code" style="margin:0;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:22px;line-height:1.3;font-weight:900;letter-spacing:.05em;color:#14231d">${escapeHtml(code)}</p>
                    <p style="margin:12px 0 0;font-size:14px;line-height:1.55;color:#5d6d63">Si le bouton ne fonctionne pas, ouvre <strong>nomadlytravel.com/rejoindre</strong> et saisis ce code.<br>Lien valable jusqu’au <strong>${escapeHtml(expiry)}</strong>. Le code seul ne donne aucun accès : connecte-toi ou crée ton compte avec ton prénom, envoie ta demande, puis attends l’approbation de ${escapeHtml(sender)}.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" style="padding:22px 38px 32px">
              <p style="margin:0;font-size:13px;line-height:1.6;color:#5d6d63">${escapeHtml(sender)} a ajouté ton prénom et ton adresse adulte à son voyage sur Nomadly, c’est pour cela que tu reçois cet e-mail. Si ce n’est pas toi, ignore simplement ce message.</p>
            </td>
          </tr>
          <tr>
            <td class="nomadly-pad" align="center" style="padding:24px 38px 30px;background:#174f3a;color:#f7f1e5">
              <p style="margin:0;font-size:18px;line-height:1.35;font-weight:900">Nomadly</p>
              <p style="margin:7px 0 0;font-size:14px;line-height:1.55;color:#dce8dd">La checklist complète de ton voyage, simple à répartir.</p>
              <p style="margin:12px 0 0;font-size:14px;line-height:1.5"><a href="${escapeHtml(input.siteUrl)}" style="color:#ffffff;font-weight:800;text-decoration:underline">nomadlytravel.com</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}
