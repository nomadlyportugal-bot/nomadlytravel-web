import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RefreshCw, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UNIVERS, type UniversId } from '@/data/content';
import { genererListe, dureeJours, filtrerMissionMeteo, saisonHabituelle, LESSIVE_JOURS, type LigneListe, type Niveau } from '@/data/liste';
import { useExplorateurPartage, type ProfilVoyage } from '@/components/Brand';
import BudgetPostes from '@/components/BudgetPostes';
import MissionNoma from '@/components/MissionNoma';
import PartageVoyage from '@/components/PartageVoyage';
import { MeteoVoyage, RappelsReels } from '@/components/VoyageReel';
import { useCompte } from '@/lib/auth';
import { chargerVoyage, listerVoyages, sauvegarderVoyage, type VoyageCompte } from '@/lib/voyages';
import { snapshotDepuisListeLocale, type VoyageSnapshot } from '@/data/voyage';
import { emailAdulteValide } from '@/data/partage';
import { ErreurCompte } from '@/lib/supabase';

type Ligne = LigneListe;

export default function Quiz({ universInitial = 'velo', restaurerSession = false }: { universInitial?: UniversId; restaurerSession?: boolean }) {
  // Règle produit : objets imposés réglés ici par les parents, objets
  // plaisir proposés par l'enfant en mission, validés ou refusés ici.
  const { objetsEnfant, setObjetsEnfant, objetsFaits, setObjetsFaits, universParents, setUniversParents, assistant, setAssistant, setEmailAdulte, prenom, propositions, deciderPropositionEnfant, setAgeEnfant, snapshotVoyage, appliquerVoyage, etapes, carnet, rappelsFaits, setEtapes, setCarnet, setRappelsFaits } = useExplorateurPartage();
  const { session } = useCompte();
  // Retour accueil : on restaure l'assistant de session. Page dédiée : on
  // restaure seulement si le mode de session est celui de la page, sinon on
  // démarre sur le mode de la page sans écraser la session avant interaction.
  const restaurerRef = useRef(restaurerSession || universParents === universInitial);
  const restaurer = restaurerRef.current;
  const paramsUrl = useMemo(() => new URLSearchParams(window.location.search), []);
  const [etape, setEtapeState] = useState(Math.min(5, Math.max(0, Number(paramsUrl.get('etape') ?? (restaurer ? assistant.etape : 0)) || 0)));
  const iso = (jours: number) => { const d = new Date(); d.setDate(d.getDate() + jours); return d.toISOString().slice(0, 10); };
  const [destination, setDestinationState] = useState(paramsUrl.get('destination') ?? assistant.destination);
  const [depart, setDepartState] = useState(paramsUrl.get('depart') ?? assistant.depart ?? '');
  const [retour, setRetourState] = useState(paramsUrl.get('retour') ?? assistant.retour ?? '');
  const [universId, setUniversIdState] = useState<UniversId>(restaurerSession ? universParents : universInitial);
  const [adultes, setAdultesState] = useState(assistant.adultes);
  const [enfants, setEnfantsState] = useState(assistant.enfants);
  const [niveauxOuverts, setNiveauxOuverts] = useState<Niveau[]>([]);
  const [nouvelObjetEnfant, setNouvelObjetEnfant] = useState('');
  const [enregistre, setEnregistre] = useState('');
  const [listeEnregistree, setListeEnregistree] = useState(() => {
    try { return localStorage.getItem('nomadly-liste-enregistree-v1'); } catch { return null; }
  });
  const [voyageCompteId, setVoyageCompteId] = useState<string | null>(() => {
    try { return localStorage.getItem('nomadly-voyage-compte-id-v1'); } catch { return null; }
  });
  const [voyageVersion, setVoyageVersion] = useState<string | null>(() => {
    try { return localStorage.getItem('nomadly-voyage-compte-version-v1'); } catch { return null; }
  });
  const [voyagesCompte, setVoyagesCompte] = useState<VoyageCompte[]>([]);
  const [sauvegardeEnCours, setSauvegardeEnCours] = useState(false);
  const [derniereSauvegarde, setDerniereSauvegarde] = useState('');
  const [partageRefresh, setPartageRefresh] = useState(0);

  // Chaque réglage parents est écrit dans la source unique de session :
  // retour accueil, espace enfant et retour restaurent le même état.
  const setEtape = (v: number) => { setEtapeState(v); setAssistant({ etape: v }); };
  const setDestination = (v: string) => { setDestinationState(v); setAssistant({ destination: v }); };
  const setDepart = (v: string) => { setDepartState(v); setAssistant({ depart: v, duree: dureeJours(v, retour || v) }); if (retour && retour < v) { setRetourState(v); setAssistant({ depart: v, retour: v }); } };
  const setRetour = (v: string) => { setRetourState(v); setAssistant({ retour: v, duree: dureeJours(depart || v, v) }); };
  const departEff = depart || iso(21);
  const retourEff = retour || iso(27);
  const duree = dureeJours(departEff, retourEff);
  const objetsMission = filtrerMissionMeteo(objetsEnfant[universId], saisonHabituelle(destination, departEff).saison);
  const setUniversId = (id: UniversId) => { setUniversIdState(id); setUniversParents(id); };
  const setAdultes = (v: number) => { setAdultesState(v); setAssistant({ adultes: v }); };
  const majEmailAdulte = (i: number, valeur: string) => setEmailAdulte(i, valeur, adultes);
  const agesEnfants = Array.from({ length: enfants }, (_, i) => assistant.agesEnfants[i] ?? (i === 0 ? 6 : 12));
  const setEnfants = (v: number) => {
    setEnfantsState(v);
    const ages = Array.from({ length: v }, (_, i) => assistant.agesEnfants[i] ?? (i === 0 ? 6 : 12));
    setAssistant({ enfants: v, agesEnfants: ages });
    if (ages[0]) setAgeEnfant(ages[0]);
  };
  const setAgeEnfantIndex = (i: number, age: number) => {
    const ages = agesEnfants.map((a, j) => (j === i ? age : a));
    setAssistant({ agesEnfants: ages });
    if (i === 0) setAgeEnfant(age);
  };
  useEffect(() => { setUniversParents(universId); }, []); // mode de la page = mode parents de session
  const profil = assistant.profil;
  const choisirProfil = (pr: ProfilVoyage) => {
    if (pr === 'seul') { setAdultesState(1); setEnfantsState(0); setAssistant({ profil: pr, adultes: 1, enfants: 0, bebes: 0, coches: [], attributions: {} }); }
    else if (pr === 'amis') { const n = Math.max(2, adultes); setAdultesState(n); setEnfantsState(0); setAssistant({ profil: pr, adultes: n, enfants: 0, bebes: 0, coches: [], attributions: {} }); }
    else { const n = enfants || 2; const ages = Array.from({ length: n }, (_, i) => assistant.agesEnfants[i] ?? (i === 0 ? 6 : 12)); setEnfantsState(n); setAssistant({ profil: pr, enfants: n, agesEnfants: ages }); if (ages[0]) setAgeEnfant(ages[0]); }
    setNiveauxOuverts([]);
    setEtape(1);
  };
  useEffect(() => {
    const pr = paramsUrl.get('profil');
    if (pr === 'seul' || pr === 'amis' || pr === 'famille') choisirProfil(pr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const recommencer = () => {
    setNiveauxOuverts([]); setEnregistre('');
    setAssistant({ coches: [], attributions: {} });
    setEtape(0);
  };
  const enregistrerListe = async () => {
    const emailInvalide = assistant.emailsAdultes.findIndex((email) => email.trim() && !emailAdulteValide(email));
    if (emailInvalide >= 0) {
      setEnregistre(`E-mail adulte ${emailInvalide + 1} invalide : corrige-le ou laisse le champ vide avant d’enregistrer.`);
      return;
    }
    const snapshot = {
      date: new Date().toISOString(), profil, universId, destination, depart: departEff, retour: retourEff,
      adultes, enfants, agesEnfants, bebes: assistant.bebes, prenomsAdultes: assistant.prenomsAdultes, emailsAdultes: [], prenomsEnfants: assistant.prenomsEnfants,
      animalEspece: assistant.animalEspece, animalNombre: assistant.animalNombre, conditions: assistant.conditions,
      coches: assistant.coches, attributions: assistant.attributions,
      budgetPostes: assistant.budgetPostes, niveauxOuverts, etapes, carnet, rappelsFaits,
    };
    try {
      localStorage.setItem('nomadly-liste-enregistree-v1', JSON.stringify(snapshot));
      setListeEnregistree(JSON.stringify(snapshot));
      setEnregistre(session ? 'Copie locale enregistrée, sauvegarde compte en cours…' : 'Liste enregistrée sur cet appareil pour la prochaine fois. Connecte-toi pour la sauvegarder aussi sur ton compte.');
    } catch { setEnregistre('Enregistrement impossible sur cet appareil.'); }
    if (session) await enregistrerSurCompte(snapshotActuel());
  };
  const restaurerListe = () => {
    try {
      const snap = JSON.parse(listeEnregistree ?? 'null');
      if (!snap) return;
      setDestinationState(snap.destination ?? ''); setDepartState(snap.depart ?? ''); setRetourState(snap.retour ?? '');
      if (snap.universId in UNIVERS) setUniversId(snap.universId);
      setAdultesState(snap.adultes ?? 1); setEnfantsState(snap.enfants ?? 0);
      setNiveauxOuverts(Array.isArray(snap.niveauxOuverts) ? snap.niveauxOuverts : []);
      setAssistant({
        profil: snap.profil ?? 'famille', destination: snap.destination ?? '', depart: snap.depart ?? '', retour: snap.retour ?? '',
        adultes: snap.adultes ?? 1, enfants: snap.enfants ?? 0, agesEnfants: snap.agesEnfants ?? [],
        bebes: snap.bebes ?? 0, animalEspece: snap.animalEspece ?? '', animalNombre: snap.animalNombre ?? 1, conditions: snap.conditions ?? assistant.conditions,
        coches: snap.coches ?? [], attributions: snap.attributions ?? {}, prenomsAdultes: snap.prenomsAdultes ?? [],
        // Liste locale sans e-mails : ne jamais vider la saisie courante.
        emailsAdultes: Array.from({ length: snap.adultes ?? adultes }, (_, i) =>
          (Array.isArray(snap.emailsAdultes) ? snap.emailsAdultes[i] : '') || assistant.emailsAdultes[i] || ''),
        prenomsEnfants: snap.prenomsEnfants ?? [], budgetPostes: snap.budgetPostes ?? assistant.budgetPostes,
      });
      if (Array.isArray(snap.etapes)) setEtapes(snap.etapes);
      if (Array.isArray(snap.carnet)) setCarnet(snap.carnet);
      if (Array.isArray(snap.rappelsFaits)) setRappelsFaits(snap.rappelsFaits);
      setEtape(5);
    } catch { setEnregistre('Liste enregistrée illisible.'); }
  };

  const snapshotActuel = (): VoyageSnapshot => {
    const snap = snapshotVoyage(niveauxOuverts);
    const emailsDom = Array.from(document.querySelectorAll<HTMLInputElement>('[data-adulte-email]'))
      .sort((a, b) => Number(a.dataset.adulteEmail) - Number(b.dataset.adulteEmail))
      .map((champ) => champ.value);
    const emailsAdultes = Array.from({ length: adultes }, (_, i) =>
      emailsDom[i] || assistant.emailsAdultes[i] || (i === 0 ? session?.user.email ?? '' : ''));
    return { ...snap, universId, assistant: { ...snap.assistant, etape, profil, destination, depart: departEff, retour: retourEff, adultes, enfants, agesEnfants, emailsAdultes } };
  };
  const lignesPourSnapshot = (snap: VoyageSnapshot) => {
    const a = snap.assistant;
    const r = genererListe({
      universId: snap.universId, destination: a.destination, depart: a.depart || departEff, retour: a.retour || retourEff,
      adultes: a.adultes, enfants: a.enfants, agesEnfants: a.agesEnfants, bebes: a.bebes,
      animal: a.animalEspece ? { espece: a.animalEspece, nombre: a.animalNombre } : null,
      objetsEnfant: snap.objetsEnfant[snap.universId], prenomExplorateur: snap.prenom,
      attributions: a.attributions, profil: a.profil, conditions: a.conditions, prenomsAdultes: a.prenomsAdultes, prenomsEnfants: a.prenomsEnfants,
    });
    const affichees = [...r.lignes, ...snap.niveauxOuverts.flatMap((n) => r.niveaux[n])];
    const cochee = (l: Ligne) => l.enfant
      ? (snap.objetsFaits[snap.universId] ?? []).includes(l.objetMission ?? l.objet)
      : a.coches.includes(l.cle);
    return { affichees, cochee };
  };
  const enregistrerSurCompte = async (snap = snapshotActuel(), nouvelId = false): Promise<boolean> => {
    if (!session) return false;
    setSauvegardeEnCours(true);
    try {
      const { affichees, cochee } = lignesPourSnapshot(snap);
      const resultatSauvegarde = await sauvegarderVoyage(
        session, snap, affichees, cochee,
        nouvelId ? null : voyageCompteId,
        nouvelId ? null : voyageVersion,
      );
      const id = resultatSauvegarde.id;
      setVoyageCompteId(id);
      const liste = await listerVoyages(session).catch(() => voyagesCompte);
      setVoyagesCompte(liste);
      const version = liste.find((v) => v.id === id)?.updated_at ?? null;
      setVoyageVersion(version);
      try {
        localStorage.setItem('nomadly-voyage-compte-id-v1', id);
        if (version) localStorage.setItem('nomadly-voyage-compte-version-v1', version);
      } catch { /* ignore */ }
      const heure = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setDerniereSauvegarde(heure);
      setPartageRefresh((n) => n + 1);
      const detailInvitations = ` ${resultatSauvegarde.invitationDiagnostic}`;
      setEnregistre(`Voyage sauvegardé à ${heure}. Les membres acceptés le retrouveront sur leur téléphone après actualisation.${detailInvitations}`);
      return true;
    } catch (e) {
      setEnregistre(e instanceof ErreurCompte ? e.message : 'Sauvegarde compte impossible pour le moment. Ta liste locale reste intacte.');
      return false;
    } finally { setSauvegardeEnCours(false); }
  };
  const appliquerSnapshot = (snap: VoyageSnapshot, id: string | null, version: string | null = null) => {
    appliquerVoyage(snap);
    setDestinationState(snap.assistant.destination); setDepartState(snap.assistant.depart); setRetourState(snap.assistant.retour);
    setUniversIdState(snap.universId); setAdultesState(snap.assistant.adultes); setEnfantsState(snap.assistant.enfants);
    setNiveauxOuverts(snap.niveauxOuverts); setVoyageCompteId(id); setVoyageVersion(version);
    try {
      if (id) localStorage.setItem('nomadly-voyage-compte-id-v1', id);
      if (version) localStorage.setItem('nomadly-voyage-compte-version-v1', version);
    } catch { /* ignore */ }
    setEtapeState(5);
  };
  const ouvrirVoyageCompte = async (id: string) => {
    if (!session) return;
    setSauvegardeEnCours(true);
    try {
      const { voyage, snapshot } = await chargerVoyage(session, id, assistant.emailsAdultes);
      appliquerSnapshot(snapshot, id, voyage.updated_at);
      setEnregistre('Voyage partagé actualisé depuis le serveur.');
    } catch (e) {
      setEnregistre(e instanceof ErreurCompte ? e.message : 'Voyage compte illisible pour le moment.');
    } finally { setSauvegardeEnCours(false); }
  };
  const migrerListeLocale = async () => {
    if (!session || !listeEnregistree) return;
    try {
      const snap = snapshotDepuisListeLocale(JSON.parse(listeEnregistree), snapshotActuel());
      if (!snap) { setEnregistre('Liste locale illisible, rien n’a été envoyé.'); return; }
      appliquerSnapshot(snap, null);
      await enregistrerSurCompte(snap, true);
    } catch { setEnregistre('Migration impossible, ta liste locale reste intacte.'); }
  };
  useEffect(() => {
    if (!session) { setVoyagesCompte([]); return; }
    let annule = false;
    listerVoyages(session).then((v) => { if (!annule) setVoyagesCompte(v); }).catch(() => { if (!annule) setVoyagesCompte([]); });
    return () => { annule = true; };
  }, [session]);

  const voyageurs = adultes + enfants + assistant.bebes;
  const { lignes, niveaux, libelleMeteo, totalCatalogue } = useMemo(() => genererListe({
    universId, destination, depart: departEff, retour: retourEff, adultes, enfants,
    agesEnfants, bebes: assistant.bebes,
    animal: assistant.animalEspece ? { espece: assistant.animalEspece, nombre: assistant.animalNombre } : null,
    objetsEnfant: objetsEnfant[universId], prenomExplorateur: prenom, attributions: assistant.attributions, profil: assistant.profil, conditions: assistant.conditions, prenomsAdultes: assistant.prenomsAdultes, prenomsEnfants: assistant.prenomsEnfants,
  }), [universId, destination, departEff, retourEff, adultes, enfants, agesEnfants, assistant.bebes, assistant.animalEspece, assistant.animalNombre, objetsEnfant, prenom, assistant.attributions, assistant.profil, assistant.conditions, assistant.prenomsAdultes, assistant.prenomsEnfants]);
  const lignesAffichees = [...lignes, ...niveauxOuverts.flatMap((n) => niveaux[n])];
  const responsables = voyageurs <= 1 ? ['Toi']
    : [...Array.from({ length: adultes }, (_, i) => assistant.prenomsAdultes[i]?.trim() || (profil === 'amis' ? `Voyageur ${i + 1}` : `Parent ${i + 1}`)),
       ...agesEnfants.flatMap((age, i) => profil === 'famille' && age >= 8 ? [assistant.prenomsEnfants[i]?.trim() || `Enfant ${i + 1}`] : [])];
  const composition = profil === 'seul' ? '1 voyageur'
    : profil === 'amis' ? `${adultes} voyageurs`
    : `${voyageurs} voyageurs : ${adultes} parent${adultes > 1 ? 's' : ''} / adulte${adultes > 1 ? 's' : ''} + ${enfants} enfant${enfants > 1 ? 's' : ''} de 4 à 16 ans + ${assistant.bebes} bébé${assistant.bebes > 1 ? 's' : ''} de 0 à 3 ans`;
  const animalTexte = assistant.animalEspece ? ` + ${assistant.animalNombre} ${assistant.animalEspece}${assistant.animalNombre > 1 ? 's' : ''}` : '';
  const voyageActuel = voyagesCompte.find((v) => v.id === voyageCompteId) ?? null;
  const peutValiderPropositions = !voyageActuel || voyageActuel.my_role === 'owner';

  // Source unique : une ligne enfant cochée ici marque l'objet trouvé dans
  // la mission enfant, et inversement. Les autres lignes vivent dans les
  // coches de session de l'assistant parents.
  const estCochee = (l: Ligne) => l.enfant
    ? (objetsFaits[universId] ?? []).includes(l.objetMission ?? l.objet)
    : assistant.coches.includes(l.cle);
  const basculer = (l: Ligne) => {
    if (l.enfant) {
      const faits = objetsFaits[universId] ?? [];
      const om = l.objetMission ?? l.objet; setObjetsFaits(universId, faits.includes(om) ? faits.filter((o) => o !== om) : [...faits, om]);
    } else {
      setAssistant({ coches: assistant.coches.includes(l.cle) ? assistant.coches.filter((c) => c !== l.cle) : [...assistant.coches, l.cle] });
    }
  };
  const prets = lignesAffichees.filter(estCochee).length;

  const choix = (actif: boolean) =>
    `min-h-[56px] rounded-2xl border-2 px-5 font-semibold transition ${actif ? 'border-[#174f3a] bg-[#dce8dd] text-[#174f3a]' : 'border-[#e2d5bd] bg-white text-[#14231d] hover:border-[#174f3a]'}`;

  return (
    <div className="rounded-3xl bg-white border border-[#e2d5bd] p-6 shadow-sm">
      <ol className="flex flex-wrap gap-2 text-sm font-bold" aria-label="Étapes du parcours, retour possible aux étapes précédentes">
        {(['Seul, amis ou famille ?', 'Avec qui ?', 'Comment voyagez-vous ?', 'Où va-t-on ?', 'Moment enfant', 'Qui prend quoi ?'] as const).map((t, i) => (
          <li key={t}>
            <button type="button" disabled={i >= etape} onClick={() => setEtape(i)} aria-current={etape === i ? 'step' : undefined}
              className={`min-h-[44px] rounded-full px-3 py-1 ${etape === i ? 'bg-[#174f3a] text-white' : i < etape ? 'bg-[#dce8dd] text-[#174f3a] underline underline-offset-2 hover:bg-[#c9dccb]' : 'bg-[#efe0c8] text-[#5d6d63]'}`}>
              {i + 1}. {t}
            </button>
          </li>
        ))}
      </ol>

      {etape === 0 && (
        <div className="mt-6 space-y-5">
          <p className="text-[#5d6d63]">La checklist complète de ton voyage, simple à répartir. D'abord, tu voyages comment ?</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {([
              ['seul', 'Seul', '1 voyageur, ta liste personnalisée, rien en double.'],
              ['amis', 'En groupe', 'Entre amis, qui prend quoi réparti entre voyageurs.'],
              ['famille', 'En famille', 'Parents, enfants et bébé, mission Noma pour les enfants.'],
            ] as [ProfilVoyage, string, string][]).map(([pr, label, desc]) => (
              <button key={pr} type="button" onClick={() => choisirProfil(pr)}
                className={`min-h-[120px] rounded-3xl border-2 p-5 text-left transition ${profil === pr ? 'border-[#174f3a] bg-[#dce8dd]' : 'border-[#e2d5bd] bg-white hover:border-[#174f3a]'}`}>
                <strong className="block text-lg text-[#14231d]">{label}</strong>
                <span className="mt-1 block text-sm text-[#5d6d63]">{desc}</span>
              </button>
            ))}
          </div>
          {voyagesCompte.length > 0 && (
            <div className="rounded-2xl bg-[#dce8dd] px-4 py-3">
              <p className="font-semibold text-[#14231d]">Tes voyages sauvegardés sur ton compte</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {voyagesCompte.slice(0, 6).map((v) => (
                  <Button key={v.id} type="button" variant="outline" disabled={sauvegardeEnCours}
                    onClick={() => void ouvrirVoyageCompte(v.id)} className="min-h-[52px] rounded-2xl bg-white">
                    {v.title}{v.start_date ? ` · ${v.start_date}` : ''}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {listeEnregistree && (
            <div className="rounded-2xl bg-[#efe0c8] px-4 py-3">
              <p className="font-semibold text-[#14231d]">Tu as une liste enregistrée sur cet appareil.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={restaurerListe} className="min-h-[52px] rounded-2xl bg-white">Reprendre ma liste enregistrée</Button>
                {session && <Button type="button" disabled={sauvegardeEnCours} onClick={() => void migrerListeLocale()} className="min-h-[52px] rounded-2xl bg-[#174f3a] font-bold text-white hover:bg-[#0f3d2c]">La sauvegarder sur mon compte</Button>}
              </div>
            </div>
          )}
          {enregistre && etape === 0 && <p className="text-sm font-semibold text-[#174f3a]" role="status">{enregistre}</p>}
        </div>
      )}

      {etape === 3 && (
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="destination" className="font-semibold text-[#14231d]">Destination (optionnel)</label>
            <Input id="destination" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Où partez-vous ?" maxLength={80} className="mt-2 min-h-[56px] rounded-2xl text-base" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="depart" className="font-semibold text-[#14231d]">Date de départ (optionnel)</label>
              <Input id="depart" type="date" value={depart} onChange={(e) => setDepart(e.target.value)} className="mt-2 min-h-[56px] rounded-2xl text-base" />
            </div>
            <div>
              <label htmlFor="retour" className="font-semibold text-[#14231d]">Date de retour (optionnel)</label>
              <Input id="retour" type="date" value={retour} min={depart || undefined} onChange={(e) => setRetour(e.target.value)} className="mt-2 min-h-[56px] rounded-2xl text-base" />
            </div>
          </div>
          <p className="text-sm font-semibold text-[#5d6d63]">{depart && retour ? `Durée calculée : ${duree} jours.` : 'Dates laissées vides : estimation de 7 jours pour les quantités, à confirmer avant départ, rien n’est prérempli à ta place.'} La liste tient compte de la météo habituelle de la destination à cette période, et les quantités de vêtements partent sur une lessive tous les {LESSIVE_JOURS} jours.</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEtape(2)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(profil === 'famille' && enfants > 0 ? 4 : 5)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">{profil === 'famille' && enfants > 0 ? 'Moment enfant avec Noma' : 'Créer notre liste'}</Button>
          </div>
        </div>
      )}

      {etape === 2 && (
        <div className="mt-6 space-y-5">
          <p className="text-[#5d6d63]">À vélo, en van ou camping-car, en rando : on ne prépare pas un vélo comme un van. La composition déclarée à l’étape précédente sert déjà aux quantités.</p>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(UNIVERS) as UniversId[]).map((id) => (
              <button key={id} type="button" className={choix(universId === id)} onClick={() => setUniversId(id)}>{id === 'velo' ? 'À vélo' : id === 'van' ? 'En van / camping-car' : 'En rando'}</button>
            ))}
          </div>
          <div>
            <p className="font-semibold text-[#14231d]">Conditions du voyage</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {([['bivouac', 'Nuits en bivouac'], ['location', 'Véhicule ou vélo de location'], ['etranger', 'Voyage à l’étranger']] as const).map(([cle, label]) => (
                <button key={cle} type="button" aria-pressed={assistant.conditions[cle]}
                  className={choix(assistant.conditions[cle])}
                  onClick={() => setAssistant({ conditions: { ...assistant.conditions, [cle]: !assistant.conditions[cle] } })}>
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-[#5d6d63]">Seules les lignes de ces conditions entrent dans le catalogue de ta liste.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEtape(1)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(profil === 'famille' && enfants > 0 ? 4 : 5)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Voir ma liste</Button>
            <Button variant="outline" onClick={() => setEtape(3)} className="min-h-[52px] rounded-2xl">Ajouter destination et dates</Button>
          </div>
        </div>
      )}

      {etape === 1 && (
        <div className="mt-6 space-y-5">
          {profil === 'seul' && <p className="rounded-2xl bg-[#dce8dd] px-4 py-3 font-semibold text-[#174f3a]">Tu voyages seul : ta liste est pour toi, sans répartition ni mission enfant.</p>}
          {profil === 'amis' && <p className="rounded-2xl bg-[#dce8dd] px-4 py-3 font-semibold text-[#174f3a]">Entre amis : la liste se répartit entre voyageurs, sans mission enfant.</p>}
          {((profil === 'seul' ? [] : profil === 'amis'
            ? [['Voyageurs', adultes, setAdultes, 2]] as const
            : [['Parents / adultes', adultes, setAdultes, 1], ['Enfants de 4 à 16 ans', enfants, setEnfants, 0], ['Bébés de 0 à 3 ans', assistant.bebes, (v: number) => setAssistant({ bebes: v }), 0]] as const)).map(([label, val, setter, min]) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <span className="font-semibold text-[#14231d]">{label}</span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label={`Moins : ${label}`} className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setter(Math.max(min, val - 1))}>−</button>
                <span className="w-8 text-center text-xl font-bold">{val}</span>
                <button type="button" aria-label={`Plus : ${label}`} className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setter(Math.min(10, val + 1))}>+</button>
              </span>
            </div>
          ))}
          {profil !== 'seul' && (
            <div className="rounded-2xl bg-[#f7f1e5] p-4">
              <p className="font-extrabold text-[#14231d]">Qui prend quoi ? Indique les prénoms</p>
              <p className="mt-1 text-sm text-[#5d6d63]">Prénom et e-mail pour chaque adulte : ils serviront à répartir Qui prend quoi. Après sauvegarde par le propriétaire, chaque adulte déclaré reçoit automatiquement son invitation e-mail, sans doublon si l’adresse ne change pas. E-mails adultes visibles par le propriétaire seulement, jamais par les autres membres. Aucun e-mail demandé pour les enfants.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: adultes }, (_, i) => (
                  <div key={`adulte-${i}`} className="space-y-2">
                    <label className="block font-semibold text-[#14231d]">
                      {profil === 'amis' ? `Voyageur ${i + 1}` : `Parent ${i + 1}`} · prénom
                      <Input value={assistant.prenomsAdultes[i] ?? ''} maxLength={30} placeholder="Prénom" autoComplete="given-name"
                        onChange={(e) => setAssistant({ prenomsAdultes: Array.from({ length: adultes }, (_, j) => j === i ? e.target.value : assistant.prenomsAdultes[j] ?? '') })}
                        className="mt-1 min-h-[52px] rounded-2xl bg-white text-base" />
                    </label>
                    <label className="block font-semibold text-[#14231d]">
                      {profil === 'amis' ? `Voyageur ${i + 1}` : `Parent ${i + 1}`} · e-mail d’invitation
                      <Input type="email" data-adulte-email={i} value={assistant.emailsAdultes[i] || (i === 0 ? session?.user.email ?? '' : '')} maxLength={120}
                        placeholder={i === 0 && session ? 'E-mail de ton compte' : 'prenom@exemple.fr'} autoComplete="email"
                        onChange={(e) => majEmailAdulte(i, e.currentTarget.value)}
                        onInput={(e) => majEmailAdulte(i, e.currentTarget.value)}
                        onBlur={(e) => majEmailAdulte(i, e.currentTarget.value)}
                        className="mt-1 min-h-[52px] rounded-2xl bg-white text-base" />
                    </label>
                  </div>
                ))}
                {profil === 'famille' && Array.from({ length: enfants }, (_, i) => (
                  <label key={`enfant-${i}`} className="font-semibold text-[#14231d]">
                    Enfant {i + 1}
                    <Input value={assistant.prenomsEnfants[i] ?? ''} maxLength={30} placeholder="Prénom"
                      onChange={(e) => setAssistant({ prenomsEnfants: Array.from({ length: enfants }, (_, j) => j === i ? e.target.value : assistant.prenomsEnfants[j] ?? '') })}
                      className="mt-1 min-h-[52px] rounded-2xl bg-white text-base" />
                  </label>
                ))}
              </div>
            </div>
          )}
          {agesEnfants.map((age, i) => (
            <div key={i} className="flex flex-wrap items-center justify-between gap-3">
              <label htmlFor={`age-enfant-${i}`} className="font-semibold text-[#14231d]">
                Âge de l'enfant {i + 1} <span className="text-sm text-[#5d6d63]">({age <= 7 ? 'petit explorateur, 4 à 7 ans' : 'adolescent, 8 à 16 ans'})</span>
              </label>
              <select id={`age-enfant-${i}`} value={age} onChange={(e) => setAgeEnfantIndex(i, Number(e.target.value))}
                className="min-h-[52px] rounded-2xl border-2 border-[#e2d5bd] bg-white px-4 font-bold text-[#14231d]">
                {Array.from({ length: 13 }, (_, j) => j + 4).map((a) => <option key={a} value={a}>{a} ans</option>)}
              </select>
            </div>
          ))}
          <div>
            <p className="font-semibold text-[#14231d]">Un animal voyage avec vous ?</p>
            <div className="mt-2 flex flex-wrap gap-3" role="radiogroup" aria-label="Animal de compagnie">
              {([['', 'Non'], ['chien', 'Oui, un chien'], ['chat', 'Oui, un chat']] as const).map(([val, label]) => (
                <button key={label} type="button" role="radio" aria-checked={assistant.animalEspece === val}
                  className={choix(assistant.animalEspece === val)}
                  onClick={() => setAssistant({ animalEspece: val })}>{label}</button>
              ))}
            </div>
            {assistant.animalEspece && (
              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="font-semibold text-[#14231d]">Nombre d'animaux</span>
                <span className="flex items-center gap-3">
                  <button type="button" aria-label="Moins d'animaux" className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setAssistant({ animalNombre: Math.max(1, assistant.animalNombre - 1) })}>−</button>
                  <span className="w-8 text-center text-xl font-bold">{assistant.animalNombre}</span>
                  <button type="button" aria-label="Plus d'animaux" className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setAssistant({ animalNombre: Math.min(6, assistant.animalNombre + 1) })}>+</button>
                </span>
              </div>
            )}
            <p className="mt-2 text-sm text-[#5d6d63]">Sans animal déclaré, aucune ligne animal. Chien et chat n'ont pas la même liste.</p>
          </div>
          <div className="rounded-2xl bg-[#dce8dd] px-4 py-3" aria-live="polite">
            <p className="font-extrabold text-[#174f3a]">Total : {composition}{animalTexte}.</p>
            <p className="mt-1 text-sm font-semibold text-[#14231d]">Calculs : quantités par parent / adulte, par enfant selon son âge, par bébé et par animal ; objets communs comptés une fois puis répartis. Budget conseillé : adultes en plein, enfants avec coefficients, bébé de moins de 3 ans non compté dans l’estimation.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEtape(0)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(2)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Continuer</Button>
          </div>
        </div>
      )}

      {etape === 4 && (
        <div className="mt-6 space-y-5">
          <div>
            <h3 className="text-xl font-bold text-[#14231d]">Moment enfant, avec Noma</h3>
            <p className="mt-1 text-[#5d6d63]">Même voyage, même liste : ton enfant choisit son explorateur selon son âge, lui donne un prénom, coche sa mission et propose des objets. Les parents valident ou refusent à l’étape suivante, et les coches se synchronisent dans les deux sens.</p>
            <p className="mt-2 rounded-2xl bg-[#efe0c8] px-4 py-3 text-sm font-semibold text-[#14231d]">De 4 à 12 ans : mission via le compte du parent, sans compte autonome. Adolescent de 13 à 16 ans : compte supervisé seulement avec consentement parental explicite enregistré, prénom et âge seulement, aucun e-mail enfant collecté. Aucun profil public, aucune messagerie, aucune photo, aucune position enfant.</p>
          </div>
          {enfants > 0 ? <MissionNoma univers={UNIVERS[universId]} /> : <p className="rounded-2xl bg-[#dce8dd] px-4 py-3 font-semibold text-[#174f3a]">Aucun enfant de 4 à 16 ans déclaré : pas de mission Noma pour ce voyage.</p>}
          <p className="text-sm font-semibold text-[#174f3a]" aria-live="polite">{propositions.filter((pr) => pr.univers === universId && pr.statut === 'attente').length} proposition(s) enfant en attente de validation des parents.</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setEtape(3)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(5)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Voir la liste et valider côté parents</Button>
          </div>
        </div>
      )}

      {etape === 5 && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-[#14231d]">Qui prend quoi ?</h3>
          <nav className="mt-3 flex flex-wrap gap-2" aria-label="Modifier le voyage">
            <span className="py-2 text-sm font-extrabold text-[#5d6d63]">Modifier :</span>
            {([['Profil', 0], ['Avec qui', 1], ['Mode de voyage', 2], ['Destination et dates', 3], ...(profil === 'famille' && enfants > 0 ? [['Moment enfant', 4] as [string, number]] : [])] as [string, number][]).map(([label, cible]) => (
              <button key={label} type="button" onClick={() => setEtape(cible)} className="min-h-[44px] rounded-full border-2 border-[#174f3a] bg-white px-4 text-sm font-bold text-[#174f3a] hover:bg-[#dce8dd]">{label}</button>
            ))}
          </nav>
          <p className="mt-1 text-[#5d6d63]">
            {UNIVERS[universId].label}{destination ? ` vers ${destination}` : ''}, {depart && retour ? `du ${depart} au ${retour}, ${duree} jours` : 'dates à confirmer, estimation 7 jours'}, {composition}{animalTexte}. {prets} sur {lignesAffichees.length} éléments prêts. Liste courte d'abord : {lignes.length} essentiels de votre profil, sur {totalCatalogue} éléments du catalogue qui vous concernent.
          </p>
          <p className="mt-2 rounded-2xl bg-[#efe0c8] px-4 py-3 text-sm font-semibold text-[#14231d]">Météo habituelle de saison : {libelleMeteo}</p>
          <div className="mt-3"><MeteoVoyage /></div>
          <div className="mt-4 rounded-3xl bg-[#dce8dd] p-4" aria-live="polite">
            <h4 className="font-extrabold text-[#174f3a]">Qui porte quoi, en résumé</h4>
            <p className="mt-1 text-sm font-semibold text-[#14231d]">Chaque objet ci-dessous affiche qui le prend. Les objets communs se réattribuent en un tap dans la liste ; les objets personnels sont comptés pour chaque voyageur concerné.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {[...new Set(lignesAffichees.map((l) => l.qui))].map((qui) => {
                const lignesQui = lignesAffichees.filter((l) => l.qui === qui);
                const communs = lignesQui.filter((l) => l.commun).length;
                const personnels = lignesQui.length - communs;
                const pretesQui = lignesQui.filter(estCochee).length;
                return (
                  <li key={qui} className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#14231d]">
                    {qui} : {lignesQui.length} ligne{lignesQui.length > 1 ? 's' : ''} ({communs} commun{communs > 1 ? 's' : ''}, {personnels} personnel{personnels > 1 ? 's' : ''}) · {pretesQui} prête{pretesQui > 1 ? 's' : ''}
                  </li>
                );
              })}
            </ul>
          </div>
          {(['essentiel', 'indispensable', 'recommande', 'conditions', 'confort'] as Niveau[])
            .filter((n) => n === 'essentiel' || niveauxOuverts.includes(n))
            .map((niveau) => {
              const lignesNiveau = niveaux[niveau];
              const categories = [...new Set(lignesNiveau.map((l) => l.categorie))];
              const titre = niveau === 'essentiel' ? 'Essentiels de votre voyage'
                : niveau === 'indispensable' ? 'Indispensables complémentaires'
                : niveau === 'recommande' ? 'Recommandés'
                : niveau === 'conditions' ? 'Selon conditions' : 'Confort, au choix';
              return (
                <div key={niveau} className="mt-5">
                  <h4 className="font-extrabold text-[#14231d]">{titre} <span className="text-sm font-semibold text-[#5d6d63]">({lignesNiveau.length})</span></h4>
                  {categories.map((cat) => {
                    const lignesCat = lignesNiveau.filter((l) => l.categorie === cat);
                    const pretesCat = lignesCat.filter(estCochee).length;
                    return (
                      <details key={cat} className="mt-2 rounded-2xl border border-[#e2d5bd] bg-[#fffdf8] px-4">
                        <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 font-bold text-[#14231d]">
                          <span>{cat}</span>
                          <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-extrabold text-[#174f3a]">{pretesCat} sur {lignesCat.length} prêts</span>
                        </summary>
                        <ul className="divide-y divide-[#e2d5bd]">
                          {lignesCat.map((l) => (
                            <li key={l.cle}>
                              <label className="flex min-h-[52px] cursor-pointer items-center gap-3 py-2">
                                <input type="checkbox" checked={estCochee(l)} onChange={() => basculer(l)} className="h-6 w-6 accent-[#174f3a]" />
                                <span className={`flex-1 ${estCochee(l) ? 'line-through text-[#5d6d63]' : 'text-[#14231d]'}`}>
                                  {l.objet}{l.quantite > 1 ? ` × ${l.quantite}` : ''}
                                  {l.detail ? <span className="block text-sm text-[#5d6d63]">{l.detail}</span> : null}
                                  {l.precision ? <span className="block text-sm text-[#5d6d63]">{l.precision}</span> : null}
                                </span>
                                {l.commun ? (
                                  <select aria-label={`Qui prend ${l.objet} ?`} value={l.qui}
                                    onChange={(e) => setAssistant({ attributions: { ...assistant.attributions, [l.cle]: e.target.value } })}
                                    onClick={(e) => e.preventDefault()}
                                    className="rounded-full bg-[#efe0c8] px-3 py-2 text-sm font-semibold text-[#14231d]">
                                    {responsables.map((r) => <option key={r} value={r}>{r}</option>)}
                                  </select>
                                ) : (
                                  <span className="rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-semibold text-[#14231d]">{l.qui}</span>
                                )}
                              </label>
                            </li>
                          ))}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              );
            })}
          <div className="mt-5 flex flex-wrap gap-3">
            {([['indispensable', 'Ajouter les indispensables complémentaires'], ['recommande', 'Ajouter les recommandés'], ['conditions', 'Voir selon conditions'], ['confort', 'Catalogue confort']] as [Niveau, string][])
              .filter(([n]) => !niveauxOuverts.includes(n) && niveaux[n].length > 0)
              .map(([n, label]) => (
                <button key={n} type="button" onClick={() => setNiveauxOuverts([...niveauxOuverts, n])}
                  className="min-h-[52px] rounded-full border-2 border-[#174f3a] bg-white px-5 font-bold text-[#174f3a] hover:bg-[#dce8dd]">
                  {label} ({niveaux[n].length})
                </button>
              ))}
          </div>

          {enfants > 0 && (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-5">
              <h4 className="font-bold text-[#14231d]">Choisissez les missions de vos enfants</h4>
              <p className="mt-1 text-sm text-[#5d6d63]">Les objets imposés, c'est vous qui les décidez. Votre enfant peut aussi proposer des objets plaisir en mission avec Noma : à vous de valider, et l'objet entre dans la liste et sa mission. Sa progression : {(objetsFaits[universId] ?? []).filter((o) => objetsMission.includes(o)).length} sur {objetsMission.length} objets trouvés. Cocher ici marque l'objet trouvé dans sa mission, et inversement.</p>
              {propositions.filter((pr) => pr.univers === universId && pr.statut === 'attente').length > 0 && (
                <div className="mt-3 rounded-2xl bg-white p-4">
                  <p className="font-extrabold text-[#14231d]">Propositions de votre enfant, à valider par le propriétaire du voyage</p>
                  {!peutValiderPropositions && <p className="mt-1 text-sm font-semibold text-[#5d6d63]">Tu peux proposer et cocher, mais seul le propriétaire parent peut valider ou refuser.</p>}
                  <ul className="mt-2 space-y-2">
                    {propositions.filter((pr) => pr.univers === universId && pr.statut === 'attente').map((pr) => (
                      <li key={pr.id} className="flex flex-wrap items-center gap-2">
                        <span className="flex-1 font-semibold text-[#14231d]">{pr.objet}</span>
                        <button type="button" disabled={!peutValiderPropositions} onClick={() => deciderPropositionEnfant(pr.id, true)}
                          className="min-h-[48px] rounded-full bg-[#174f3a] px-5 font-bold text-white hover:bg-[#0f3d2c] disabled:opacity-40">Valider</button>
                        <button type="button" disabled={!peutValiderPropositions} onClick={() => deciderPropositionEnfant(pr.id, false)}
                          className="min-h-[48px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] hover:bg-[#fff3d6] disabled:opacity-40">Refuser</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <ul className="mt-3 flex flex-wrap gap-2">
                {objetsMission.map((objet) => (
                  <li key={objet} className="flex items-center gap-1 rounded-full bg-white py-1 pl-3 pr-1 text-sm font-semibold text-[#14231d]">
                    {objet}{(objetsFaits[universId] ?? []).includes(objet) ? ' ✓ trouvé' : ''}
                    <button type="button" aria-label={`Retirer ${objet} de la mission de l'enfant`} disabled={objetsMission.length <= 1}
                      onClick={() => setObjetsEnfant(universId, objetsEnfant[universId].filter((o) => o !== objet))}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#a84a2e] hover:bg-[#f7f1e5] disabled:opacity-30">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <Input value={nouvelObjetEnfant} onChange={(e) => setNouvelObjetEnfant(e.target.value)} maxLength={40}
                  placeholder="Ajouter un objet pour l'enfant" aria-label="Ajouter un objet pour l'enfant" className="min-h-[48px] rounded-2xl bg-white text-base" />
                <Button type="button" disabled={!nouvelObjetEnfant.trim() || objetsMission.length >= 12}
                  onClick={() => { const v = nouvelObjetEnfant.trim(); if (v && !objetsEnfant[universId].includes(v)) setObjetsEnfant(universId, [...objetsEnfant[universId], v]); setNouvelObjetEnfant(''); }}
                  className="min-h-[48px] shrink-0 rounded-2xl bg-[#a84a2e] font-bold text-white hover:bg-[#8a3a1f]">
                  <Plus className="mr-1 h-4 w-4" /> Ajouter
                </Button>
              </div>
              <p className="mt-3 text-xs font-semibold text-[#5d6d63]">{session ? 'Connecté : enregistrer synchronise liste, attributions, coches, budget et propositions avec les membres acceptés du voyage.' : 'Sans compte : liste enregistrée sur cet appareil.'}</p>
            </div>
          )}
          <BudgetPostes voyageurs={voyageurs} mode={universId} adultes={adultes} enfants={enfants} bebes={assistant.bebes} duree={duree} />
          <div className="mt-5">
            {session && voyageActuel ? (
              <>
                <PartageVoyage session={session} voyage={voyageActuel} refreshKey={partageRefresh}
                  onBeforeSend={async () => enregistrerSurCompte(snapshotActuel())}
                  onChanged={() => { void listerVoyages(session).then(setVoyagesCompte).catch(() => undefined); }}
                  onLeft={() => {
                    setVoyageCompteId(null); setVoyageVersion(null);
                    setVoyagesCompte((liste) => liste.filter((v) => v.id !== voyageActuel.id));
                    setEnregistre('Tu as quitté le voyage partagé. Ta copie reste sur cet appareil.');
                  }} />
                <Button type="button" variant="outline" disabled={sauvegardeEnCours}
                  onClick={() => void ouvrirVoyageCompte(voyageActuel.id)}
                  className="mt-3 min-h-[52px] rounded-2xl">
                  <RefreshCw className="mr-2 h-4 w-4" /> Actualiser le voyage partagé
                </Button>
              </>
            ) : (
              <p className="rounded-2xl bg-[#efe0c8] px-4 py-3 font-semibold text-[#14231d]">
                {session
                  ? 'Sauvegarde d’abord ce voyage sur ton compte, puis invite chaque personne : elle rejoindra avec son compte et son prénom, chacun sur son téléphone.'
                  : 'Connecte-toi et sauvegarde le voyage pour inviter les autres voyageurs, chacun sur son téléphone.'}
                {' '}Tu as reçu un code ? <a className="font-extrabold text-[#a84a2e]" href="/rejoindre">Rejoindre un voyage</a>.
              </p>
            )}
          </div>
          <div className="mt-5"><RappelsReels compact /></div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button type="button" disabled={sauvegardeEnCours} onClick={() => void enregistrerListe()} className="min-h-[52px] rounded-2xl bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c] disabled:opacity-60">{sauvegardeEnCours ? 'Sauvegarde en cours…' : session ? (voyageCompteId ? 'Mettre à jour mon voyage sur mon compte' : 'Sauvegarder ce voyage sur mon compte') : 'Enregistrer cette liste sur cet appareil'}</Button>
            <Button variant="outline" onClick={recommencer} className="min-h-[52px] rounded-2xl">Recommencer</Button>
          </div>
          {enregistre && <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-[#174f3a]"><Check className="h-4 w-4" /> {enregistre}</p>}
        </div>
      )}
    </div>
  );
}
