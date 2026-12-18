/** Lot C : règles pures du partage réel, testables sans serveur. */
export type RoleMembre = 'owner' | 'member' | 'teen';
export type RoleRejoindre = 'member' | 'teen';
export const VERSION_CONSENTEMENT_PARENTAL = '2026-12-18';

export const normaliserCodeInvitation = (brut: string) =>
  brut.toLowerCase().replace(/[^a-f0-9]/g, '').slice(0, 64);

export const codeInvitationValide = (brut: string) =>
  /^[a-f0-9]{32}$/.test(normaliserCodeInvitation(brut));

export const formaterCodeInvitation = (brut: string) =>
  normaliserCodeInvitation(brut).replace(/(.{4})/g, '$1-').replace(/-$/, '').toUpperCase();

export const lienInvitation = (origine: string, code: string) =>
  `${origine.replace(/\/+$/, '')}/rejoindre#code=${normaliserCodeInvitation(code)}`;

export function validerRejoindre(prenom: string, role: RoleRejoindre, age: number | null, code: string, consentementParental = false): string | null {
  if (!codeInvitationValide(code)) return 'Code d’invitation incomplet. Copie le lien ou le code donné par le propriétaire du voyage.';
  if (!prenom.trim()) return 'Ton prénom est nécessaire pour que tout le monde sache qui prend quoi.';
  if (prenom.trim().length > 30) return 'Prénom trop long, 30 caractères maximum.';
  if (role === 'teen' && (!Number.isInteger(age) || (age as number) < 13 || (age as number) > 16))
    return 'Un compte adolescent supervisé est réservé aux 13 à 16 ans. De 4 à 12 ans, aucun compte autonome : l’enfant fait sa mission via le compte du parent.';
  if (role === 'teen' && !consentementParental)
    return 'Le consentement explicite du parent ou représentant légal est obligatoire pour un adolescent de 13 à 16 ans.';
  return null;
}

export const libelleRoleMembre = (role: string) =>
  role === 'owner' ? 'Propriétaire'
    : role === 'teen' ? 'Adolescent supervisé'
    : role === 'member' || role === 'adult' ? 'Membre'
    : role === 'child' ? 'Petit enfant, via les parents'
    : role === 'baby' ? 'Bébé déclaré'
    : role === 'animal' ? 'Animal déclaré'
    : 'Voyageur déclaré';

export const peutGererPartage = (role?: string | null) => role === 'owner';
export const peutModifierVoyagePartage = (role?: string | null) =>
  role === 'owner' || role === 'member' || role === 'teen';
export const peutSupprimerVoyagePartage = (role?: string | null) => role === 'owner';

/** Conflit honnête : la version ouverte n'est plus la dernière enregistrée. */
export const conflitVersion = (ouvertLe: string | null | undefined, serveurLe: string | null | undefined) =>
  Boolean(ouvertLe && serveurLe && ouvertLe !== serveurLe);

/** E-mail adulte seulement : jamais demandé ni stocké pour un enfant/adolescent. */
export const normaliserEmailAdulte = (brut: unknown): string => {
  if (typeof brut !== 'string') return '';
  const email = brut.trim().toLowerCase().slice(0, 120);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : '';
};
export const emailAdulteValide = (brut: string) => normaliserEmailAdulte(brut) !== '';

export interface MembreInvitationAutomatique {
  role: string; client_key: string | null; invite_email?: string | null;
  invite_status: string | null; is_me: boolean;
}
/** Éligibilité autoritaire après sauvegarde : membres serveur + snapshot.
 * Indispensable après actualisation, car les e-mails adultes ne sont jamais
 * persistés dans le stockage local du navigateur. */
export function clesInvitationsAutomatiques(
  membres: MembreInvitationAutomatique[], emailProprietaire: string, emailsSnapshot: string[] = [],
): string[] {
  const proprietaire = normaliserEmailAdulte(emailProprietaire);
  const vus = new Set<string>(); const cles: string[] = [];
  const ajouter = (cle: string | null, emailBrut: unknown) => {
    const email = normaliserEmailAdulte(emailBrut);
    if (!cle || !/^adult-[1-9][0-9]*$/.test(cle) || !email || email === proprietaire || vus.has(email) || cles.includes(cle)) return;
    vus.add(email); cles.push(cle);
  };
  membres.forEach((m) => {
    if (m.role === 'member' && !m.is_me && ['declared','pending'].includes(m.invite_status ?? 'declared'))
      ajouter(m.client_key, m.invite_email);
  });
  emailsSnapshot.forEach((email, index) => { if (index > 0) ajouter(`adult-${index}`, email); });
  return cles;
}

/** Après sauvegarde propriétaire, l'e-mail serveur de chaque adulte
 * déclaré doit égaler la saisie courante. Sinon l'appel d'invitation
 * repartirait sur l'ancienne adresse en already_sent silencieux
 * (régression F -> S du 18 déc. 22 h 28) : on le signale, on n'envoie pas. */
export function emailsAdultesNonSynchronises(
  membres: MembreInvitationAutomatique[],
  emailsSnapshot: string[] = [],
  emailProprietaire = '',
): string[] {
  const proprietaire = normaliserEmailAdulte(emailProprietaire);
  const cles: string[] = [];
  emailsSnapshot.forEach((brut, index) => {
    if (index === 0) return;
    const email = normaliserEmailAdulte(brut);
    if (!email || email === proprietaire) return;
    const cle = `adult-${index}`;
    const membre = membres.find((m) => m.client_key === cle && m.role === 'member' && !m.is_me);
    if (!membre || normaliserEmailAdulte(membre.invite_email) !== email) cles.push(cle);
  });
  return cles;
}
