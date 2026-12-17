import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, ListChecks, Wallet, Sparkles, Compass } from 'lucide-react';
import { ChoixExplorateur, useExplorateurPartage } from '@/components/Brand';

/**
 * Compte en démonstration honnête, pour tous les voyageurs :
 * seul, à plusieurs ou en famille. Aucun identifiant n'est envoyé
 * ni enregistré, il n'y a pas encore de vrai système de compte.
 */

const section = 'mx-auto max-w-6xl px-4 py-14 sm:px-6';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';
const champ = 'mt-2 w-full rounded-2xl border border-[#e2d5bd] bg-white px-4 py-3.5 text-[#14231d] outline-none focus:border-[#c75b39]';

function BandeauDemo() {
  return (
    <p className="rounded-2xl bg-[#efe0c8] p-4 font-semibold text-[#14231d]" role="note">
      Démonstration : le compte n'est pas encore réel. Aucun identifiant n'est envoyé ni enregistré,
      rien ne part vers un serveur. Tu peux préparer ton voyage tout de suite, sans compte.
    </p>
  );
}

function LiensLegaux() {
  return (
    <p className="mt-5 text-center text-sm text-[#5d6d63]">
      <Link to="/conditions" className="font-bold text-[#c75b39]">Conditions d'utilisation</Link>
      {' · '}
      <Link to="/confidentialite" className="font-bold text-[#c75b39]">Confidentialité</Link>
      {' · '}
      <Link to="/#beta" className="font-bold text-[#c75b39]">Rejoindre la bêta</Link>
    </p>
  );
}

function FormulaireCompte({ mode }: { mode: 'connexion' | 'inscription' }) {
  const [envoye, setEnvoye] = useState(false);
  const [modeFamille, setModeFamille] = useState(false);
  const { explorateur, setExplorateur, prenom, setPrenom } = useExplorateurPartage();
  return (
    <section className={`${section} grid items-center gap-12 lg:grid-cols-2`}>
      <div>
        <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
        <h1 className={`${titre} mt-3`}>{mode === 'connexion' ? 'Bon retour sur le chemin.' : 'Crée ton compte voyageur.'}</h1>
        <p className="mt-5 max-w-lg text-lg text-[#5d6d63]">
          Seul, à plusieurs ou en famille, le compte servira à retrouver tes voyages, tes listes
          Qui prend quoi et ton budget, et à inviter les autres voyageurs.
        </p>
        <p className="mt-4 max-w-lg text-lg text-[#5d6d63]">
          En mode famille, ton enfant propose des objets dans ses missions avec Noma, le petit crabe,
          et tu valides avant que ça entre dans la liste. Les enfants ne sont jamais visibles par des inconnus.
        </p>
        <p className="mt-4 flex max-w-lg items-start gap-2 font-semibold text-[#5d6d63]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#174f3a]" />
          Pour l'instant, tout reste dans cet onglet : aucun compte réel, aucune donnée envoyée.
        </p>
      </div>
      <form
        className="rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm"
        onSubmit={(e) => { e.preventDefault(); setEnvoye(true); }}
      >
        <BandeauDemo />
        {mode === 'inscription' && (
          <>
            <label className="mt-6 block font-bold">Prénom
              <input required maxLength={60} autoComplete="given-name" className={champ} placeholder="Ton prénom" />
            </label>
            <label className="mt-5 flex items-start gap-3 font-semibold text-[#5d6d63]">
              <input
                type="checkbox"
                checked={modeFamille}
                onChange={(e) => setModeFamille(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#174f3a]"
              />
              <span>
                Je voyage en famille : ajouter l'explorateur de mon enfant.
                <span className="block text-sm font-normal">Optionnel, tu peux aussi le faire plus tard, ou voyager sans enfant.</span>
              </span>
            </label>
            {modeFamille && (
              <>
                <div className="mt-5"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>
                <label className="mt-5 block font-bold">Prénom de l'explorateur de ton enfant
                  <input maxLength={30} value={prenom} onChange={(e) => setPrenom(e.target.value)} className={champ} placeholder="À choisir par ton enfant" />
                  <span className="mt-1.5 block text-sm font-semibold text-[#5d6d63]">Le petit explorateur n'a pas de nom : ton enfant le nomme lui-même, ou il prend son nom. Noma, le petit crabe, l'accompagne.</span>
                </label>
              </>
            )}
          </>
        )}
        <label className="mt-5 block font-bold">E-mail
          <input required type="email" maxLength={120} autoComplete="email" className={champ} placeholder="toi@exemple.fr" />
        </label>
        <label className="mt-5 block font-bold">Mot de passe
          <input required type="password" minLength={8} maxLength={80} autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'} className={champ} placeholder="8 caractères minimum" />
        </label>
        {mode === 'connexion' && (
          <p className="mt-3 text-sm text-[#5d6d63]">
            Mot de passe oublié ? La récupération arrivera avec le vrai compte. En démonstration,
            aucun identifiant n'est enregistré, il n'y a donc rien à récupérer.
          </p>
        )}
        <button type="submit" className="mt-7 w-full rounded-full bg-[#174f3a] px-6 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#0f3d2c]">
          {mode === 'connexion' ? 'Se connecter' : 'Créer ton compte'}
        </button>
        {envoye && (
          <p className="mt-5 rounded-2xl bg-[#efe0c8] p-4 font-semibold" role="status">
            Démonstration : aucun identifiant n'a été envoyé ni enregistré. Prépare ton voyage
            depuis l'accueil, il reste dans cet onglet.
          </p>
        )}
        <p className="mt-6 text-center text-[#5d6d63]">
          {mode === 'connexion'
            ? <>Pas encore de compte ? <Link to="/inscription" className="font-bold text-[#c75b39]">Créer ton compte</Link></>
            : <>Déjà un compte ? <Link to="/connexion" className="font-bold text-[#c75b39]">Se connecter</Link></>}
        </p>
        <LiensLegaux />
      </form>
    </section>
  );
}

export function Connexion() { return <FormulaireCompte mode="connexion" />; }
export function Inscription() { return <FormulaireCompte mode="inscription" />; }

export function TableauDeBord() {
  const cartes = [
    [Compass, 'Préparer un voyage', 'Seul, à plusieurs ou en famille : destination, dates et qui prend quoi.', '/#preparer'],
    [ListChecks, 'Ta liste', 'La liste Qui prend quoi de ton voyage en cours, dans cet onglet.', '/#preparer'],
    [Wallet, 'Ton budget', 'Budget par postes, prévu et dépensé, coût par voyageur.', '/#preparer'],
    [Sparkles, 'Propositions à valider', 'En mode famille, ton enfant propose, tu valides avant que ça entre dans la liste.', '/#preparer'],
    [Users, 'Espace enfant', 'Les missions avec Noma, seulement si tu voyages en famille.', '/espace-enfant'],
  ] as const;
  return (
    <section className={section}>
      <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
      <h1 className={`${titre} mt-3`}>Tes voyages, au même endroit.</h1>
      <div className="mt-6 max-w-2xl"><BandeauDemo /></div>
      <div className="mt-10 rounded-[2rem] border border-dashed border-[#e2d5bd] bg-white p-8 text-center">
        <h2 className="font-display text-2xl font-bold">Aucun voyage enregistré pour l'instant</h2>
        <p className="mx-auto mt-2 max-w-xl text-[#5d6d63]">
          C'est normal en démonstration : ton voyage en cours reste dans cet onglet, rien n'est envoyé.
          Quand le vrai compte arrivera, tes voyages se retrouveront ici.
        </p>
        <Link to="/#preparer" className="mt-6 inline-block rounded-full bg-[#c75b39] px-8 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#a84a2e]">
          Préparer un voyage
        </Link>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cartes.map(([Icon, a, b, lien]) => (
          <Link key={a} to={lien} className="rounded-[1.75rem] border border-[#e2d5bd] bg-white p-6 transition hover:border-[#c75b39]">
            <Icon className="h-9 w-9 text-[#c75b39]" />
            <h2 className="mt-4 font-display text-2xl font-bold">{a}</h2>
            <p className="mt-2 text-[#5d6d63]">{b}</p>
          </Link>
        ))}
      </div>
      <p className="mt-10 max-w-2xl text-sm text-[#5d6d63]">
        Suppression de compte : elle arrivera avec le vrai compte. En démonstration, il n'y a aucun
        compte ni aucune donnée enregistrée à supprimer, fermer l'onglet suffit.
      </p>
      <LiensLegaux />
    </section>
  );
}
