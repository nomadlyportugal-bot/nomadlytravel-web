import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Map, Award, Settings, ListChecks } from 'lucide-react';
import { ChoixExplorateur, DuoExplorateurNoma, ExplorateurAvatar, NomaAvatar, useExplorateurPartage } from '@/components/Brand';

/**
 * Comptes et admin adaptés à l'organisateur de voyage.
 * Démonstration locale : aucun identifiant n'est envoyé ni enregistré.
 * Le branchement réel passera par les variables d'environnement
 * VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY, jamais de clé en dur.
 */

const section = 'mx-auto max-w-6xl px-4 py-14 sm:px-6';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';
const champ = 'mt-2 w-full rounded-2xl border border-[#e2d5bd] bg-white px-4 py-3.5 text-[#14231d] outline-none focus:border-[#c75b39]';

function FormulaireCompte({ mode }: { mode: 'connexion' | 'inscription' }) {
  const [envoye, setEnvoye] = useState(false);
  const { explorateur, setExplorateur, prenom, setPrenom } = useExplorateurPartage();
  return (
    <section className={`${section} grid items-center gap-12 lg:grid-cols-2`}>
      <div>
        <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Compte famille</p>
        <h1 className={`${titre} mt-3`}>{mode === 'connexion' ? 'Bon retour sur le chemin.' : 'Crée le compte de ta famille.'}</h1>
        <p className="mt-5 max-w-lg text-lg text-[#5d6d63]">
          Le compte sert à retrouver tes voyages, inviter les autres voyageurs et garder les missions des enfants
          dans le cercle familial. Les enfants ne sont jamais visibles par des inconnus.
        </p>
        <div className="mt-8 flex items-center gap-3"><ExplorateurAvatar className="h-16 w-16" prenom={prenom} /><NomaAvatar className="h-16 w-20" /><p className="font-semibold text-[#5d6d63]">Ton explorateur, que ton enfant nomme lui-même, et Noma, le petit crabe, gardent le cercle familial.</p></div><DuoExplorateurNoma className="mt-6 max-w-[440px]" />
      </div>
      <form
        className="rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm"
        onSubmit={(e) => { e.preventDefault(); setEnvoye(true); }}
      >
        {mode === 'inscription' && (
          <>
            <label className="block font-bold">Prénom
              <input required maxLength={60} autoComplete="given-name" className={champ} placeholder="Ton prénom" />
            </label>
            <div className="mt-5"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>
            <label className="mt-5 block font-bold">Prénom de l'explorateur de ton enfant
              <input maxLength={30} value={prenom} onChange={(e) => setPrenom(e.target.value)} className={champ} placeholder="À choisir par ton enfant" />
              <span className="mt-1.5 block text-sm font-semibold text-[#5d6d63]">Le petit explorateur n'a pas de nom : ton enfant le nomme lui-même, ou il prend son nom. Noma, le petit crabe, l'accompagne.</span>
            </label>
          </>
        )}
        <label className="mt-5 block font-bold">E-mail
          <input required type="email" maxLength={120} autoComplete="email" className={champ} placeholder="toi@exemple.fr" />
        </label>
        <label className="mt-5 block font-bold">Mot de passe
          <input required type="password" minLength={8} maxLength={80} autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'} className={champ} placeholder="8 caractères minimum" />
        </label>
        <button type="submit" className="mt-7 w-full rounded-full bg-[#174f3a] px-6 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#0f3d2c]">
          {mode === 'connexion' ? 'Se connecter' : 'Créer notre compte'}
        </button>
        {envoye && (
          <p className="mt-5 rounded-2xl bg-[#efe0c8] p-4 font-semibold" role="status">
            Démonstration : aucun identifiant n'a été envoyé ni enregistré. Le branchement réel des comptes
            se fera par variables d'environnement, sans aucune clé dans le code.
          </p>
        )}
        <p className="mt-6 text-center text-[#5d6d63]">
          {mode === 'connexion'
            ? <>Pas encore de compte ? <Link to="/inscription" className="font-bold text-[#c75b39]">Créer le compte famille</Link></>
            : <>Déjà un compte ? <Link to="/connexion" className="font-bold text-[#c75b39]">Se connecter</Link></>}
        </p>
        <p className="mt-4 flex items-start gap-2 text-sm text-[#5d6d63]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#174f3a]" />
          Rôles gardés de l'application : parent organisateur, voyageur invité, enfant en mode Noma, administrateur.
        </p>
      </form>
    </section>
  );
}

export function Connexion() { return <FormulaireCompte mode="connexion" />; }
export function Inscription() { return <FormulaireCompte mode="inscription" />; }

export function TableauDeBord() {
  return (
    <section className={section}>
      <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Tableau de bord famille</p>
      <h1 className={`${titre} mt-3`}>Tes voyages, au même endroit.</h1>
      <p className="mt-5 max-w-2xl text-lg text-[#5d6d63]">
        Démonstration de l'espace compte adapté à l'organisateur de voyage. Aucune donnée réelle n'est affichée ici.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {[
          [ListChecks, 'Préparation', 'Listes Qui prend quoi, budget et rappels de chaque voyage.'],
          [Users, 'Voyageurs', 'Parents, invités par lien et enfants en mode Noma.'],
          [Map, 'GPS et itinéraires', 'Étapes sur carte et hors ligne, prévu en V2.'],
          [Award, 'Badges', 'Badges d’explorateur de la famille et de la tribu, prévu en V3.'],
        ].map(([Icon, a, b]) => {
          const I = Icon as typeof Users;
          return (
            <article key={a as string} className="rounded-[1.75rem] border border-[#e2d5bd] bg-white p-6">
              <I className="h-9 w-9 text-[#c75b39]" />
              <h2 className="mt-4 font-display text-2xl font-bold">{a as string}</h2>
              <p className="mt-2 text-[#5d6d63]">{b as string}</p>
            </article>
          );
        })}
      </div>
      <Link to="/#preparer" className="mt-10 inline-block rounded-full bg-[#c75b39] px-8 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#a84a2e]">
        Préparer un voyage
      </Link>
    </section>
  );
}

export function Admin() {
  return (
    <section className={section}>
      <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Administration</p>
      <h1 className={`${titre} mt-3`}>Piloter Nomadly, sans la location.</h1>
      <p className="mt-5 max-w-2xl text-lg text-[#5d6d63]">
        Admin adapté à l'organisateur de voyage : l'ancien pilotage des annonces de vans a disparu,
        remplacé par les voyages des familles, la tribu et les réglages du produit.
        Démonstration, aucune donnée réelle, aucun accès ouvert.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          [Users, 'Utilisateurs et rôles', 'Parents, invités, enfants en mode Noma, administrateurs.'],
          [Map, 'Itinéraires et tribu', 'Étapes, suggestions et signalements, adultes seulement.'],
          [Settings, 'Réglages', 'Univers de voyage, listes types, missions avec Noma et bêta.'],
        ].map(([Icon, a, b]) => {
          const I = Icon as typeof Users;
          return (
            <article key={a as string} className="rounded-[1.75rem] border border-[#e2d5bd] bg-white p-6">
              <I className="h-9 w-9 text-[#174f3a]" />
              <h2 className="mt-4 font-display text-2xl font-bold">{a as string}</h2>
              <p className="mt-2 text-[#5d6d63]">{b as string}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
