import { appelCompte, ErreurCompte, type SessionCompte } from './supabase';
import {
  depensesVersTripExpenses, fusionnerEmailsAdultesProprietaire, fusionnerEmailsSessionProprietaire, lignesVersPackingItems,
  snapshotSansEmailsAdultes, titreVoyage, validerVoyageSnapshot,
  voyageursVersTripParticipants, type VoyageSnapshot,
} from '@/data/voyage';
import type { LigneListe } from '@/data/liste';
import { clesInvitationsAutomatiques, emailsAdultesNonSynchronises, normaliserCodeInvitation, VERSION_CONSENTEMENT_PARENTAL } from '@/data/partage';

export interface VoyageCompte {
  id: string; title: string; destination: string;
  start_date: string; end_date: string; transport: string;
  mode: string | null; profile: string | null;
  created_at: string; updated_at: string;
  my_role?: string | null;
  share_enabled?: boolean;
  share_expires_at?: string | null;
  client_state?: unknown;
}

export interface MembreVoyage {
  id: string; name: string; role: string; age: number | null;
  setup: string | null; invite_status: string | null;
  client_key: string | null; is_me: boolean; invite_email?: string | null;
  joined_at: string | null; revoked_at: string | null;
  parental_consent_version?: string | null; parental_consent_at?: string | null;
}

const champs = 'id,title,destination,start_date,end_date,transport,mode,profile,created_at,updated_at';
const erreurMigration = (e: unknown) => {
  if (e instanceof ErreurCompte && (e.statut === 404 || e.code === 'PGRST202' || e.code === '42703'))
    return new ErreurCompte("Le partage et la sauvegarde partagée sont indisponibles côté serveur. Ton voyage reste sur cet appareil, rien n'a été perdu.", e.statut, e.code);
  return e;
};
const migrationAbsente = (e: unknown) =>
  e instanceof ErreurCompte && (e.statut === 404 || e.code === 'PGRST202' || e.code === '42703');

export async function listerVoyages(session: SessionCompte): Promise<VoyageCompte[]> {
  try {
    return await appelCompte<VoyageCompte[]>('/rest/v1/rpc/list_nomadly_trips', {
      methode: 'POST', session, corps: {},
    });
  } catch (e) {
    if (!migrationAbsente(e)) throw erreurMigration(e);
    // Avant application du lot C : les voyages du propriétaire restent visibles.
    const voyages = await appelCompte<VoyageCompte[]>(
      `/rest/v1/trips?owner_id=eq.${encodeURIComponent(session.user.id)}&select=${champs}&order=updated_at.desc`,
      { session },
    );
    return voyages.map((v) => ({ ...v, my_role: 'owner', share_enabled: false, share_expires_at: null }));
  }
}

export interface ResultatSauvegardeVoyage {
  id: string;
  invitations: ResultatInvitationsEmail | null;
  invitationErreur: string | null;
  invitationDiagnostic: string;
  invitationsAutomatiques: boolean;
}

/** Dernière saisie e-mails adultes de l'onglet (sessionStorage seulement).
 * Elle doit gagner sur un snapshot encore sur l'ancienne adresse :
 * F déjà envoyé, saisie S, sauvegarde -> payload S, jamais F. */
function lireEmailsAdultesSession(): unknown {
  try {
    return JSON.parse(sessionStorage.getItem('nomadly-emails-adultes-session-v1') ?? 'null');
  } catch { return null; }
}

export async function sauvegarderVoyage(
  session: SessionCompte, snapshot: VoyageSnapshot,
  lignes: LigneListe[], estCochee: (l: LigneListe) => boolean,
  voyageId?: string | null, expectedUpdatedAt?: string | null,
): Promise<ResultatSauvegardeVoyage> {
  let propre = validerVoyageSnapshot(snapshot);
  if (!propre) throw new ErreurCompte('Voyage illisible, sauvegarde annulée sans toucher au compte.');
  // Cause du bug 18 déc. : les e-mails adultes ne sont pas persistés dans
  // localStorage. Après actualisation, le snapshot repart donc avec des
  // champs vides ; sans relecture serveur, la sauvegarde propriétaire
  // effaçait invite_email et l'ami devenait inéligible, sans aucun appel.
  let roleAvantSauvegarde: string | null = voyageId ? null : 'owner';
  if (voyageId) {
    const voyagesAvant = await listerVoyages(session).catch(() => null);
    roleAvantSauvegarde = voyagesAvant?.find((v) => v.id === voyageId)?.my_role ?? null;
  }
  if (roleAvantSauvegarde === 'owner') {
    // Saisie session S prioritaire sur snapshot F, puis serveur seulement
    // pour remplir un champ encore vide. Ordre inverse = bug F -> S.
    propre = fusionnerEmailsSessionProprietaire(propre, lireEmailsAdultesSession());
    if (voyageId) {
      const membresAvant = await listerMembresVoyage(session, voyageId).catch(() => []);
      propre = fusionnerEmailsAdultesProprietaire(propre, membresAvant);
    }
  }
  const corps = {
    p_trip_id: voyageId || null,
    p_title: titreVoyage(propre),
    p_destination: propre.assistant.destination || 'Destination à définir',
    p_start_date: propre.assistant.depart || null,
    p_end_date: propre.assistant.retour || null,
    p_transport: propre.universId,
    p_mode: propre.universId,
    p_profile: propre.assistant.profil,
    // Jamais d'e-mail adulte dans le snapshot partagé lisible par les membres.
    p_state: snapshotSansEmailsAdultes(propre),
    p_packing_items: lignesVersPackingItems(lignes, estCochee),
    p_trip_expenses: depensesVersTripExpenses(propre),
    p_trip_participants: voyageursVersTripParticipants(propre),
  };
  let id: string;
  try {
    id = await appelCompte<string>('/rest/v1/rpc/save_nomadly_trip', {
      methode: 'POST', session,
      corps: { ...corps, p_expected_updated_at: expectedUpdatedAt || null },
    });
    if (!id) throw new ErreurCompte('Sauvegarde sans confirmation du serveur. Réessaie.');
  } catch (e) {
    if (!migrationAbsente(e)) throw erreurMigration(e);
    // Repli lot B propriétaire seulement, avant migration lot C.
    try {
      id = await appelCompte<string>('/rest/v1/rpc/save_nomadly_trip', {
        methode: 'POST', session, corps,
      });
      if (!id) throw e;
    } catch { throw erreurMigration(e); }
  }

  // Invitation automatique après sauvegarde réussie, propriétaire seulement.
  // Éligibilité relue côté serveur après sauvegarde : elle survit à une
  // actualisation de page, contrairement aux e-mails du snapshot local.
  const emailProprietaire = session.user.email?.trim().toLowerCase() ?? '';
  let role = roleAvantSauvegarde;
  if (voyageId && !role) {
    const voyages = await listerVoyages(session).catch(() => null);
    role = voyages?.find((v) => v.id === id)?.my_role ?? null;
  }
  if (!role) {
    const diagnostic = 'Invitation automatique non lancée : rôle propriétaire inconnu après sauvegarde. Ouvre Partager pour vérifier ton rôle et envoyer manuellement.';
    return { id, invitations: null, invitationErreur: diagnostic, invitationDiagnostic: diagnostic, invitationsAutomatiques: false };
  }
  if (role !== 'owner') {
    const diagnostic = `Invitation automatique non lancée : tu as sauvegardé comme ${role === 'teen' ? 'adolescent supervisé' : 'membre'}, seul le propriétaire peut inviter par e-mail.`;
    return { id, invitations: null, invitationErreur: null, invitationDiagnostic: diagnostic, invitationsAutomatiques: false };
  }
  const membres = await listerMembresVoyage(session, id).catch(() => null);
  if (!membres) {
    const diagnostic = 'Invitation automatique non lancée : membres du voyage illisibles après sauvegarde. Ouvre Partager pour envoyer manuellement.';
    return { id, invitations: null, invitationErreur: diagnostic, invitationDiagnostic: diagnostic, invitationsAutomatiques: false };
  }
  const nonSynchronises = emailsAdultesNonSynchronises(membres, propre.assistant.emailsAdultes, emailProprietaire);
  if (nonSynchronises.length > 0) {
    const diagnostic = 'Invitation automatique non envoyée : la nouvelle adresse adulte saisie n’est pas encore enregistrée côté serveur. Vérifie l’e-mail dans Avec qui puis sauvegarde de nouveau, aucun envoi sur l’ancienne adresse.';
    return { id, invitations: null, invitationErreur: diagnostic, invitationDiagnostic: diagnostic, invitationsAutomatiques: false };
  }
  const clientKeys = clesInvitationsAutomatiques(membres, emailProprietaire, propre.assistant.emailsAdultes);
  if (clientKeys.length === 0) {
    const diagnostic = 'Aucune invitation automatique envoyée : aucun adulte éligible côté serveur. Vérifie dans Avec qui un adulte autre que toi, prénom et e-mail valide, puis sauvegarde.';
    return { id, invitations: null, invitationErreur: null, invitationDiagnostic: diagnostic, invitationsAutomatiques: false };
  }
  try {
    const invitations = await envoyerInvitationsEmail(session, id, { clientKeys, resend: false });
    const diagnostic = invitations.sent > 0
      ? `${invitations.sent} invitation${invitations.sent > 1 ? 's' : ''} e-mail envoyée${invitations.sent > 1 ? 's' : ''} automatiquement aux adultes déclarés.`
      : invitations.failed > 0
        ? `${invitations.failed} invitation${invitations.failed > 1 ? 's' : ''} e-mail automatique en échec : ouvre Partager pour voir le statut et renvoyer.`
        : 'Invitation automatique vérifiée : déjà envoyée, en cours ou en délai anti-doublon, aucun doublon.';
    return { id, invitations, invitationErreur: null, invitationDiagnostic: diagnostic, invitationsAutomatiques: true };
  } catch (e) {
    const diagnostic = e instanceof ErreurCompte
      ? `Invitation e-mail automatique en échec : ${e.message} Ouvre Partager pour renvoyer.`
      : 'Invitation e-mail automatique en échec. Ouvre Partager pour renvoyer.';
    return { id, invitations: null, invitationErreur: diagnostic, invitationDiagnostic: diagnostic, invitationsAutomatiques: true };
  }
}

export async function chargerVoyage(session: SessionCompte, id: string, emailsCourants: string[] = []): Promise<{ voyage: VoyageCompte; snapshot: VoyageSnapshot }> {
  try {
    let lignes: VoyageCompte[];
    try {
      lignes = await appelCompte<VoyageCompte[]>(
        `/rest/v1/trips?id=eq.${encodeURIComponent(id)}&select=${champs},share_enabled,share_expires_at,client_state`,
        { session },
      );
    } catch (e) {
      if (!migrationAbsente(e)) throw e;
      lignes = await appelCompte<VoyageCompte[]>(
        `/rest/v1/trips?id=eq.${encodeURIComponent(id)}&owner_id=eq.${encodeURIComponent(session.user.id)}&select=${champs},client_state`,
        { session },
      );
      lignes = lignes.map((v) => ({ ...v, my_role: 'owner', share_enabled: false, share_expires_at: null }));
    }
    const voyage = lignes[0];
    let snapshot = voyage ? validerVoyageSnapshot(voyage.client_state) : null;
    if (!voyage || !snapshot) throw new ErreurCompte('Voyage introuvable sur ton compte, ou accès révoqué.');
    if (!voyage.my_role) {
      const liste = await listerVoyages(session).catch(() => []);
      voyage.my_role = liste.find((v) => v.id === id)?.my_role ?? null;
    }
    if (voyage.my_role === 'owner') {
      const membres = await listerMembresVoyage(session, id).catch(() => []);
      snapshot = fusionnerEmailsAdultesProprietaire(snapshot, membres);
      // Actualiser le même voyage ne doit pas écraser une saisie S non
      // encore sauvegardée par l'ancienne adresse F du serveur.
      if (emailsCourants.length) snapshot = fusionnerEmailsSessionProprietaire(snapshot, emailsCourants);
    } else {
      snapshot = snapshotSansEmailsAdultes(snapshot);
    }
    return { voyage, snapshot };
  } catch (e) { throw erreurMigration(e); }
}

export async function supprimerVoyage(session: SessionCompte, id: string) {
  try {
    await appelCompte('/rest/v1/rpc/delete_nomadly_trip', {
      methode: 'POST', session, corps: { p_trip_id: id },
    });
  } catch (e) {
    if (!migrationAbsente(e)) throw erreurMigration(e);
    await appelCompte(
      `/rest/v1/trips?id=eq.${encodeURIComponent(id)}&owner_id=eq.${encodeURIComponent(session.user.id)}`,
      { methode: 'DELETE', session, entetes: { Prefer: 'return=minimal' } },
    );
  }
}

export interface InvitationVoyage {
  id: string;
  trip_id: string;
  participant_client_key: string;
  invited_name: string;
  role: 'member' | 'teen' | string;
  invited_email?: string | null;
  invited_age?: number | null;
  status: 'pending' | 'approval_pending' | 'approved' | 'rejected' | 'revoked' | 'expired' | string;
  expires_at: string;
  requested_name?: string | null;
  requested_at?: string | null;
  decided_at?: string | null;
  created_at?: string;
}

export interface ApercuInvitation {
  status: string;
  invited_name: string;
  role: 'member' | 'teen' | string;
  age: number | null;
  expires_at: string;
  owner_name: string | null;
  trip_title: string | null;
}

export async function creerInvitationParticipant(
  session: SessionCompte, voyageId: string, clientKey: string, jours = 7,
) {
  try {
    const lignes = await appelCompte<Array<{
      invitation_id: string; code: string; expires_at: string;
      participant_client_key: string; invited_name: string; role: string;
    }>>('/rest/v1/rpc/create_nomadly_participant_invite', {
      methode: 'POST', session,
      corps: { p_trip_id: voyageId, p_client_key: clientKey, p_days: Math.min(7, Math.max(1, jours)) },
    });
    if (!lignes[0]?.code) throw new ErreurCompte('Invitation nominative sans code confirmé. Réessaie.');
    return lignes[0];
  } catch (e) { throw erreurMigration(e); }
}

export async function listerInvitationsVoyage(session: SessionCompte, voyageId: string): Promise<InvitationVoyage[]> {
  try {
    return await appelCompte<InvitationVoyage[]>('/rest/v1/rpc/list_nomadly_trip_invitations', {
      methode: 'POST', session, corps: { p_trip_id: voyageId },
    });
  } catch (e) {
    if (migrationAbsente(e)) return [];
    throw erreurMigration(e);
  }
}

export async function approuverInvitation(session: SessionCompte, invitationId: string) {
  try {
    await appelCompte('/rest/v1/rpc/approve_nomadly_invite', {
      methode: 'POST', session, corps: { p_invitation_id: invitationId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function refuserInvitation(session: SessionCompte, invitationId: string) {
  try {
    await appelCompte('/rest/v1/rpc/reject_nomadly_invite', {
      methode: 'POST', session, corps: { p_invitation_id: invitationId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function revoquerInvitation(session: SessionCompte, invitationId: string) {
  try {
    await appelCompte('/rest/v1/rpc/revoke_nomadly_invite', {
      methode: 'POST', session, corps: { p_invitation_id: invitationId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function desactiverInvitation(session: SessionCompte, voyageId: string) {
  try {
    await appelCompte('/rest/v1/rpc/disable_nomadly_invite', {
      methode: 'POST', session, corps: { p_trip_id: voyageId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function apercuInvitation(session: SessionCompte, code: string): Promise<ApercuInvitation> {
  try {
    const lignes = await appelCompte<ApercuInvitation[]>('/rest/v1/rpc/preview_nomadly_invite', {
      methode: 'POST', session, corps: { p_code: normaliserCodeInvitation(code) },
    });
    if (!lignes[0]) throw new ErreurCompte('Invitation introuvable ou expirée. Demande un nouveau lien nominatif au propriétaire.');
    return lignes[0];
  } catch (e) { throw erreurMigration(e); }
}

export interface ResultatDemandeAcces {
  trip_id: string | null;
  status: 'approval_pending' | 'accepted' | string;
  role: string;
}

/** Le rôle n'est jamais choisi par l'arrivant : il vient de l'invitation
 * nominative créée par le propriétaire. La demande ne donne aucun accès
 * avant approbation du propriétaire. */
export async function demanderAccesVoyage(
  session: SessionCompte, code: string, prenom: string,
  age: number | null, consentementParental = false,
): Promise<ResultatDemandeAcces> {
  try {
    const lignes = await appelCompte<ResultatDemandeAcces[]>(
      '/rest/v1/rpc/request_nomadly_trip_access',
      {
        methode: 'POST', session,
        corps: {
          p_code: normaliserCodeInvitation(code),
          p_name: prenom.trim().slice(0, 30),
          p_age: age,
          p_parental_consent: consentementParental,
          p_parental_consent_version: consentementParental ? VERSION_CONSENTEMENT_PARENTAL : null,
        },
      },
    );
    if (!lignes[0]?.status) throw new ErreurCompte('Demande d’accès sans confirmation. Réessaie.');
    return lignes[0];
  } catch (e) { throw erreurMigration(e); }
}

export interface StatutInvitationEmail {
  participant_client_key: string;
  recipient_email: string;
  status: 'pending' | 'sending' | 'sent' | 'failed' | string;
  attempts: number;
  last_attempt_at: string | null;
  last_sent_at: string | null;
  invite_expires_at: string | null;
  error_code: string | null;
}

export interface ResultatInvitationsEmail {
  code: string | null;
  expires_at: string | null;
  sent: number;
  failed: number;
  skipped: Array<{
    participant_client_key: string;
    email: string;
    name: string;
    status: string;
    reason: string;
  }>;
  results: Array<{
    participant_client_key: string;
    email: string;
    status: 'sent' | 'failed';
    error_code?: string;
  }>;
}

export async function listerStatutsInvitationsEmail(
  session: SessionCompte, voyageId: string,
): Promise<StatutInvitationEmail[]> {
  try {
    return await appelCompte<StatutInvitationEmail[]>(
      '/rest/v1/rpc/list_nomadly_invite_email_status',
      { methode: 'POST', session, corps: { p_trip_id: voyageId } },
    );
  } catch (e) {
    if (migrationAbsente(e)) return [];
    throw erreurMigration(e);
  }
}

/**
 * L'e-mail part côté serveur seulement. Le client ne fournit ni adresse ni
 * code : l'Edge Function relit les adultes déclarés, vérifie le propriétaire,
 * génère le code frais et applique l'anti-doublon du journal.
 */
export async function envoyerInvitationsEmail(
  session: SessionCompte,
  voyageId: string,
  options: { clientKeys?: string[]; resend?: boolean } = {},
): Promise<ResultatInvitationsEmail> {
  try {
    return await appelCompte<ResultatInvitationsEmail>(
      '/functions/v1/send-trip-invites',
      {
        methode: 'POST',
        session,
        corps: {
          trip_id: voyageId,
          client_keys: options.clientKeys?.length ? options.clientKeys : null,
          resend: Boolean(options.resend),
        },
      },
    );
  } catch (e) {
    if (e instanceof ErreurCompte && e.statut === 404)
      throw new ErreurCompte(
        "L'envoi d'invitations par e-mail est indisponible côté serveur. Le lien et le code restent utilisables à la main.",
        e.statut, e.code,
      );
    throw e;
  }
}

export async function listerMembresVoyage(session: SessionCompte, voyageId: string): Promise<MembreVoyage[]> {
  try {
    return await appelCompte<MembreVoyage[]>('/rest/v1/rpc/list_nomadly_trip_members', {
      methode: 'POST', session, corps: { p_trip_id: voyageId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function revoquerMembre(session: SessionCompte, voyageId: string, participantId: string) {
  try {
    await appelCompte('/rest/v1/rpc/revoke_nomadly_member', {
      methode: 'POST', session,
      corps: { p_trip_id: voyageId, p_participant_id: participantId },
    });
  } catch (e) { throw erreurMigration(e); }
}

export async function quitterVoyage(session: SessionCompte, voyageId: string) {
  try {
    await appelCompte('/rest/v1/rpc/leave_nomadly_trip', {
      methode: 'POST', session, corps: { p_trip_id: voyageId },
    });
  } catch (e) { throw erreurMigration(e); }
}

/** Export : voyages propriétaire et partagés, sans code, sans identifiant de compte et sans e-mail des membres. */
export async function exporterVoyages(session: SessionCompte) {
  const voyages = await listerVoyages(session);
  const details = [];
  for (const voyage of voyages) {
    const [charge, packing_items, trip_expenses, trip_participants] = await Promise.all([
      chargerVoyage(session, voyage.id),
      appelCompte(`/rest/v1/packing_items?trip_id=eq.${encodeURIComponent(voyage.id)}&select=id,title,subtitle,category,is_checked,from_noma,created_at&order=created_at.asc`, { session }),
      appelCompte(`/rest/v1/trip_expenses?trip_id=eq.${encodeURIComponent(voyage.id)}&select=id,category,planned_amount,spent_amount,day_label,note,created_at&order=created_at.asc`, { session }),
      appelCompte('/rest/v1/rpc/list_nomadly_trip_members', {
        methode: 'POST', session, corps: { p_trip_id: voyage.id },
      }).then((membres) => (membres as MembreVoyage[]).map(({ invite_email: _email, ...membre }) => membre))
        .catch(() => appelCompte(`/rest/v1/trip_participants?trip_id=eq.${encodeURIComponent(voyage.id)}&select=id,name,role,age,setup,invite_status,noma_stars,created_at&order=created_at.asc`, { session })),
    ]);
    const { client_state: _ignore, ...voyageSansEtatBrut } = voyage;
    details.push({ ...voyageSansEtatBrut, etat: snapshotSansEmailsAdultes(charge.snapshot), packing_items, trip_expenses, trip_participants });
  }
  return details;
}
