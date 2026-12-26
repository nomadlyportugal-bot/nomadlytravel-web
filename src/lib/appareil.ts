/**
 * Données Nomadly sur cet appareil et retour d'invitation.
 * Le code d'invitation doit survivre à l'inscription, à la confirmation
 * e-mail ouverte dans un autre onglet et à la connexion : il est donc en
 * localStorage, borné à 7 jours comme l'invitation serveur. Tout le reste
 * du voyage local est effacé à la déconnexion et à la suppression.
 */

export const CLE_INVITATION_RETOUR = 'nomadly-invitation-retour-v1';
export const ANCIENNE_CLE_INVITATION = 'nomadly-invitation-code-v1';
export const DUREE_RETOUR_INVITATION_MS = 7 * 24 * 60 * 60 * 1000;

export const CLES_LOCALES_VOYAGE = [
  'nomadly-voyage-appareil',
  'nomadly-voyage-appareil-v2',
  'nomadly-liste-enregistree-v1',
  'nomadly-voyage-compte-id-v1',
  'nomadly-voyage-compte-version-v1',
] as const;

export const CLES_SESSION_VOYAGE = [
  'nomadly-session-v1',
  'nomadly-emails-adultes-session-v1',
] as const;

const nettoyeursMemoire = new Set<() => void>();
export function enregistrerNettoyageMemoireAppareil(fn: () => void) { nettoyeursMemoire.add(fn); }

type Stockage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const normaliser = (brut: string) =>
  brut.toLowerCase().replace(/[^a-f0-9]/g, '').slice(0, 32);

export function enregistrerRetourInvitation(
  code: string,
  stockage: Stockage = localStorage,
  maintenant = Date.now(),
): boolean {
  const propre = normaliser(code);
  if (!/^[a-f0-9]{32}$/.test(propre)) return false;
  try {
    stockage.setItem(CLE_INVITATION_RETOUR, JSON.stringify({ code: propre, enregistre_le: maintenant }));
    return true;
  } catch {
    return false;
  }
}

export function lireRetourInvitation(
  stockage: Stockage = localStorage,
  session: Stockage | null = typeof sessionStorage === 'undefined' ? null : sessionStorage,
  maintenant = Date.now(),
): string {
  try {
    const brut = stockage.getItem(CLE_INVITATION_RETOUR);
    if (brut) {
      const lu = JSON.parse(brut) as { code?: unknown; enregistre_le?: unknown };
      const code = typeof lu.code === 'string' ? normaliser(lu.code) : '';
      const date = typeof lu.enregistre_le === 'number' ? lu.enregistre_le : 0;
      if (/^[a-f0-9]{32}$/.test(code) && date > 0 && maintenant - date < DUREE_RETOUR_INVITATION_MS)
        return code;
      stockage.removeItem(CLE_INVITATION_RETOUR);
    }
  } catch {
    try { stockage.removeItem(CLE_INVITATION_RETOUR); } catch { /* ignore */ }
  }
  // Migration douce depuis l'ancien code en sessionStorage de l'onglet.
  try {
    const ancien = session?.getItem(ANCIENNE_CLE_INVITATION) ?? '';
    if (/^[a-f0-9]{32}$/.test(normaliser(ancien))) {
      enregistrerRetourInvitation(ancien, stockage, maintenant);
      session?.removeItem(ANCIENNE_CLE_INVITATION);
      return normaliser(ancien);
    }
  } catch { /* ignore */ }
  return '';
}

export function effacerRetourInvitation(
  stockage: Stockage = localStorage,
  session: Stockage | null = typeof sessionStorage === 'undefined' ? null : sessionStorage,
) {
  try { stockage.removeItem(CLE_INVITATION_RETOUR); } catch { /* ignore */ }
  try { session?.removeItem(ANCIENNE_CLE_INVITATION); } catch { /* ignore */ }
}

export function effacerDonneesVoyageAppareil(options: {
  garderRetourInvitation?: boolean;
  local?: Stockage;
  session?: Stockage | null;
} = {}) {
  const local = options.local ?? localStorage;
  const session = options.session === undefined
    ? (typeof sessionStorage === 'undefined' ? null : sessionStorage)
    : options.session;
  for (const cle of CLES_LOCALES_VOYAGE) {
    try { local.removeItem(cle); } catch { /* ignore */ }
  }
  for (const cle of CLES_SESSION_VOYAGE) {
    try { session?.removeItem(cle); } catch { /* ignore */ }
  }
  if (!options.garderRetourInvitation) effacerRetourInvitation(local, session);
  nettoyeursMemoire.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
}
