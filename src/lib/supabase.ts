/**
 * Client Supabase public, lot A compte réel.
 *
 * Seules l'URL du projet et la clé publishable/anon ont leur place ici :
 * elles sont faites pour le navigateur, les règles RLS protègent les données.
 * Jamais de clé service, jamais de secret côté client.
 * Valeurs à fournir par les variables VITE_ au moment de brancher,
 * voir .env.example. Sans valeurs, compteConfigure vaut false et les
 * écrans compte affichent un message honnête au lieu d'un faux formulaire.
 */

const urlBrute = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const cleBrute =
  ((import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined))?.trim() ?? '';

const estPlaceholder = (v: string) =>
  !v || /VOTRE|placeholder|exemple/i.test(v);

export const supabaseUrl = estPlaceholder(urlBrute) ? '' : urlBrute.replace(/\/+$/, '');
export const supabaseClePublique = estPlaceholder(cleBrute) ? '' : cleBrute;
export const compteConfigure = Boolean(supabaseUrl && supabaseClePublique);

export interface UtilisateurCompte {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}

export interface SessionCompte {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: UtilisateurCompte;
}

export interface ProfilCompte {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  username: string | null;
  avatar_url: string | null;
  phone: string | null;
  country: string | null;
  city: string | null;
}

export class ErreurCompte extends Error {
  statut: number;
  code?: string;
  constructor(message: string, statut = 0, code?: string) {
    super(message);
    this.statut = statut;
    this.code = code;
  }
}

const CLE_SESSION = 'nomadly-compte-session-v1';

export function lireSession(): SessionCompte | null {
  try {
    const brut = localStorage.getItem(CLE_SESSION);
    if (!brut) return null;
    const s = JSON.parse(brut) as SessionCompte;
    if (!s.access_token || !s.refresh_token || !s.user?.id) return null;
    return s;
  } catch {
    return null;
  }
}

export function enregistrerSession(s: SessionCompte | null) {
  try {
    if (s) localStorage.setItem(CLE_SESSION, JSON.stringify(s));
    else localStorage.removeItem(CLE_SESSION);
  } catch {
    // Stockage indisponible : la session vivra en mémoire seulement.
  }
}

function messageErreurFr(statut: number, corps: Record<string, unknown> | null): string {
  const brut = String(corps?.msg ?? corps?.message ?? corps?.error_description ?? corps?.error ?? '');
  const code = String(corps?.error_code ?? corps?.code ?? '');
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(brut))
    return 'E-mail ou mot de passe incorrect. Vérifie les deux, sans dire lequel.';
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(brut))
    return "Ton adresse n'est pas encore confirmée. Ouvre l'e-mail de confirmation reçu à l'inscription.";
  if (code === 'user_already_exists' || /already registered|already exists/i.test(brut))
    return 'Un compte existe déjà avec cette adresse. Connecte-toi ou demande un nouveau mot de passe.';
  if (code === 'weak_password' || /password.*(weak|short|least)/i.test(brut))
    return 'Mot de passe trop faible : 8 caractères minimum, mélange lettres et chiffres.';
  if (statut === 429 || /rate limit|too many/i.test(brut))
    return 'Trop de demandes en peu de temps. Attends quelques minutes puis réessaie.';
  if (/invalid email/i.test(brut)) return "Cette adresse e-mail n'a pas l'air valide.";
  if (statut === 0) return 'Connexion au serveur impossible. Vérifie ton réseau puis réessaie.';
  return 'Quelque chose a coincé côté compte. Réessaie, et si ça persiste, contacte Nomadly.';
}

async function appel<T>(
  chemin: string,
  options: { methode?: string; corps?: unknown; session?: SessionCompte | null; entetes?: Record<string, string> } = {},
): Promise<T> {
  if (!compteConfigure)
    throw new ErreurCompte("Le compte n'est pas encore branché sur le serveur. Réessaie plus tard.");
  let reponse: Response;
  try {
    reponse = await fetch(`${supabaseUrl}${chemin}`, {
      method: options.methode ?? 'GET',
      headers: {
        apikey: supabaseClePublique,
        'Content-Type': 'application/json',
        ...(options.session ? { Authorization: `Bearer ${options.session.access_token}` } : {}),
        ...options.entetes,
      },
      body: options.corps === undefined ? undefined : JSON.stringify(options.corps),
    });
  } catch {
    throw new ErreurCompte(messageErreurFr(0, null), 0);
  }
  const texte = await reponse.text();
  let corps: Record<string, unknown> | null = null;
  try { corps = texte ? (JSON.parse(texte) as Record<string, unknown>) : null; } catch { corps = null; }
  if (!reponse.ok) {
    const code = String(corps?.error_code ?? corps?.code ?? '') || undefined;
    throw new ErreurCompte(messageErreurFr(reponse.status, corps), reponse.status, code);
  }
  return corps as T;
}

/** Appel REST authentifié réutilisé par la sauvegarde voyage du lot B. */
export const appelCompte = appel;

interface ReponseAuth {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  expires_at?: number;
  user?: UtilisateurCompte;
}

function versSession(r: ReponseAuth): SessionCompte | null {
  if (!r.access_token || !r.refresh_token || !r.user) return null;
  return {
    access_token: r.access_token,
    refresh_token: r.refresh_token,
    expires_at: r.expires_at ?? Math.floor(Date.now() / 1000) + (r.expires_in ?? 3600),
    user: r.user,
  };
}

const retour = (chemin: string) =>
  typeof window === 'undefined' ? chemin : `${window.location.origin}${chemin}`;

export async function inscrire(email: string, motDePasse: string, donnees: Record<string, unknown>) {
  const r = await appel<ReponseAuth>(
    `/auth/v1/signup?redirect_to=${encodeURIComponent(retour('/connexion?confirme=1'))}`,
    { methode: 'POST', corps: { email, password: motDePasse, data: donnees } },
  );
  return { session: versSession(r), utilisateur: r.user ?? null };
}

export async function connecter(email: string, motDePasse: string): Promise<SessionCompte> {
  const r = await appel<ReponseAuth>('/auth/v1/token?grant_type=password', {
    methode: 'POST',
    corps: { email, password: motDePasse },
  });
  const s = versSession(r);
  if (!s) throw new ErreurCompte('Connexion incomplète. Réessaie.');
  return s;
}

export async function rafraichir(session: SessionCompte): Promise<SessionCompte> {
  const r = await appel<ReponseAuth>('/auth/v1/token?grant_type=refresh_token', {
    methode: 'POST',
    corps: { refresh_token: session.refresh_token },
  });
  const s = versSession(r);
  if (!s) throw new ErreurCompte('Session expirée. Reconnecte-toi.');
  return s;
}

export async function deconnecter(session: SessionCompte | null) {
  if (!session || !compteConfigure) return;
  try {
    await appel('/auth/v1/logout', { methode: 'POST', session, corps: {} });
  } catch {
    // La déconnexion locale compte même si le serveur ne répond pas.
  }
}

export async function demanderReinitialisation(email: string) {
  await appel(`/auth/v1/recover?redirect_to=${encodeURIComponent(retour('/reinitialiser-mot-de-passe'))}`, {
    methode: 'POST',
    corps: { email },
  });
}

/** Session reçue dans le fragment d'URL après un lien e-mail Supabase. */
export function sessionDepuisUrl(): { session: SessionCompte; type: string } | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const access = params.get('access_token');
  const refresh = params.get('refresh_token');
  if (!access || !refresh) return null;
  return {
    type: params.get('type') ?? '',
    session: {
      access_token: access,
      refresh_token: refresh,
      expires_at: Number(params.get('expires_at')) || Math.floor(Date.now() / 1000) + 3600,
      user: { id: '' },
    },
  };
}

export async function utilisateurCourant(session: SessionCompte): Promise<UtilisateurCompte> {
  return appel<UtilisateurCompte>('/auth/v1/user', { session });
}

export async function changerMotDePasse(session: SessionCompte, motDePasse: string) {
  await appel('/auth/v1/user', { methode: 'PUT', session, corps: { password: motDePasse } });
}

export async function changerEmail(session: SessionCompte, email: string) {
  await appel(`/auth/v1/user?redirect_to=${encodeURIComponent(retour('/tableau-de-bord?email=confirme'))}`, {
    methode: 'PUT',
    session,
    corps: { email },
  });
}

export async function lireProfil(session: SessionCompte): Promise<ProfilCompte | null> {
  const lignes = await appel<ProfilCompte[]>(
    `/rest/v1/profiles?id=eq.${encodeURIComponent(session.user.id)}&select=*`,
    { session },
  );
  return Array.isArray(lignes) ? (lignes[0] ?? null) : null;
}

export async function majProfil(session: SessionCompte, champs: Partial<ProfilCompte>) {
  const lignes = await appel<ProfilCompte[]>(
    `/rest/v1/profiles?id=eq.${encodeURIComponent(session.user.id)}`,
    {
      methode: 'PATCH',
      session,
      corps: champs,
      entetes: { Prefer: 'return=representation' },
    },
  );
  if (Array.isArray(lignes) && lignes[0]) return lignes[0];
  const creees = await appel<ProfilCompte[]>('/rest/v1/profiles', {
    methode: 'POST',
    session,
    corps: { id: session.user.id, email: session.user.email ?? null, ...champs },
    entetes: { Prefer: 'return=representation' },
  });
  return Array.isArray(creees) ? (creees[0] ?? null) : null;
}

export async function enregistrerAcceptation(session: SessionCompte, version: string) {
  try {
    const existantes = await lireAcceptations(session);
    if (existantes.some((a) => a.terms_version === version)) return;
    await appel('/rest/v1/terms_acceptance', {
      methode: 'POST',
      session,
      corps: { user_id: session.user.id, terms_version: version },
      entetes: { Prefer: 'return=minimal' },
    });
  } catch {
    // Acceptation déjà présente ou règle pas encore élargie : ne bloque pas la connexion.
  }
}

export async function lireAcceptations(session: SessionCompte) {
  try {
    return await appel<Array<{ terms_version: string; accepted_at: string }>>(
      `/rest/v1/terms_acceptance?user_id=eq.${encodeURIComponent(session.user.id)}&select=terms_version,accepted_at&order=accepted_at.desc`,
      { session },
    );
  } catch {
    return [];
  }
}

/**
 * Suppression du compte : fonction serveur sécurisée delete_own_account
 * à appliquer côté base (voir supabase/migrations). Sans elle, erreur
 * claire, jamais de fausse suppression annoncée.
 */
export async function supprimerCompte(session: SessionCompte) {
  try {
    await appel('/rest/v1/rpc/delete_own_account', { methode: 'POST', session, corps: {} });
  } catch (e) {
    if (e instanceof ErreurCompte && (e.statut === 404 || e.code === 'PGRST202'))
      throw new ErreurCompte(
        "La suppression automatique n'est pas encore activée côté serveur. Écris à Nomadly pour supprimer ton compte, on s'en occupe à la main.",
        e.statut,
        e.code,
      );
    throw e;
  }
}

export function masquerEmail(email?: string): string {
  if (!email || !email.includes('@')) return 'adresse masquée';
  const [nom, domaine] = email.split('@');
  const debut = nom.slice(0, 2);
  return `${debut}${'•'.repeat(Math.max(2, nom.length - 2))}@${domaine}`;
}
