import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  compteConfigure,
  connecter,
  deconnecter as deconnecterServeur,
  enregistrerAcceptation,
  enregistrerSession,
  inscrire,
  lireSession,
  rafraichir,
  utilisateurCourant,
  type SessionCompte,
} from './supabase';
import { effacerDonneesVoyageAppareil, lireRetourInvitation } from './appareil';

export const VERSION_CONDITIONS = '2026-12-18';

interface ContexteCompte {
  configure: boolean;
  chargement: boolean;
  session: SessionCompte | null;
  inscrireCompte: (email: string, motDePasse: string, prenom: string, modeFamille: boolean, ageConfirme: boolean, retourInvitation?: boolean) => Promise<{ confirmationRequise: boolean }>;
  connecterCompte: (email: string, motDePasse: string) => Promise<void>;
  deconnecterCompte: () => Promise<void>;
  adopterSession: (s: SessionCompte) => Promise<SessionCompte>;
  oublierSessionLocale: () => void;
  obtenirSessionFraiche: (force?: boolean) => Promise<SessionCompte | null>;
}

const Contexte = createContext<ContexteCompte | null>(null);

function enregistrerAcceptationDeclaree(session: SessionCompte) {
  if (session.user.user_metadata?.terms_version === VERSION_CONDITIONS)
    void enregistrerAcceptation(session, VERSION_CONDITIONS);
}

export function FournisseurCompte({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionCompte | null>(null);
  const [chargement, setChargement] = useState(true);
  const minuteur = useRef<number | undefined>(undefined);

  const appliquer = useCallback((s: SessionCompte | null) => {
    setSession(s);
    enregistrerSession(s);
  }, []);

  const adopterSession = useCallback(async (s: SessionCompte) => {
    const utilisateur = await utilisateurCourant(s);
    const complete = { ...s, user: utilisateur };
    appliquer(complete);
    enregistrerAcceptationDeclaree(complete);
    return complete;
  }, [appliquer]);

  useEffect(() => {
    let annule = false;
    (async () => {
      const existante = compteConfigure ? lireSession() : null;
      if (!existante) {
        if (!annule) setChargement(false);
        return;
      }
      try {
        const fraiche =
          existante.expires_at * 1000 < Date.now() + 60_000
            ? await rafraichir(existante)
            : existante;
        const utilisateur = await utilisateurCourant(fraiche);
        if (!annule) appliquer({ ...fraiche, user: utilisateur });
      } catch {
        if (!annule) appliquer(null);
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => { annule = true; };
  }, [appliquer]);

  useEffect(() => {
    window.clearTimeout(minuteur.current);
    if (!session) return;
    const delai = Math.max(5_000, session.expires_at * 1000 - Date.now() - 60_000);
    minuteur.current = window.setTimeout(async () => {
      try {
        appliquer(await rafraichir(session));
      } catch {
        appliquer(null);
      }
    }, Math.min(delai, 2_147_000_000));
    return () => window.clearTimeout(minuteur.current);
  }, [session, appliquer]);

  const inscrireCompte = useCallback(
    async (email: string, motDePasse: string, prenom: string, modeFamille: boolean, ageConfirme: boolean, retourInvitation = false) => {
      const { session: nouvelle } = await inscrire(email, motDePasse, {
        first_name: prenom,
        mode_famille: modeFamille,
        terms_version: VERSION_CONDITIONS,
        age_confirme: ageConfirme,
      }, retourInvitation || Boolean(lireRetourInvitation()));
      if (nouvelle) {
        await adopterSession(nouvelle);
        return { confirmationRequise: false };
      }
      return { confirmationRequise: true };
    },
    [adopterSession],
  );

  const connecterCompte = useCallback(
    async (email: string, motDePasse: string) => {
      const s = await connecter(email, motDePasse);
      appliquer(s);
      enregistrerAcceptationDeclaree(s);
    },
    [appliquer],
  );

  const deconnecterCompte = useCallback(async () => {
    const actuelle = session;
    appliquer(null);
    // Appareil partagé : voyage, enfant, budget, carnet, propositions et
    // identifiant compte disparaissent. Seul le code d'invitation en attente
    // reste, borné à 7 jours, pour pouvoir revenir après connexion.
    effacerDonneesVoyageAppareil({ garderRetourInvitation: true });
    await deconnecterServeur(actuelle);
  }, [session, appliquer]);

  const obtenirSessionFraiche = useCallback(async (force = false) => {
    if (!session) return null;
    if (!force && session.expires_at * 1000 > Date.now() + 120_000) return session;
    const fraiche = await rafraichir(session);
    const utilisateur = await utilisateurCourant(fraiche);
    const complete = { ...fraiche, user: utilisateur };
    appliquer(complete);
    enregistrerAcceptationDeclaree(complete);
    return complete;
  }, [session, appliquer]);

  const oublierSessionLocale = useCallback(() => {
    appliquer(null);
    effacerDonneesVoyageAppareil();
  }, [appliquer]);

  return (
    <Contexte.Provider
      value={{
        configure: compteConfigure,
        chargement,
        session,
        inscrireCompte,
        connecterCompte,
        deconnecterCompte,
        adopterSession,
        oublierSessionLocale,
        obtenirSessionFraiche,
      }}
    >
      {children}
    </Contexte.Provider>
  );
}

export function useCompte(): ContexteCompte {
  const ctx = useContext(Contexte);
  if (!ctx) throw new Error('useCompte hors FournisseurCompte');
  return ctx;
}
