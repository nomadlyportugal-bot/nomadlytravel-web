import { appelCompte, ErreurCompte, type SessionCompte } from './supabase';
import {
  depensesVersTripExpenses, titreVoyage, validerVoyageSnapshot,
  voyageursVersTripParticipants, type VoyageSnapshot,
} from '@/data/voyage';
import type { LigneListe } from '@/data/liste';
import { lignesVersPackingItems } from '@/data/voyage';

export interface VoyageCompte {
  id: string; title: string; destination: string;
  start_date: string; end_date: string; transport: string;
  mode: string | null; profile: string | null;
  created_at: string; updated_at: string;
  client_state?: unknown;
}

const champs = 'id,title,destination,start_date,end_date,transport,mode,profile,created_at,updated_at';
const erreurMigration = (e: unknown) => {
  if (e instanceof ErreurCompte && (e.statut === 404 || e.code === 'PGRST202' || e.code === '42703'))
    return new ErreurCompte("La sauvegarde voyage n'est pas encore activée côté serveur. Ton voyage reste sur cet appareil, rien n'a été perdu.", e.statut, e.code);
  return e;
};

export async function listerVoyages(session: SessionCompte): Promise<VoyageCompte[]> {
  try {
    return await appelCompte<VoyageCompte[]>(
      `/rest/v1/trips?owner_id=eq.${encodeURIComponent(session.user.id)}&select=${champs}&order=updated_at.desc`,
      { session },
    );
  } catch (e) { throw erreurMigration(e); }
}

export async function sauvegarderVoyage(
  session: SessionCompte, snapshot: VoyageSnapshot,
  lignes: LigneListe[], estCochee: (l: LigneListe) => boolean,
  voyageId?: string | null,
): Promise<string> {
  const propre = validerVoyageSnapshot(snapshot);
  if (!propre) throw new ErreurCompte('Voyage illisible, sauvegarde annulée sans toucher au compte.');
  try {
    const id = await appelCompte<string>('/rest/v1/rpc/save_nomadly_trip', {
      methode: 'POST', session,
      corps: {
        p_trip_id: voyageId || null,
        p_title: titreVoyage(propre),
        p_destination: propre.assistant.destination || 'Destination à définir',
        p_start_date: propre.assistant.depart || null,
        p_end_date: propre.assistant.retour || null,
        p_transport: propre.universId,
        p_mode: propre.universId,
        p_profile: propre.assistant.profil,
        p_state: propre,
        p_packing_items: lignesVersPackingItems(lignes, estCochee),
        p_trip_expenses: depensesVersTripExpenses(propre),
        p_trip_participants: voyageursVersTripParticipants(propre),
      },
    });
    if (!id) throw new ErreurCompte('Sauvegarde sans confirmation du serveur. Réessaie.');
    return id;
  } catch (e) { throw erreurMigration(e); }
}

export async function chargerVoyage(session: SessionCompte, id: string): Promise<{ voyage: VoyageCompte; snapshot: VoyageSnapshot }> {
  try {
    const lignes = await appelCompte<VoyageCompte[]>(
      `/rest/v1/trips?id=eq.${encodeURIComponent(id)}&owner_id=eq.${encodeURIComponent(session.user.id)}&select=${champs},client_state`,
      { session },
    );
    const voyage = lignes[0];
    const snapshot = voyage ? validerVoyageSnapshot(voyage.client_state) : null;
    if (!voyage || !snapshot) throw new ErreurCompte('Voyage introuvable sur ton compte.');
    return { voyage, snapshot };
  } catch (e) { throw erreurMigration(e); }
}

export async function supprimerVoyage(session: SessionCompte, id: string) {
  try {
    await appelCompte(
      `/rest/v1/trips?id=eq.${encodeURIComponent(id)}&owner_id=eq.${encodeURIComponent(session.user.id)}`,
      { methode: 'DELETE', session, entetes: { Prefer: 'return=minimal' } },
    );
  } catch (e) { throw erreurMigration(e); }
}

/** Export complet : voyages du propriétaire et lignes miroir associées. */
export async function exporterVoyages(session: SessionCompte) {
  const voyages = await listerVoyages(session);
  const details = [];
  for (const voyage of voyages) {
    const [charge, packing_items, trip_expenses, trip_participants] = await Promise.all([
      chargerVoyage(session, voyage.id),
      appelCompte(`/rest/v1/packing_items?trip_id=eq.${encodeURIComponent(voyage.id)}&select=*&order=created_at.asc`, { session }),
      appelCompte(`/rest/v1/trip_expenses?trip_id=eq.${encodeURIComponent(voyage.id)}&select=*&order=created_at.asc`, { session }),
      appelCompte(`/rest/v1/trip_participants?trip_id=eq.${encodeURIComponent(voyage.id)}&select=id,name,role,age,setup,invite_status,noma_stars,created_at&order=created_at.asc`, { session }),
    ]);
    details.push({ ...voyage, etat: charge.snapshot, packing_items, trip_expenses, trip_participants });
  }
  return details;
}
