import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, BookOpen, CalendarDays, Check, CloudSun, Download, MapPin, Navigation, Plus, Save, Sparkles, Trash2, Wifi, WifiOff } from 'lucide-react';
import { NomaAvatar, useExplorateurPartage } from './Brand';
import { useCompte } from '@/lib/auth';
import { genererListe } from '@/data/liste';
import { sauvegarderVoyage, listerVoyages } from '@/lib/voyages';
import { emailAdulteValide } from '@/data/partage';
import { ErreurCompte } from '@/lib/supabase';
import { fichierCalendrier, lienCarte, lienItineraire, libelleMeteoCode, meteoDestination, rappelsVoyage, type MeteoReelle } from '@/data/reel';

const champ = 'mt-1 min-h-[52px] w-full rounded-2xl border border-[#e2d5bd] bg-white px-4 text-base outline-none focus:border-[#174f3a]';
const idLocal = (prefixe: string) => `${prefixe}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function SauvegardeVoyageReel({ compact = false }: { compact?: boolean }) {
  const { session, obtenirSessionFraiche } = useCompte();
  const etat = useExplorateurPartage();
  const [message, setMessage] = useState('');
  const [enCours, setEnCours] = useState(false);
  const sauvegarder = async () => {
    const fraiche = await obtenirSessionFraiche().catch(() => null);
    if (!fraiche) { setMessage('Reconnecte-toi pour sauvegarder ce voyage sur ton compte.'); return; }
    setEnCours(true); setMessage('');
    try {
      const brut = etat.snapshotVoyage();
      // Même payload que Quiz : e-mail propriétaire rempli, saisie adult-1
      // conservée telle quelle, e-mail invalide signalé au lieu d'un
      // invite_email NULL silencieux côté serveur.
      const emailsAdultes = Array.from({ length: brut.assistant.adultes }, (_, i) =>
        brut.assistant.emailsAdultes[i] || (i === 0 ? fraiche.user.email ?? '' : ''));
      const emailInvalide = emailsAdultes.findIndex((email) => email.trim() && !emailAdulteValide(email));
      if (emailInvalide >= 0) {
        setMessage(`E-mail adulte ${emailInvalide + 1} invalide : corrige-le dans Avec qui ou laisse le champ vide avant de sauvegarder.`);
        return;
      }
      const snap = { ...brut, assistant: { ...brut.assistant, emailsAdultes } };
      const a = snap.assistant;
      const resultat = genererListe({
        universId: snap.universId, destination: a.destination, depart: a.depart || new Date().toISOString().slice(0, 10),
        retour: a.retour || a.depart || new Date().toISOString().slice(0, 10), adultes: a.adultes, enfants: a.enfants,
        agesEnfants: a.agesEnfants, bebes: a.bebes,
        animal: a.animalEspece ? { espece: a.animalEspece, nombre: a.animalNombre } : null,
        objetsEnfant: snap.objetsEnfant[snap.universId], prenomExplorateur: snap.prenom,
        attributions: a.attributions, profil: a.profil, conditions: a.conditions,
        prenomsAdultes: a.prenomsAdultes, prenomsEnfants: a.prenomsEnfants,
      });
      const lignes = [...resultat.lignes, ...Object.values(resultat.niveaux).flat()];
      const idActuel = localStorage.getItem('nomadly-voyage-compte-id-v1');
      const version = localStorage.getItem('nomadly-voyage-compte-version-v1');
      const resultatSauvegarde = await sauvegarderVoyage(fraiche, snap, lignes, (l) => l.enfant
        ? (snap.objetsFaits[snap.universId] ?? []).includes(l.objetMission ?? l.objet)
        : a.coches.includes(l.cle), idActuel, version);
      const id = resultatSauvegarde.id;
      const voyages = await listerVoyages(fraiche).catch(() => []);
      const nouvelleVersion = voyages.find((v) => v.id === id)?.updated_at;
      localStorage.setItem('nomadly-voyage-compte-id-v1', id);
      if (nouvelleVersion) localStorage.setItem('nomadly-voyage-compte-version-v1', nouvelleVersion);
      const detailInvitations = ` ${resultatSauvegarde.invitationDiagnostic}`;
      setMessage(`Voyage sauvegardé sur ton compte : liste, budget, étapes, carnet et rappels. Les membres acceptés le retrouvent après actualisation.${detailInvitations}`);
    } catch (e) {
      setMessage(e instanceof ErreurCompte ? e.message : 'Sauvegarde impossible. Ton voyage reste enregistré sur cet appareil.');
    } finally { setEnCours(false); }
  };
  return (
    <div className={`${compact ? '' : 'mt-6'} rounded-3xl bg-[#dce8dd] p-5`}>
      <p className="font-extrabold text-[#174f3a]">Enregistré sur cet appareil, disponible hors ligne après première ouverture.</p>
      {session ? (
        <button type="button" disabled={enCours} onClick={() => void sauvegarder()}
          className="mt-3 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white disabled:opacity-60">
          <Save className="h-5 w-5" /> {enCours ? 'Sauvegarde…' : 'Sauvegarder sur mon compte'}
        </button>
      ) : (
        <div className="mt-3 flex flex-wrap gap-3">
          <Link to="/inscription" className="rounded-full bg-[#174f3a] px-6 py-3.5 font-bold text-white">Créer mon compte gratuit</Link>
          <Link to="/connexion" className="rounded-full border-2 border-[#174f3a] px-6 py-3.5 font-bold text-[#174f3a]">Me connecter</Link>
        </div>
      )}
      {message && <p className="mt-3 font-semibold text-[#174f3a]" role="status">{message}</p>}
    </div>
  );
}

export function MeteoVoyage() {
  const { assistant } = useExplorateurPartage();
  const [meteo, setMeteo] = useState<MeteoReelle | null>(null);
  const [etat, setEtat] = useState('');
  useEffect(() => {
    let annule = false;
    if (!assistant.destination || !assistant.depart) { setMeteo(null); setEtat(''); return; }
    meteoDestination(assistant.destination, assistant.depart)
      .then((m) => { if (!annule) { setMeteo(m); setEtat(m ? '' : 'Prévision disponible quand le départ est dans les 16 prochains jours. La liste garde la météo habituelle de saison.'); } })
      .catch(() => { if (!annule) setEtat('Météo en direct indisponible hors ligne. La liste garde la météo habituelle de saison.'); });
    return () => { annule = true; };
  }, [assistant.destination, assistant.depart]);
  if (!assistant.destination || !assistant.depart) return null;
  return (
    <div className="mt-5 rounded-3xl border border-[#e2d5bd] bg-white p-5">
      <p className="flex items-center gap-2 font-extrabold text-[#174f3a]"><CloudSun className="h-6 w-6" /> Météo du départ</p>
      {meteo ? (
        <p className="mt-2 text-[#5d6d63]"><strong className="text-[#14231d]">{meteo.lieu}, {new Date(`${meteo.date}T12:00:00`).toLocaleDateString('fr-FR')}</strong> : {libelleMeteoCode(meteo.code)}, {meteo.min} à {meteo.max} °C, pluie {meteo.pluie} %, vent jusqu’à {meteo.vent} km/h. Source <a className="font-bold text-[#174f3a]" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>, CC BY 4.0.</p>
      ) : <p className="mt-2 text-[#5d6d63]">{etat}</p>}
    </div>
  );
}

const TYPES = ['Départ', 'Pause', 'Étape du soir', 'Arrivée', 'Activité'];
export function GpsReel({ compact = false }: { compact?: boolean }) {
  const { assistant, universParents, etapes, setEtapes } = useExplorateurPartage();
  const [nom, setNom] = useState('');
  const [type, setType] = useState(TYPES[2]);
  const [date, setDate] = useState(assistant.depart || '');
  const [note, setNote] = useState('');
  const [position, setPosition] = useState('');
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine);
    window.addEventListener('online', maj); window.addEventListener('offline', maj);
    return () => { window.removeEventListener('online', maj); window.removeEventListener('offline', maj); };
  }, []);
  const lieux = etapes.map((e) => e.nom);
  if (assistant.destination && !lieux.includes(assistant.destination)) lieux.push(assistant.destination);
  const itineraire = lienItineraire(lieux, universParents);
  const ajouter = () => {
    if (!nom.trim() || etapes.length >= 50) return;
    setEtapes([...etapes, { id: idLocal('etape'), nom: nom.trim().slice(0, 80), type, date, note: note.trim().slice(0, 240), faite: false }]);
    setNom(''); setNote('');
  };
  const localiser = () => {
    if (!navigator.geolocation) { setPosition('Position indisponible sur cet appareil.'); return; }
    setPosition('Demande de position en cours…');
    navigator.geolocation.getCurrentPosition(
      (p) => setPosition(`Position actuelle : ${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)} · précision environ ${Math.round(p.coords.accuracy)} m. Elle reste sur cet écran, jamais partagée ni enregistrée.`),
      () => setPosition('Position refusée ou indisponible. Ton itinéraire reste utilisable sans position.'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };
  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="flex flex-wrap gap-2 border-b border-[#e2d5bd] bg-[#f7f1e5] px-5 py-4">
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-extrabold text-[#174f3a]">Ton itinéraire</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold">
          {enLigne ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />} {enLigne ? 'En ligne' : 'Hors ligne, étapes sur cet appareil'}
        </span>
      </div>
      <div className={`grid gap-0 ${compact ? '' : 'lg:grid-cols-2'}`}>
        <div className="p-6">
          <h3 className="text-2xl font-extrabold">Construis ton itinéraire, étape par étape</h3>
          <p className="mt-2 text-[#5d6d63]">Destination actuelle : <strong>{assistant.destination || 'à choisir dans Préparer'}</strong>. Ajoute tes étapes, coche celles terminées, ouvre la carte ou l’itinéraire routier, vélo ou marche.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="font-bold">Nom de l’étape<input className={champ} value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} placeholder="Ville, camping, refuge…" /></label>
            <label className="font-bold">Type<select className={champ} value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="font-bold">Date<input type="date" className={champ} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="font-bold">Note<input className={champ} value={note} onChange={(e) => setNote(e.target.value)} maxLength={240} placeholder="Réservation, eau, couchage…" /></label>
          </div>
          <button type="button" onClick={ajouter} disabled={!nom.trim()} className="mt-4 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white disabled:opacity-40"><Plus className="h-5 w-5" /> Ajouter l’étape</button>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={localiser} className="flex min-h-[52px] items-center gap-2 rounded-full border-2 border-[#174f3a] px-5 font-bold text-[#174f3a]"><Navigation className="h-5 w-5" /> Ma position</button>
            {itineraire && <a href={itineraire} target="_blank" rel="noreferrer" className="flex min-h-[52px] items-center gap-2 rounded-full bg-[#a84a2e] px-5 font-bold text-white"><MapPin className="h-5 w-5" /> Ouvrir l’itinéraire</a>}
            {assistant.destination && <a href={lienCarte(assistant.destination)} target="_blank" rel="noreferrer" className="flex min-h-[52px] items-center rounded-full bg-[#efe0c8] px-5 font-bold">Carte de la destination</a>}
          </div>
          {position && <p className="mt-4 rounded-2xl bg-[#dce8dd] p-4 font-semibold text-[#174f3a]" role="status">{position}</p>}
          <MeteoVoyage />
          <SauvegardeVoyageReel />
        </div>
        <div className="bg-[#eef5ef] p-6">
          <p className="font-extrabold">Tes étapes {etapes.length > 0 && `· ${etapes.filter((e) => e.faite).length}/${etapes.length} terminées`}</p>
          {etapes.length === 0 ? <p className="mt-4 rounded-3xl border-2 border-dashed border-[#b9d8c2] bg-white/70 p-6 text-[#5d6d63]">Aucune étape enregistrée. Ajoute ton départ, une pause et ton étape du soir.</p> : (
            <ol className="mt-4 space-y-3">{etapes.map((e, i) => (
              <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold text-white ${e.faite ? 'bg-[#a84a2e]' : 'bg-[#174f3a]'}`}>{e.faite ? <Check className="h-5 w-5" /> : i + 1}</span>
                <span className="min-w-0 flex-1"><strong className={`block ${e.faite ? 'text-[#5d6d63] line-through' : ''}`}>{e.nom}</strong><span className="text-sm font-semibold text-[#5d6d63]">{e.type}{e.date ? ` · ${new Date(`${e.date}T12:00:00`).toLocaleDateString('fr-FR')}` : ''}{e.note ? ` · ${e.note}` : ''}</span></span>
                <a href={lienCarte(e.nom)} target="_blank" rel="noreferrer" className="font-bold text-[#174f3a]">Carte</a>
                <button type="button" onClick={() => setEtapes(etapes.map((x) => x.id === e.id ? { ...x, faite: !x.faite } : x))} className="min-h-[44px] rounded-full border-2 border-[#174f3a] px-3 text-sm font-bold text-[#174f3a]">{e.faite ? 'Rouvrir' : 'Terminée'}</button>
                <button type="button" aria-label={`Retirer ${e.nom}`} onClick={() => setEtapes(etapes.filter((x) => x.id !== e.id))} className="flex h-11 w-11 items-center justify-center rounded-full text-[#5d6d63]"><Trash2 className="h-5 w-5" /></button>
              </li>))}</ol>
          )}
          <p className="mt-4 text-sm font-semibold text-[#5d6d63]">Aucune position d’enfant n’est demandée, enregistrée ou partagée.</p>
        </div>
      </div>
    </div>
  );
}

const HUMEURS = ['Joie', 'Fierté', 'Surprise', 'Calme', 'Fou rire'];
const DEFIS = ['Dessine le plus beau paysage du jour', 'Trouve trois trésors de la nature', 'Invente le nom de la prochaine étape', 'Raconte le meilleur goûter du voyage'];
export function CarnetReel() {
  const { carnet, setCarnet, assistant } = useExplorateurPartage();
  const [titre, setTitre] = useState(''); const [texte, setTexte] = useState('');
  const [humeur, setHumeur] = useState(HUMEURS[0]); const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [defi, setDefi] = useState(0);
  const ajouter = () => {
    if (!titre.trim() || carnet.length >= 100) return;
    setCarnet([{ id: idLocal('carnet'), titre: titre.trim().slice(0, 90), texte: texte.trim().slice(0, 2000), humeur, date }, ...carnet]);
    setTitre(''); setTexte('');
  };
  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="grid gap-0 lg:grid-cols-2">
        <div className="p-6">
          <h3 className="flex items-center gap-2 text-2xl font-extrabold"><BookOpen className="h-7 w-7 text-[#174f3a]" /> Garde le souvenir, jour après jour</h3>
          <p className="mt-2 text-[#5d6d63]">Entrées texte du voyage{assistant.destination ? ` vers ${assistant.destination}` : ''}, enregistrées sur cet appareil et dans ton compte quand tu sauvegardes. Aucune photo n’est envoyée.</p>
          <label className="mt-5 block font-bold">Titre du souvenir<input className={champ} value={titre} onChange={(e) => setTitre(e.target.value)} maxLength={90} /></label>
          <label className="mt-4 block font-bold">Ce qu’on veut garder<textarea className={`${champ} min-h-[110px] py-3`} value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={2000} /></label>
          <label className="mt-4 block font-bold">Date<input type="date" className={champ} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="mt-4 flex flex-wrap gap-2">{HUMEURS.map((h) => <button key={h} type="button" aria-pressed={humeur === h} onClick={() => setHumeur(h)} className={`min-h-[48px] rounded-full border-2 px-4 font-bold ${humeur === h ? 'border-[#c75b39] bg-[#fbf6ea]' : 'border-[#e2d5bd] text-[#5d6d63]'}`}>{h}</button>)}</div>
          <button type="button" onClick={ajouter} disabled={!titre.trim()} className="mt-5 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white disabled:opacity-40"><Plus className="h-5 w-5" /> Ajouter au carnet</button>
          <div className="mt-6 flex items-start gap-4 rounded-3xl bg-[#fff3d6] p-5">
            <NomaAvatar className="h-20 w-24 shrink-0" />
            <div><p className="font-extrabold">Le défi de Noma, le petit crabe</p><p className="mt-1 text-[#5d6d63]">{DEFIS[defi]}</p>
              <button type="button" onClick={() => setDefi((defi + 1) % DEFIS.length)} className="mt-3 min-h-[48px] rounded-full bg-[#a84a2e] px-5 font-bold text-white">Un autre défi</button>
              <Link to="/espace-enfant" className="ml-2 inline-flex min-h-[48px] items-center rounded-full border-2 border-[#c75b39] px-5 font-extrabold text-[#a84a2e]">Espace enfant</Link>
            </div>
          </div>
          <SauvegardeVoyageReel />
        </div>
        <div className="bg-[#fbf6ea] p-6">
          <p className="font-extrabold">Ton carnet {carnet.length > 0 && `· ${carnet.length} souvenir${carnet.length > 1 ? 's' : ''}`}</p>
          {carnet.length === 0 ? <p className="mt-4 rounded-3xl border-2 border-dashed border-[#e2d5bd] bg-white/70 p-6 text-[#5d6d63]">Le carnet est vide. Ajoute ton premier souvenir.</p> : (
            <ul className="mt-4 space-y-3">{carnet.map((s) => (
              <li key={s.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3"><strong>{s.titre}</strong><span className="rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold">{s.humeur}</span></div>
                <p className="mt-1 text-sm font-semibold text-[#5d6d63]">{s.date ? new Date(`${s.date}T12:00:00`).toLocaleDateString('fr-FR') : ''}</p>
                {s.texte && <p className="mt-2 whitespace-pre-wrap text-[#5d6d63]">{s.texte}</p>}
                <button type="button" onClick={() => setCarnet(carnet.filter((x) => x.id !== s.id))} className="mt-3 flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-bold text-[#5d6d63]"><Trash2 className="h-4 w-4" /> Retirer</button>
              </li>))}</ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function RappelsReels({ compact = false }: { compact?: boolean }) {
  const { assistant, etapes, rappelsFaits, setRappelsFaits } = useExplorateurPartage();
  const rappels = useMemo(() => rappelsVoyage(assistant.destination, assistant.depart, assistant.retour, etapes), [assistant.destination, assistant.depart, assistant.retour, etapes]);
  const aujourdHui = new Date().toISOString().slice(0, 10);
  const telecharger = () => {
    const blob = new Blob([fichierCalendrier(rappels)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'rappels-nomadly.ics'; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="rounded-3xl border border-[#e2d5bd] bg-white p-6 shadow-sm">
      <h3 className="flex items-center gap-2 text-2xl font-extrabold"><BellRing className="h-7 w-7 text-[#c75b39]" /> Rappels de ton voyage</h3>
      <p className="mt-2 text-[#5d6d63]">Calculés depuis tes dates et tes étapes. Coche-les ici, ou ajoute-les à ton calendrier téléphone ou ordinateur.</p>
      {rappels.length === 0 ? <p className="mt-4 rounded-2xl bg-[#f7f1e5] p-4 font-semibold text-[#5d6d63]">Choisis tes dates dans Préparer pour créer les rappels J-21, J-3, veille, départ et retour.</p> : (
        <>
          <ul className="mt-5 space-y-3">{rappels.map((r) => {
            const fait = rappelsFaits.includes(r.id);
            return <li key={r.id} className={`flex gap-3 rounded-2xl border p-4 ${r.date <= aujourdHui && !fait ? 'border-[#c75b39] bg-[#fff3d6]' : 'border-[#e2d5bd] bg-[#fffdf8]'}`}>
              <input type="checkbox" checked={fait} aria-label={`Marquer fait : ${r.titre}`}
                onChange={() => setRappelsFaits(fait ? rappelsFaits.filter((x) => x !== r.id) : [...rappelsFaits, r.id])}
                className="mt-1 h-6 w-6 shrink-0 accent-[#174f3a]" />
              <span><strong className={fait ? 'text-[#5d6d63] line-through' : ''}>{new Date(`${r.date}T12:00:00`).toLocaleDateString('fr-FR')} · {r.titre}</strong><span className="block text-[#5d6d63]">{r.texte}</span></span>
            </li>;
          })}</ul>
          <button type="button" onClick={telecharger} className="mt-5 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white"><Download className="h-5 w-5" /> Ajouter à mon calendrier</button>
        </>
      )}
      {!compact && <SauvegardeVoyageReel />}
      <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#5d6d63]"><CalendarDays className="h-5 w-5" /> Aucun e-mail de rappel n’est promis : les rappels vivent ici et dans ton calendrier si tu les importes.</p>
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#5d6d63]"><Sparkles className="h-5 w-5" /> En famille, les étapes terminées donnent une étoile à l’enfant dans son espace.</p>
    </div>
  );
}
