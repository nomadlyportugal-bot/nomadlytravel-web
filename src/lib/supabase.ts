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

export function messageErreurCompte(statut: number, corps: Record<string, unknown> | null): string {
  const brut = String(corps?.msg ?? corps?.message ?? corps?.error_description ?? corps?.error ?? '');
  const code = String(corps?.error_code ?? corps?.code ?? '');
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(brut))
    return 'E-mail ou mot de passe incorrect. Vérifie les deux, sans dire lequel.';
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(brut))
    return "Ton adresse reste à confirmer. Ouvre l'e-mail de confirmation reçu à l'inscription.";
  if (code === 'user_already_exists' || /already registered|already exists/i.test(brut))
    return 'Un compte existe déjà avec cette adresse. Connecte-toi ou demande un nouveau mot de passe.';
  if (code === 'weak_password' || /password.*(weak|short|least)/i.test(brut))
    return 'Mot de passe trop faible : 8 caractères minimum, mélange lettres et chiffres.';
  if (statut === 429 || /rate limit|too many/i.test(brut))
    return 'Trop de demandes en peu de temps. Attends quelques minutes puis réessaie.';
  if (/trip_conflict/i.test(brut)) return 'Ce voyage a été modifié sur un autre téléphone depuis que tu l’as ouvert. Actualise le voyage partagé avant de réenregistrer, pour ne pas écraser le travail des autres.';
  if (/invite expired/i.test(brut)) return 'Cette invitation a expiré. Demande un nouveau lien ou code au propriétaire du voyage.';
  if (/invite revoked/i.test(brut)) return 'Ton accès à ce voyage a été révoqué par le propriétaire. Il doit te réinviter autrement si c’était une erreur.';
  if (/invite approval pending/i.test(brut)) return 'Demande envoyée au propriétaire du voyage. Tu auras accès seulement après son approbation.';
  if (/invite rejected/i.test(brut)) return 'Le propriétaire du voyage a refusé cette demande. Contacte-le directement si c’est une erreur.';
  if (/invite name mismatch|invite email mismatch/i.test(brut)) return 'Cette invitation est nominative : le prénom et, pour un adulte, l’e-mail du compte doivent correspondre à la personne invitée.';
  if (/invite role mismatch|invite participant unavailable/i.test(brut)) return 'Cette invitation ne correspond plus au voyageur déclaré par le propriétaire. Demande-lui une nouvelle invitation nominative.';
  if (/invite invalid|invite slot unavailable/i.test(brut)) return 'Invitation invalide ou déjà remplacée. Vérifie le lien ou le code, ou demande-en un nouveau au propriétaire.';
  if (/not trip owner|owner cannot leave/i.test(brut)) return 'Seul le propriétaire du voyage peut gérer les invitations, révoquer un membre ou supprimer le voyage.';
  if (/invite_email_not_configured/i.test(brut)) return "L'envoi d'invitations par e-mail est indisponible côté serveur. Le lien et le code restent utilisables à la main.";
  if (/invite_prepare_failed|invalid_invite_request/i.test(brut)) return "L'envoi des invitations a été refusé côté serveur. Vérifie que le voyage est sauvegardé et que chaque adulte invité a prénom et e-mail, puis réessaie.";
  if (/first name required|teen age required/i.test(brut)) return 'Prénom obligatoire. Un compte adolescent supervisé est réservé aux 13 à 16 ans, avec consentement parental. De 4 à 12 ans, mission via le compte du parent.';
  if (/invalid email/i.test(brut)) return "Cette adresse e-mail n'a pas l'air valide.";
  if (statut === 0) return 'Connexion au serveur impossible. Vérifie ton réseau puis réessaie.';
  if (statut === 401 || code === 'PGRST301' || /jwt|token.*expired|invalid.*token/i.test(brut))
    return 'Ta session a expiré. Reconnecte-toi, puis enregistre à nouveau ton avatar et tes informations.';
  if (code === '42501' || /row-level security|permission denied/i.test(brut))
    return "Le serveur refuse l'enregistrement de ton profil avec ce compte. Reconnecte-toi ; si ça continue, les droits du profil doivent être corrigés côté Nomadly.";
  if (code === 'PGRST204' || code === '42703' || /could not find.*column|column.*does not exist/i.test(brut))
    return "Un champ du profil est absent côté serveur. Ton avatar et tes informations ne sont pas enregistrés ; Nomadly doit aligner le profil avant de réessayer.";
  if (code === '23514' || /check constraint/i.test(brut))
    return "Le serveur refuse une valeur du profil, probablement l'identifiant d'avatar. Choisis un autre avatar puis réessaie ; si ça continue, Nomadly doit corriger la règle du profil.";
  if (code === '23505' || /duplicate key|unique constraint/i.test(brut))
    return 'Une information du profil est déjà utilisée par un autre compte. Vérifie tes informations puis réessaie.';
  if (code === '23502' || /not-null constraint|null value/i.test(brut))
    return 'Une information obligatoire du profil manque côté serveur. Vérifie ton prénom puis réessaie.';
  if (statut === 404 || code === 'PGRST205' || /relation.*does not exist|table.*not found/i.test(brut))
    return "Le profil est indisponible côté serveur. Tes informations affichées ne sont pas enregistrées.";
  if (statut >= 500)
    return `Le serveur du compte ne répond pas correctement (${statut}). Réessaie dans quelques minutes ; ton avatar et tes informations ne sont pas enregistrés.`;
  return `Enregistrement du compte refusé (${statut || 'sans statut'}${code ? `, ${code}` : ''}). Réessaie ; si ça continue, transmets ce code à Nomadly.`;
}

async function appel<T>(
  chemin: string,
  options: { methode?: string; corps?: unknown; session?: SessionCompte | null; entetes?: Record<string, string> } = {},
): Promise<T> {
  if (!compteConfigure)
    throw new ErreurCompte("La connexion au compte est indisponible sur cet appareil.");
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
    throw new ErreurCompte(messageErreurCompte(0, null), 0);
  }
  const texte = await reponse.text();
  let corps: Record<string, unknown> | null = null;
  try { corps = texte ? (JSON.parse(texte) as Record<string, unknown>) : null; } catch { corps = null; }
  if (!reponse.ok) {
    const code = String(corps?.error_code ?? corps?.code ?? '') || undefined;
    throw new ErreurCompte(messageErreurCompte(reponse.status, corps), reponse.status, code);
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

export async function inscrire(email: string, motDePasse: string, donnees: Record<string, unknown>, retourInvitation = false) {
  const cheminRetour = retourInvitation ? '/connexion?confirme=1&retour=/rejoindre' : '/connexion?confirme=1';
  const r = await appel<ReponseAuth>(
    `/auth/v1/signup?redirect_to=${encodeURIComponent(retour(cheminRetour))}`,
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

export type ChampProfilCompte = Pick<
  ProfilCompte,
  'first_name' | 'last_name' | 'username' | 'avatar_url' | 'phone' | 'country' | 'city'
>;

const LIMITES_PROFIL: Record<keyof ChampProfilCompte, number> = {
  first_name: 60,
  last_name: 60,
  username: 60,
  avatar_url: 80,
  phone: 40,
  country: 80,
  city: 80,
};

const AVATARS_ADULTES_CONNUS = new Set([
  'adulte-blonde',
  'adulte-brun',
  'adulte-brune',
  'adulte-noir',
]);

/**
 * Ne laisse passer que les colonnes réelles de public.profiles.
 * Le mode famille n'est pas une colonne profiles : il reste dans les
 * métadonnées Auth, jamais envoyé à PostgREST avec le profil.
 */
export function nettoyerChampsProfil(champs: Partial<ProfilCompte>): ChampProfilCompte {
  const propres: ChampProfilCompte = {};
  for (const cle of Object.keys(LIMITES_PROFIL) as Array<keyof ChampProfilCompte>) {
    if (!(cle in champs)) continue;
    const valeur = champs[cle];
    if (valeur === null || valeur === undefined || String(valeur).trim() === '') {
      propres[cle] = null;
      continue;
    }
    const texte = String(valeur).trim().slice(0, LIMITES_PROFIL[cle]);
    if (cle === 'avatar_url' && !AVATARS_ADULTES_CONNUS.has(texte))
      throw new ErreurCompte("Avatar inconnu. Choisis un des quatre avatars proposés puis réessaie.");
    propres[cle] = texte;
  }
  return propres;
}

export function chargeUtileProfil(session: SessionCompte, champs: Partial<ProfilCompte>) {
  return {
    id: session.user.id,
    email: session.user.email ?? null,
    ...nettoyerChampsProfil(champs),
  };
}

export async function lireProfil(session: SessionCompte): Promise<ProfilCompte | null> {
  const lignes = await appel<ProfilCompte[]>(
    `/rest/v1/profiles?id=eq.${encodeURIComponent(session.user.id)}&select=*`,
    { session },
  );
  return Array.isArray(lignes) ? (lignes[0] ?? null) : null;
}

export async function majProfil(session: SessionCompte, champs: Partial<ProfilCompte>) {
  if (!session.user.id) throw new ErreurCompte('Session incomplète. Reconnecte-toi puis réessaie.');
  // Un seul upsert atomique sur la clé primaire réelle profiles.id.
  // Les policies RLS INSERT et UPDATE propres au compte restent exigées.
  const lignes = await appel<ProfilCompte[]>('/rest/v1/profiles?on_conflict=id', {
    methode: 'POST',
    session,
    corps: chargeUtileProfil(session, champs),
    entetes: { Prefer: 'resolution=merge-duplicates,return=representation' },
  });
  const profil = Array.isArray(lignes) ? (lignes[0] ?? null) : null;
  if (!profil)
    throw new ErreurCompte(
      "Le serveur n'a pas confirmé l'enregistrement du profil. Reconnecte-toi puis réessaie ; si ça continue, les droits du profil doivent être vérifiés côté Nomadly.",
    );
  return profil;
}

export async function majPreferencesCompte(
  session: SessionCompte,
  preferences: { first_name: string | null; mode_famille: boolean; avatar_id: string },
) {
  if (!AVATARS_ADULTES_CONNUS.has(preferences.avatar_id))
    throw new ErreurCompte("Avatar inconnu. Choisis un des quatre avatars proposés puis réessaie.");
  return appel<UtilisateurCompte>('/auth/v1/user', {
    methode: 'PUT',
    session,
    corps: {
      data: {
        ...(session.user.user_metadata ?? {}),
        first_name: preferences.first_name?.trim().slice(0, 60) || null,
        mode_famille: preferences.mode_famille,
        avatar_id: preferences.avatar_id,
      },
    },
  });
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
        "La suppression automatique est indisponible côté serveur. Écris à Nomadly pour supprimer ton compte, on s'en occupe à la main.",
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
