import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Users, ListChecks, Wallet, Sparkles, Compass, LogOut, Download, Trash2 } from 'lucide-react';
import { AVATARS_ADULTES, ChoixAvatarAdulte, ChoixExplorateur, avatarAdulteDepuisProfil, useExplorateurPartage, type AvatarAdulteId } from '@/components/Brand';
import { useCompte, VERSION_CONDITIONS } from '@/lib/auth';
import {
  changerEmail,
  changerMotDePasse,
  connecter,
  demanderReinitialisation,
  ErreurCompte,
  lireAcceptations,
  lireSession,
  lireProfil,
  majProfil,
  masquerEmail,
  sessionDepuisUrl,
  supprimerCompte,
  type ProfilCompte,
} from '@/lib/supabase';
import { chargerVoyage, exporterVoyages, listerVoyages, supprimerVoyage, type VoyageCompte } from '@/lib/voyages';

/**
 * Compte réel Nomadly, lot A : inscription, confirmation, connexion,
 * session persistante, oubli et réinitialisation, profil privé, export,
 * suppression via fonction serveur. La liste, le budget et les
 * propositions restent dans l'onglet jusqu'au lot B, dit honnêtement.
 */

const section = 'mx-auto max-w-6xl px-4 py-14 sm:px-6';
const titre = 'font-display text-4xl font-bold text-[#14231d] sm:text-5xl';
const champ = 'mt-2 w-full rounded-2xl border border-[#e2d5bd] bg-white px-4 py-3.5 text-[#14231d] outline-none focus:border-[#c75b39]';
const bouton = 'w-full rounded-full bg-[#174f3a] px-6 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#0f3d2c] disabled:opacity-60';

function LiensLegaux() {
  return (
    <p className="mt-5 text-center text-sm text-[#5d6d63]">
      <Link to="/conditions" className="font-bold text-[#c75b39]">Conditions d'utilisation</Link>
      {' · '}
      <Link to="/confidentialite" className="font-bold text-[#c75b39]">Confidentialité</Link>
    </p>
  );
}

function Message({ texte, erreur = false }: { texte: string; erreur?: boolean }) {
  return (
    <p
      className={`mt-5 rounded-2xl p-4 font-semibold ${erreur ? 'bg-[#f6ddd2] text-[#7a2d18]' : 'bg-[#dce8dd] text-[#14231d]'}`}
      role={erreur ? 'alert' : 'status'}
    >
      {texte}
    </p>
  );
}

function PasBranche() {
  return (
    <p className="rounded-2xl bg-[#efe0c8] p-4 font-semibold text-[#14231d]" role="note">
      Le compte n'est pas encore branché sur le serveur. Tu peux préparer ton voyage tout de suite,
      sans compte, il reste dans cet onglet.
    </p>
  );
}

function validerEmail(email: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return "Cette adresse e-mail n'a pas l'air valide.";
  return null;
}

function FormulaireCompte({ mode }: { mode: 'connexion' | 'inscription' }) {
  const { configure, session, chargement, inscrireCompte, connecterCompte } = useCompte();
  const naviguer = useNavigate();
  const [params] = useSearchParams();
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [conditions, setConditions] = useState(false);
  const [modeFamille, setModeFamille] = useState(false);
  const [oubli, setOubli] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState(
    params.get('confirme') ? 'Adresse confirmée. Connecte-toi pour retrouver ton compte.' : '',
  );
  const { explorateur, setExplorateur, prenom: prenomExplorateur, setPrenom: setPrenomExplorateur } =
    useExplorateurPartage();

  useEffect(() => {
    if (!chargement && session) naviguer('/tableau-de-bord', { replace: true });
  }, [chargement, session, naviguer]);

  async function soumettre(e: FormEvent) {
    e.preventDefault();
    setErreur('');
    setInfo('');
    const souciEmail = validerEmail(email);
    if (souciEmail) { setErreur(souciEmail); return; }
    if (oubli) {
      setEnCours(true);
      try {
        await demanderReinitialisation(email.trim());
        setInfo("Si un compte existe avec cette adresse, un e-mail de réinitialisation vient de partir. Vérifie aussi les indésirables.");
      } catch (err) {
        setErreur(err instanceof ErreurCompte ? err.message : 'Demande impossible pour le moment.');
      } finally { setEnCours(false); }
      return;
    }
    if (motDePasse.length < 8) { setErreur('Mot de passe : 8 caractères minimum.'); return; }
    if (mode === 'inscription') {
      if (!prenom.trim()) { setErreur('Ton prénom nous aide à personnaliser ton compte.'); return; }
      if (!conditions) { setErreur("Coche l'acceptation des conditions pour créer ton compte."); return; }
    }
    setEnCours(true);
    try {
      if (mode === 'inscription') {
        const { confirmationRequise } = await inscrireCompte(email.trim(), motDePasse, prenom.trim(), modeFamille);
        setMotDePasse('');
        if (confirmationRequise) {
          setInfo("Compte créé. Ouvre l'e-mail de confirmation envoyé à ton adresse, puis connecte-toi ici.");
        } else {
          naviguer('/tableau-de-bord', { replace: true });
        }
      } else {
        await connecterCompte(email.trim(), motDePasse);
        setMotDePasse('');
        naviguer('/tableau-de-bord', { replace: true });
      }
    } catch (err) {
      setErreur(err instanceof ErreurCompte ? err.message : 'Quelque chose a coincé. Réessaie.');
    } finally { setEnCours(false); }
  }

  return (
    <section className={`${section} grid items-center gap-12 lg:grid-cols-2`}>
      <div>
        <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
        <h1 className={`${titre} mt-3`}>{mode === 'connexion' ? 'Bon retour sur le chemin.' : 'Crée ton compte voyageur.'}</h1>
        <p className="mt-5 max-w-lg text-lg text-[#5d6d63]">
          Seul, à plusieurs ou en famille, ton compte garde ton profil voyageur et te reconnaît
          d'une visite à l'autre.
        </p>
        <p className="mt-4 max-w-lg text-lg text-[#5d6d63]">
          En mode famille, ton enfant propose des objets dans ses missions avec Noma, le petit crabe,
          et tu valides avant que ça entre dans la liste. Les enfants ne sont jamais visibles par des inconnus.
        </p>
        <p className="mt-4 flex max-w-lg items-start gap-2 font-semibold text-[#5d6d63]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#174f3a]" />
          Ton profil est privé : toi seul le lis et le modifies. Connecté, tu peux sauvegarder ton voyage, sa liste et son budget sur ton compte et les retrouver sur tes autres appareils.
        </p>
      </div>
      <form className="rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm" onSubmit={soumettre} noValidate>
        {!configure && <PasBranche />}
        {mode === 'inscription' && !oubli && (
          <>
            <label className="mt-6 block font-bold">Prénom
              <input required maxLength={60} autoComplete="given-name" className={champ} placeholder="Ton prénom"
                value={prenom} onChange={(e) => setPrenom(e.target.value)} />
            </label>
            <label className="mt-5 flex items-start gap-3 font-semibold text-[#5d6d63]">
              <input type="checkbox" checked={modeFamille} onChange={(e) => setModeFamille(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#174f3a]" />
              <span>
                Je voyage en famille : ajouter l'explorateur de mon enfant.
                <span className="block text-sm font-normal">Optionnel, tu peux aussi le faire plus tard, ou voyager sans enfant.</span>
              </span>
            </label>
            {modeFamille && (
              <>
                <div className="mt-5"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>
                <label className="mt-5 block font-bold">Prénom de l'explorateur de ton enfant
                  <input maxLength={30} value={prenomExplorateur} onChange={(e) => setPrenomExplorateur(e.target.value)}
                    className={champ} placeholder="À choisir par ton enfant" />
                  <span className="mt-1.5 block text-sm font-semibold text-[#5d6d63]">Ton enfant le nomme lui-même, ou il prend son nom. Petit de 4 à 7 ans, adolescent de 8 à 16 ans. Noma, le petit crabe, l'accompagne.</span>
                </label>
              </>
            )}
          </>
        )}
        <label className="mt-5 block font-bold">E-mail
          <input required type="email" maxLength={120} autoComplete="email" className={champ} placeholder="toi@exemple.fr"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {!oubli && (
          <label className="mt-5 block font-bold">Mot de passe
            <input required type="password" minLength={8} maxLength={80}
              autoComplete={mode === 'connexion' ? 'current-password' : 'new-password'}
              className={champ} placeholder="8 caractères minimum"
              value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
          </label>
        )}
        {mode === 'inscription' && !oubli && (
          <label className="mt-5 flex items-start gap-3 font-semibold text-[#5d6d63]">
            <input type="checkbox" checked={conditions} onChange={(e) => setConditions(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#174f3a]" />
            <span>
              J'accepte les{' '}
              <Link to="/conditions" className="font-bold text-[#c75b39]">conditions d'utilisation</Link>
              {' '}(version {VERSION_CONDITIONS}) et la{' '}
              <Link to="/confidentialite" className="font-bold text-[#c75b39]">confidentialité</Link>.
            </span>
          </label>
        )}
        {mode === 'connexion' && !oubli && (
          <p className="mt-3 text-sm">
            <button type="button" className="font-bold text-[#c75b39]"
              onClick={() => { setOubli(true); setErreur(''); setInfo(''); }}>
              Mot de passe oublié ?
            </button>
          </p>
        )}
        {oubli && (
          <p className="mt-3 text-sm text-[#5d6d63]">
            Indique ton adresse, on t'envoie un lien pour choisir un nouveau mot de passe.{' '}
            <button type="button" className="font-bold text-[#c75b39]"
              onClick={() => { setOubli(false); setErreur(''); setInfo(''); }}>
              Revenir à la connexion
            </button>
          </p>
        )}
        <button type="submit" disabled={!configure || enCours} className={`mt-7 ${bouton}`}>
          {enCours ? 'Un instant…' : oubli ? 'Envoyer le lien' : mode === 'connexion' ? 'Se connecter' : 'Créer ton compte'}
        </button>
        {info && <Message texte={info} />}
        {erreur && <Message texte={erreur} erreur />}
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

export function ReinitialiserMotDePasse() {
  const { configure, adopterSession } = useCompte();
  const naviguer = useNavigate();
  const [pret, setPret] = useState(false);
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    const recue = sessionDepuisUrl();
    if (!recue) {
      setErreur("Ce lien n'est plus valable ou a déjà servi. Demande un nouveau lien depuis la page connexion.");
      return;
    }
    adopterSession(recue.session)
      .then(() => {
        window.history.replaceState(null, '', window.location.pathname);
        setPret(true);
      })
      .catch(() => setErreur("Ce lien n'est plus valable. Demande un nouveau lien depuis la page connexion."));
  }, [adopterSession]);

  async function soumettre(e: FormEvent) {
    e.preventDefault();
    setErreur('');
    if (motDePasse.length < 8) { setErreur('Mot de passe : 8 caractères minimum.'); return; }
    if (motDePasse !== confirmation) { setErreur('Les deux mots de passe ne correspondent pas.'); return; }
    setEnCours(true);
    try {
      const session = lireSession();
      if (!session) throw new ErreurCompte('Session introuvable. Demande un nouveau lien.');
      await changerMotDePasse(session, motDePasse);
      setMotDePasse('');
      setConfirmation('');
      setInfo('Mot de passe changé. Tu es connecté, direction ton compte.');
      window.setTimeout(() => naviguer('/tableau-de-bord', { replace: true }), 900);
    } catch (err) {
      setErreur(err instanceof ErreurCompte ? err.message : 'Changement impossible pour le moment.');
    } finally { setEnCours(false); }
  }

  return (
    <section className={`${section} max-w-2xl`}>
      <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
      <h1 className={`${titre} mt-3`}>Nouveau mot de passe.</h1>
      <form className="mt-8 rounded-[2rem] border border-[#e2d5bd] bg-white p-7 shadow-sm" onSubmit={soumettre} noValidate>
        {!configure && <PasBranche />}
        <label className="mt-5 block font-bold">Nouveau mot de passe
          <input required type="password" minLength={8} maxLength={80} autoComplete="new-password"
            className={champ} placeholder="8 caractères minimum" disabled={!pret}
            value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
        </label>
        <label className="mt-5 block font-bold">Encore une fois
          <input required type="password" minLength={8} maxLength={80} autoComplete="new-password"
            className={champ} placeholder="Le même, pour vérifier" disabled={!pret}
            value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
        </label>
        <button type="submit" disabled={!configure || !pret || enCours} className={`mt-7 ${bouton}`}>
          {enCours ? 'Un instant…' : 'Changer mon mot de passe'}
        </button>
        {info && <Message texte={info} />}
        {erreur && <Message texte={erreur} erreur />}
        <p className="mt-6 text-center text-[#5d6d63]">
          <Link to="/connexion" className="font-bold text-[#c75b39]">Revenir à la connexion</Link>
        </p>
        <LiensLegaux />
      </form>
    </section>
  );
}

export function TableauDeBord() {
  const { configure, chargement, session, deconnecterCompte, oublierSessionLocale } = useCompte();
  const { explorateur, ageEnfant, setExplorateur, prenom: prenomExplorateur, setPrenom: setPrenomExplorateur, appliquerVoyage } = useExplorateurPartage();
  const naviguer = useNavigate();
  const [profil, setProfil] = useState<ProfilCompte | null>(null);
  const [nom, setNom] = useState('');
  const [nomFamille, setNomFamille] = useState('');
  const [ville, setVille] = useState('');
  const [pays, setPays] = useState('');
  const [avatarAdulte, setAvatarAdulte] = useState<AvatarAdulteId>(AVATARS_ADULTES[0].id);
  const [nouvelEmail, setNouvelEmail] = useState('');
  const [motDePasseSuppression, setMotDePasseSuppression] = useState('');
  const [confirmeSuppression, setConfirmeSuppression] = useState(false);
  const [enCours, setEnCours] = useState('');
  const [erreur, setErreur] = useState('');
  const [info, setInfo] = useState('');
  const [voyages, setVoyages] = useState<VoyageCompte[]>([]);
  const [voyagesCharges, setVoyagesCharges] = useState(false);

  useEffect(() => {
    if (!session) return;
    let annule = false;
    listerVoyages(session)
      .then((v) => { if (!annule) setVoyages(v); })
      .catch(() => { if (!annule) setVoyages([]); })
      .finally(() => { if (!annule) setVoyagesCharges(true); });
    return () => { annule = true; };
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let annule = false;
    lireProfil(session)
      .then((p) => {
        if (annule) return;
        setProfil(p);
        setNom(p?.first_name ?? String(session.user.user_metadata?.first_name ?? session.user.user_metadata?.full_name ?? ''));
        setNomFamille(p?.last_name ?? '');
        setVille(p?.city ?? '');
        setPays(p?.country ?? '');
        setAvatarAdulte(avatarAdulteDepuisProfil(p?.avatar_url));
      })
      .catch(() => { if (!annule) setErreur('Profil illisible pour le moment. Ta connexion, elle, est bien active.'); });
    return () => { annule = true; };
  }, [session]);

  if (chargement) {
    return (
      <section className={section}>
        <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
        <h1 className={`${titre} mt-3`}>On vérifie ta session…</h1>
      </section>
    );
  }

  if (!session) {
    return (
      <section className={`${section} max-w-2xl`}>
        <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
        <h1 className={`${titre} mt-3`}>Connecte-toi pour voir ton compte.</h1>
        <div className="mt-8 rounded-[2rem] border border-[#e2d5bd] bg-white p-8">
          {!configure && <PasBranche />}
          <p className="mt-4 text-lg text-[#5d6d63]">
            Cette page est réservée aux voyageurs connectés. Ton voyage en préparation reste
            accessible sans compte, dans cet onglet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/connexion" className="rounded-full bg-[#174f3a] px-7 py-3.5 font-bold text-[#f7f1e5] hover:bg-[#0f3d2c]">Se connecter</Link>
            <Link to="/inscription" className="rounded-full border border-[#174f3a] px-7 py-3.5 font-bold text-[#174f3a] hover:bg-[#dce8dd]">Créer ton compte</Link>
            <Link to="/#preparer" className="rounded-full px-7 py-3.5 font-bold text-[#c75b39]">Préparer un voyage</Link>
          </div>
        </div>
        <LiensLegaux />
      </section>
    );
  }

  const cartes = [
    [Compass, 'Préparer un voyage', 'Seul, à plusieurs ou en famille : destination, dates et qui prend quoi.', '/preparer'],
    [ListChecks, 'Ta liste', 'La liste Qui prend quoi, sauvegardée sur ton compte quand tu l’enregistres connecté.', '/preparer'],
    [Wallet, 'Ton budget', 'Budget par postes, prévu et dépensé, coût par voyageur.', '/preparer'],
    [Sparkles, 'Propositions à valider', 'En mode famille, ton enfant propose, tu valides avant que ça entre dans la liste.', '/preparer'],
    [Users, 'Espace enfant', 'Les missions avec Noma, seulement si tu voyages en famille.', '/espace-enfant'],
  ] as const;

  async function action(cle: string, fn: () => Promise<void>) {
    setErreur('');
    setInfo('');
    setEnCours(cle);
    try { await fn(); }
    catch (err) { setErreur(err instanceof ErreurCompte ? err.message : 'Action impossible pour le moment.'); }
    finally { setEnCours(''); }
  }

  const avatarChoisi = AVATARS_ADULTES.find((a) => a.id === avatarAdulte) ?? AVATARS_ADULTES[0];

  return (
    <section className={section}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-end gap-4">
          <div className="hidden h-36 w-24 shrink-0 overflow-hidden rounded-[1.75rem] bg-[#efe0c8] px-2 pt-2 sm:block">
            <img src={avatarChoisi.img} alt={avatarChoisi.label} className="h-full w-full object-contain object-bottom" />
          </div>
          <div>
            <p className="font-bold uppercase tracking-[0.16em] text-[#c75b39]">Ton compte</p>
            <h1 className={`${titre} mt-3`}>Bonjour{nom ? ` ${nom}` : ''}.</h1>
            <p className="mt-3 font-semibold text-[#5d6d63]">Connecté avec {masquerEmail(session.user.email)}</p>
          </div>
        </div>
        <button type="button" className="flex items-center gap-2 rounded-full border border-[#174f3a] px-6 py-3 font-bold text-[#174f3a] hover:bg-[#dce8dd]"
          onClick={() => void deconnecterCompte().then(() => naviguer('/connexion'))}>
          <LogOut className="h-5 w-5" /> Se déconnecter
        </button>
      </div>

      <div className="mt-10 rounded-[2rem] border border-[#e2d5bd] bg-white p-8">
        <h2 className="font-display text-2xl font-bold">Tes voyages sauvegardés</h2>
        {!voyagesCharges ? (
          <p className="mt-2 text-[#5d6d63]">On retrouve tes voyages…</p>
        ) : voyages.length === 0 ? (
          <>
            <p className="mt-2 max-w-xl text-[#5d6d63]">
              Aucun voyage sauvegardé sur ton compte pour l'instant. Prépare un voyage, puis
              enregistre-le connecté : liste, budget, voyageurs, animal, âges et propositions
              seront retrouvés sur tes autres appareils.
            </p>
            <Link to="/preparer" className="mt-6 inline-block rounded-full bg-[#c75b39] px-8 py-4 text-lg font-bold text-[#f7f1e5] hover:bg-[#a84a2e]">
              Préparer un voyage
            </Link>
          </>
        ) : (
          <ul className="mt-5 space-y-3">
            {voyages.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e2d5bd] bg-[#fffdf8] p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#14231d]">{v.title}</p>
                  <p className="text-sm font-semibold text-[#5d6d63]">
                    {v.start_date ? `Du ${v.start_date} au ${v.end_date ?? ''} · ` : ''}
                    Sauvegardé le {new Date(v.updated_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <button type="button" disabled={enCours === `voyage-${v.id}`}
                  className="min-h-[52px] rounded-full bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c] disabled:opacity-60"
                  onClick={() => void action(`voyage-${v.id}`, async () => {
                    const { snapshot } = await chargerVoyage(session, v.id);
                    if (!appliquerVoyage(snapshot)) throw new ErreurCompte('Voyage illisible sur ton compte.');
                    try { localStorage.setItem('nomadly-voyage-compte-id-v1', v.id); } catch { /* ignore */ }
                    naviguer('/preparer?etape=4');
                  })}>
                  Ouvrir
                </button>
                <button type="button" disabled={enCours === `suppr-${v.id}`}
                  className="min-h-[52px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] hover:bg-[#f6ddd2] disabled:opacity-60"
                  onClick={() => {
                    if (!window.confirm(`Supprimer définitivement « ${v.title} » de ton compte ?`)) return;
                    void action(`suppr-${v.id}`, async () => {
                      await supprimerVoyage(session, v.id);
                      setVoyages((liste) => liste.filter((x) => x.id !== v.id));
                      try {
                        if (localStorage.getItem('nomadly-voyage-compte-id-v1') === v.id)
                          localStorage.removeItem('nomadly-voyage-compte-id-v1');
                      } catch { /* ignore */ }
                      setInfo('Voyage supprimé de ton compte.');
                    });
                  }}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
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

      {info && <Message texte={info} />}
      {erreur && <Message texte={erreur} erreur />}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <form className="rounded-[2rem] border border-[#e2d5bd] bg-white p-7"
          onSubmit={(e) => { e.preventDefault(); void action('profil', async () => {
            const maj = await majProfil(session, {
              first_name: nom.trim() || null,
              last_name: nomFamille.trim() || null,
              city: ville.trim() || null,
              country: pays.trim() || null,
              avatar_url: avatarAdulte,
            });
            setProfil(maj ?? profil);
            setInfo('Profil enregistré. Il reste privé, visible par toi seul.');
          }); }}>
          <h2 className="font-display text-2xl font-bold">Ton profil privé</h2>
          <div className="mt-5"><ChoixAvatarAdulte value={avatarAdulte} onChange={setAvatarAdulte} /></div>
          <label className="mt-5 block font-bold">Prénom
            <input maxLength={60} autoComplete="given-name" className={champ} value={nom} onChange={(e) => setNom(e.target.value)} />
          </label>
          <label className="mt-5 block font-bold">Nom
            <input maxLength={60} autoComplete="family-name" className={champ} placeholder="Ton nom"
              value={nomFamille} onChange={(e) => setNomFamille(e.target.value)} />
          </label>
          <label className="mt-5 block font-bold">Ville
            <input maxLength={80} autoComplete="address-level2" className={champ} placeholder="Ta ville"
              value={ville} onChange={(e) => setVille(e.target.value)} />
          </label>
          <label className="mt-5 block font-bold">Pays
            <input maxLength={80} autoComplete="country-name" className={champ} placeholder="Ton pays"
              value={pays} onChange={(e) => setPays(e.target.value)} />
          </label>
          <button type="submit" disabled={enCours === 'profil'} className={`mt-6 ${bouton}`}>
            {enCours === 'profil' ? 'Un instant…' : 'Enregistrer mon profil'}
          </button>
        </form>

        <div className="rounded-[2rem] border border-[#e2d5bd] bg-white p-7">
          <h2 className="font-display text-2xl font-bold">Tes données, ton choix</h2>
          <form className="mt-5" onSubmit={(e) => { e.preventDefault(); void action('email', async () => {
            const souci = validerEmail(nouvelEmail);
            if (souci) throw new ErreurCompte(souci);
            await changerEmail(session, nouvelEmail.trim());
            setNouvelEmail('');
            setInfo("Demande envoyée. Confirme depuis la nouvelle adresse, et l'ancienne sera aussi informée.");
          }); }}>
            <label className="block font-bold">Changer d'adresse e-mail
              <input type="email" maxLength={120} autoComplete="email" className={champ} placeholder="nouvelle@exemple.fr"
                value={nouvelEmail} onChange={(e) => setNouvelEmail(e.target.value)} />
            </label>
            <button type="submit" disabled={enCours === 'email'} className={`mt-4 ${bouton}`}>
              {enCours === 'email' ? 'Un instant…' : "Demander le changement d'adresse"}
            </button>
          </form>

          <button type="button" disabled={enCours === 'export'}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-[#174f3a] px-6 py-4 font-bold text-[#174f3a] hover:bg-[#dce8dd] disabled:opacity-60"
            onClick={() => void action('export', async () => {
              const [acceptations, voyagesExport] = await Promise.all([lireAcceptations(session), exporterVoyages(session)]);
              const donnees = {
                exporte_le: new Date().toISOString(),
                compte: {
                  id: session.user.id,
                  email: session.user.email ?? null,
                  cree_le: session.user.created_at ?? null,
                },
                profil,
                conditions_acceptees: acceptations,
                voyages: voyagesExport,
                note: "Export du compte, du profil, des conditions acceptées et des voyages sauvegardés avec liste, budget, dépenses et voyageurs déclarés.",
              };
              const blob = new Blob([JSON.stringify(donnees, null, 2)], { type: 'application/json' });
              const lien = document.createElement('a');
              lien.href = URL.createObjectURL(blob);
              lien.download = 'nomadly-mes-donnees.json';
              lien.click();
              URL.revokeObjectURL(lien.href);
              setInfo('Export téléchargé : compte, profil, conditions acceptées et voyages sauvegardés.');
            })}>
            <Download className="h-5 w-5" /> Télécharger mes données
          </button>

          <div className="mt-8 rounded-2xl bg-[#f6ddd2] p-5">
            <h3 className="font-display text-xl font-bold text-[#7a2d18]">Supprimer ton compte</h3>
            <p className="mt-2 text-sm font-semibold text-[#7a2d18]">
              Définitif : compte, profil et voyages sauvegardés disparaissent. Redonne ton mot de passe pour confirmer
              que c'est bien toi.
            </p>
            <label className="mt-4 block font-bold text-[#7a2d18]">Ton mot de passe
              <input type="password" maxLength={80} autoComplete="current-password" className={champ}
                value={motDePasseSuppression} onChange={(e) => setMotDePasseSuppression(e.target.value)} />
            </label>
            <label className="mt-4 flex items-start gap-3 font-semibold text-[#7a2d18]">
              <input type="checkbox" checked={confirmeSuppression}
                onChange={(e) => setConfirmeSuppression(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#a84a2e]" />
              <span>Je comprends, je veux supprimer mon compte pour de bon.</span>
            </label>
            <button type="button" disabled={enCours === 'suppression' || !confirmeSuppression || !motDePasseSuppression}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#a84a2e] px-6 py-4 font-bold text-white hover:bg-[#7a2d18] disabled:opacity-50"
              onClick={() => void action('suppression', async () => {
                if (!session.user.email) throw new ErreurCompte('Adresse du compte introuvable.');
                await connecter(session.user.email, motDePasseSuppression);
                setMotDePasseSuppression('');
                await supprimerCompte(session);
                oublierSessionLocale();
                naviguer('/connexion', { replace: true });
              })}>
              <Trash2 className="h-5 w-5" /> Supprimer mon compte
            </button>
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-[2rem] border border-[#e2d5bd] bg-white p-7">
        <h2 className="font-display text-2xl font-bold">L'explorateur de ton enfant</h2>
        <p className="mt-2 text-[#5d6d63]">Âge, personnage et prénom suivent ton enfant dans son espace et ses missions. Ils sont aussi inclus quand tu sauvegardes un voyage sur ton compte.</p>
        <div className="mt-5"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>
        <label className="mt-5 block max-w-md font-bold">Prénom de son explorateur
          <input maxLength={30} value={prenomExplorateur} onChange={(e) => setPrenomExplorateur(e.target.value)}
            className={champ} placeholder="À choisir par ton enfant" />
          <span className="mt-1.5 block text-sm font-semibold text-[#5d6d63]">{ageEnfant} ans : {ageEnfant <= 7 ? 'petit explorateur, 4 à 7 ans' : 'explorateur adolescent, 8 à 16 ans'}. Le même personnage grandit avec lui.</span>
        </label>
        <Link to="/espace-enfant" className="mt-5 inline-block rounded-full bg-[#174f3a] px-7 py-3.5 font-bold text-[#f7f1e5] hover:bg-[#0f3d2c]">Ouvrir l'espace enfant</Link>
      </div>
      <LiensLegaux />
    </section>
  );
}
