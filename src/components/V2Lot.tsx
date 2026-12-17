import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, MapPin, Plus, Sparkles, Star, Trash2, WifiOff } from 'lucide-react';
import { NomaAvatar } from './Brand';

type Etape = { id: number; nom: string; type: string; faite: boolean };
const TYPES = ['Départ', 'Pause famille', 'Étape du soir', 'Arrivée', 'Activité famille'];

export function ItineraireDemo() {
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const [nom, setNom] = useState('');
  const [type, setType] = useState(TYPES[0]);
  const [horsLigne, setHorsLigne] = useState(false);
  const faites = etapes.filter((e) => e.faite).length;
  const ajouter = () => {
    const n = nom.trim().slice(0, 60);
    if (!n || etapes.length >= 12) return;
    setEtapes([...etapes, { id: Date.now(), nom: n, type, faite: false }]);
    setNom('');
  };
  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e2d5bd] bg-[#f7f1e5] px-5 py-4">
        <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d]">V2 · Lot 1</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-bold text-[#174f3a]">Démonstration fonctionnelle</span>
        <span className="rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold text-[#14231d]">Aucune position réelle demandée</span>
      </div>
      <div className="grid gap-0 lg:grid-cols-2">
        <div className="p-6">
          <h3 className="text-2xl font-extrabold text-[#14231d]">Construis ton itinéraire, étape par étape</h3>
          <p className="mt-2 text-[#5d6d63]">Ajoute tes propres étapes. Rien n'est enregistré ni envoyé : tout reste dans cette page, comme le reste du prototype.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="block">
              <span className="font-bold text-[#14231d]">Nom de l'étape</span>
              <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} placeholder="Ex. le camping du soir"
                onKeyDown={(e) => e.key === 'Enter' && ajouter()}
                className="mt-1 min-h-[52px] w-full rounded-2xl border border-[#e2d5bd] px-4 text-base outline-none focus:border-[#174f3a]" />
            </label>
            <label className="block">
              <span className="font-bold text-[#14231d]">Type</span>
              <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1 min-h-[52px] w-full rounded-2xl border border-[#e2d5bd] bg-white px-3 font-bold outline-none focus:border-[#174f3a]">
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          </div>
          <button type="button" onClick={ajouter} disabled={!nom.trim()} className="mt-4 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c] disabled:opacity-40">
            <Plus className="h-5 w-5" /> Ajouter l'étape
          </button>
          <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-2xl bg-[#f7f1e5] p-4 font-bold text-[#14231d]">
            <input type="checkbox" checked={horsLigne} onChange={(e) => setHorsLigne(e.target.checked)} className="h-6 w-6 accent-[#174f3a]" />
            <WifiOff className="h-5 w-5 text-[#174f3a]" /> Simuler le mode hors ligne
          </label>
          {horsLigne && <p className="mt-3 rounded-2xl bg-[#dce8dd] p-4 font-semibold text-[#174f3a]" role="status">Hors ligne simulé : ton itinéraire reste consultable. Dans l'application V2, les étapes seront téléchargées avant le départ.</p>}
          <p className="mt-5 flex items-center gap-2 font-bold text-[#14231d]"><Star className="h-5 w-5 fill-[#e9b44c] text-[#e9b44c]" /> Mission enfant : {faites} étoile{faites > 1 ? 's' : ''} gagnée{faites > 1 ? 's' : ''} avec Noma, une par étape terminée.</p>
          <Link to="/espace-enfant" className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#fff3d6] px-5 font-extrabold text-[#a84a2e] hover:bg-[#e9b44c] hover:text-[#14231d]"><Sparkles className="h-5 w-5" /> Ouvrir l'espace enfant</Link>
        </div>
        <div className="bg-[#eef5ef] p-6">
          <p className="font-extrabold text-[#14231d]">Ton itinéraire {etapes.length > 0 && `· ${faites}/${etapes.length} étapes terminées`}</p>
          {etapes.length === 0 ? (
            <div className="mt-4 rounded-3xl border-2 border-dashed border-[#b9d8c2] bg-white/70 p-6 text-[#5d6d63]">
              <MapPin className="mb-2 h-8 w-8 text-[#174f3a]" />
              Aucune étape pour l'instant. Ajoute ton départ, une pause, ton étape du soir : la carte de démonstration ci-dessus montre à quoi ressemblera le parcours en V2.
            </div>
          ) : (
            <ol className="mt-4 space-y-3">
              {etapes.map((e, i) => (
                <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold text-white ${e.faite ? 'bg-[#c75b39]' : 'bg-[#174f3a]'}`}>{e.faite ? <Check className="h-5 w-5" /> : i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <strong className={`block truncate ${e.faite ? 'text-[#5d6d63] line-through' : 'text-[#14231d]'}`}>{e.nom}</strong>
                    <span className="text-sm font-semibold text-[#5d6d63]">{e.type}</span>
                  </span>
                  <button type="button" onClick={() => setEtapes(etapes.map((x) => x.id === e.id ? { ...x, faite: !x.faite } : x))}
                    className="min-h-[44px] shrink-0 rounded-full border-2 border-[#174f3a] px-3 text-sm font-bold text-[#174f3a] hover:bg-[#dce8dd]">
                    {e.faite ? 'Rouvrir' : 'Terminée'}
                  </button>
                  <button type="button" aria-label={`Retirer ${e.nom}`} onClick={() => setEtapes(etapes.filter((x) => x.id !== e.id))}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5d6d63] hover:bg-[#f7f1e5] hover:text-[#c75b39]"><Trash2 className="h-5 w-5" /></button>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-sm font-semibold text-[#5d6d63]">Coffre-fort documents et SOS : plus tard, pas dans ce lot. Aucune promesse avant qu'ils existent et soient encadrés.</p>
        </div>
      </div>
    </div>
  );
}

type Souvenir = { id: number; titre: string; texte: string; humeur: string };
const HUMEURS = ['Joie', 'Fierté', 'Surprise', 'Calme', 'Fou rire'];
const DEFIS = ['Dessine le plus beau paysage du jour', 'Trouve trois trésors de la nature', 'Invente le nom de la prochaine étape', 'Raconte le meilleur goûter du voyage'];

export function CarnetDemo() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [titre, setTitre] = useState('');
  const [texte, setTexte] = useState('');
  const [humeur, setHumeur] = useState(HUMEURS[0]);
  const [defi, setDefi] = useState(0);
  const total = useMemo(() => souvenirs.length, [souvenirs]);
  const ajouter = () => {
    const t = titre.trim().slice(0, 70);
    if (!t || souvenirs.length >= 20) return;
    setSouvenirs([{ id: Date.now(), titre: t, texte: texte.trim().slice(0, 500), humeur }, ...souvenirs]);
    setTitre(''); setTexte('');
  };
  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e2d5bd] bg-[#f7f1e5] px-5 py-4">
        <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d]">V2 · Lot 1</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-bold text-[#174f3a]">Démonstration fonctionnelle</span>
        <span className="rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold text-[#14231d]">Rien n'est enregistré ni envoyé</span>
      </div>
      <div className="grid gap-0 lg:grid-cols-2">
        <div className="p-6">
          <h3 className="flex items-center gap-2 text-2xl font-extrabold text-[#14231d]"><BookOpen className="h-7 w-7 text-[#174f3a]" /> Garde le souvenir, jour après jour</h3>
          <p className="mt-2 text-[#5d6d63]">Un titre, quelques mots, une humeur. Dans l'application V2, le carnet se remplira pendant le voyage et pourra devenir un album imprimé. Ici, c'est une démonstration : tout disparaît au rechargement.</p>
          <label className="mt-5 block"><span className="font-bold text-[#14231d]">Titre du souvenir</span>
            <input value={titre} onChange={(e) => setTitre(e.target.value)} maxLength={70} placeholder="Ex. notre première nuit dehors"
              className="mt-1 min-h-[52px] w-full rounded-2xl border border-[#e2d5bd] px-4 text-base outline-none focus:border-[#174f3a]" /></label>
          <label className="mt-4 block"><span className="font-bold text-[#14231d]">Ce qu'on veut garder</span>
            <textarea value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={500} placeholder="Le moment, le lieu, ce que les enfants ont dit…"
              className="mt-1 min-h-[96px] w-full rounded-2xl border border-[#e2d5bd] p-4 text-base outline-none focus:border-[#174f3a]" /></label>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Choisir une humeur">
            {HUMEURS.map((h) => (
              <button key={h} type="button" aria-pressed={humeur === h} onClick={() => setHumeur(h)}
                className={`min-h-[48px] rounded-full border-2 px-4 font-bold ${humeur === h ? 'border-[#c75b39] bg-[#fbf6ea] text-[#14231d]' : 'border-[#e2d5bd] text-[#5d6d63] hover:border-[#174f3a]'}`}>{h}</button>
            ))}
          </div>
          <button type="button" onClick={ajouter} disabled={!titre.trim()} className="mt-5 flex min-h-[52px] items-center gap-2 rounded-full bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c] disabled:opacity-40">
            <Plus className="h-5 w-5" /> Ajouter au carnet
          </button>
          <div className="mt-6 flex items-start gap-4 rounded-3xl bg-[#fff3d6] p-5">
            <NomaAvatar className="h-20 w-24 shrink-0" />
            <div>
              <p className="font-extrabold text-[#14231d]">Le défi de Noma, le petit crabe</p>
              <p className="mt-1 text-[#5d6d63]" aria-live="polite">{DEFIS[defi]}</p>
              <button type="button" onClick={() => setDefi((defi + 1) % DEFIS.length)} className="mt-3 min-h-[48px] rounded-full bg-[#c75b39] px-5 font-bold text-white hover:bg-[#a84a2e]">Un autre défi</button>
              <Link to="/espace-enfant" className="ml-2 inline-flex min-h-[48px] items-center rounded-full border-2 border-[#c75b39] px-5 font-extrabold text-[#a84a2e] hover:bg-white">Espace enfant</Link>
            </div>
          </div>
        </div>
        <div className="bg-[#fbf6ea] p-6">
          <p className="font-extrabold text-[#14231d]">Ton carnet {total > 0 && `· ${total} souvenir${total > 1 ? 's' : ''}`}</p>
          {souvenirs.length === 0 ? (
            <div className="mt-4 rounded-3xl border-2 border-dashed border-[#e2d5bd] bg-white/70 p-6 text-[#5d6d63]">
              <BookOpen className="mb-2 h-8 w-8 text-[#174f3a]" />
              Le carnet est vide. Ajoute ton premier souvenir à gauche : en V2, chaque étape terminée de l'itinéraire pourra proposer une page à remplir en famille.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {souvenirs.map((s) => (
                <li key={s.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <strong className="text-[#14231d]">{s.titre}</strong>
                    <span className="shrink-0 rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold text-[#14231d]">{s.humeur}</span>
                  </div>
                  {s.texte && <p className="mt-2 whitespace-pre-wrap text-[#5d6d63]">{s.texte}</p>}
                  <button type="button" onClick={() => setSouvenirs(souvenirs.filter((x) => x.id !== s.id))}
                    className="mt-3 flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-bold text-[#5d6d63] hover:bg-[#f7f1e5] hover:text-[#c75b39]"><Trash2 className="h-4 w-4" /> Retirer</button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-sm font-semibold text-[#5d6d63]">Album photo imprimé : plus tard, après le carnet. Aucun prix annoncé.</p>
        </div>
      </div>
    </div>
  );
}
