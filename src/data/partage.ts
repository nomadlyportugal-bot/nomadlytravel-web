/** Lot C : règles pures du partage réel, testables sans serveur. */
export type RoleMembre = 'owner' | 'member' | 'teen';
export type RoleRejoindre = 'member' | 'teen';

export const normaliserCodeInvitation = (brut: string) =>
  brut.toLowerCase().replace(/[^a-f0-9]/g, '').slice(0, 64);

export const codeInvitationValide = (brut: string) =>
  /^[a-f0-9]{32}$/.test(normaliserCodeInvitation(brut));

export const formaterCodeInvitation = (brut: string) =>
  normaliserCodeInvitation(brut).replace(/(.{4})/g, '$1-').replace(/-$/, '').toUpperCase();

export const lienInvitation = (origine: string, code: string) =>
  `${origine.replace(/\/+$/, '')}/rejoindre#code=${normaliserCodeInvitation(code)}`;

export function validerRejoindre(prenom: string, role: RoleRejoindre, age: number | null, code: string): string | null {
  if (!codeInvitationValide(code)) return 'Code d’invitation incomplet. Copie le lien ou le code donné par le propriétaire du voyage.';
  if (!prenom.trim()) return 'Ton prénom est nécessaire pour que tout le monde sache qui prend quoi.';
  if (prenom.trim().length > 30) return 'Prénom trop long, 30 caractères maximum.';
  if (role === 'teen' && (!Number.isInteger(age) || (age as number) < 8 || (age as number) > 16))
    return 'Un adolescent supervisé a entre 8 et 16 ans. Un petit de 4 à 7 ans reste avec le compte des parents.';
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
