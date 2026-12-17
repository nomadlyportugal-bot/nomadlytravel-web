import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Share2, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UNIVERS, type UniversId } from '@/data/content';
import { useExplorateurPartage } from '@/components/Brand';

interface Ligne { objet: string; qui: string; quantite: number; cle: string; enfant: boolean }

export default function Quiz({ universInitial = 'velo', restaurerSession = false }: { universInitial?: UniversId; restaurerSession?: boolean }) {
  // Règle produit : les parents règlent ici ce que l'enfant doit prendre,
  // l'enfant voit juste le résultat en mission dans sa partie.
  const { objetsEnfant, setObjetsEnfant, objetsFaits, setObjetsFaits, universParents, setUniversParents, assistant, setAssistant } = useExplorateurPartage();
  // Retour accueil : on restaure l'assistant de session. Page dédiée : on
  // restaure seulement si le mode de session est celui de la page, sinon on
  // démarre sur le mode de la page sans écraser la session avant interaction.
  const restaurerRef = useRef(restaurerSession || universParents === universInitial);
  const restaurer = restaurerRef.current;
  const [etape, setEtapeState] = useState(restaurer ? assistant.etape : 0);
  const [destination, setDestinationState] = useState(assistant.destination);
  const [duree, setDureeState] = useState(assistant.duree);
  const [lessive, setLessiveState] = useState<'oui' | 'non'>(assistant.lessive);
  const [universId, setUniversIdState] = useState<UniversId>(restaurerSession ? universParents : universInitial);
  const [adultes, setAdultesState] = useState(assistant.adultes);
  const [enfants, setEnfantsState] = useState(assistant.enfants);
  const [budget, setBudgetState] = useState(assistant.budget);
  const [partage, setPartage] = useState(false);
  const [nouvelObjetEnfant, setNouvelObjetEnfant] = useState('');
  const objetsMission = objetsEnfant[universId];

  // Chaque réglage parents est écrit dans la source unique de session :
  // retour accueil, espace enfant et retour restaurent le même état.
  const setEtape = (v: number) => { setEtapeState(v); setAssistant({ etape: v }); };
  const setDestination = (v: string) => { setDestinationState(v); setAssistant({ destination: v }); };
  const setDuree = (v: number) => { setDureeState(v); setAssistant({ duree: v }); };
  const setLessive = (v: 'oui' | 'non') => { setLessiveState(v); setAssistant({ lessive: v }); };
  const setUniversId = (id: UniversId) => { setUniversIdState(id); setUniversParents(id); };
  const setAdultes = (v: number) => { setAdultesState(v); setAssistant({ adultes: v }); };
  const setEnfants = (v: number) => { setEnfantsState(v); setAssistant({ enfants: v }); };
  const setBudget = (v: string) => { setBudgetState(v); setAssistant({ budget: v }); };
  useEffect(() => { setUniversParents(universId); }, []); // mode de la page = mode parents de session

  const voyageurs = adultes + enfants;
  const lignes: Ligne[] = useMemo(() => {
    const u = UNIVERS[universId];
    const tenues = lessive === 'oui' ? Math.min(4, Math.ceil(duree / 2)) : Math.min(10, duree);
    const out: Ligne[] = [];
    u.commun.forEach((objet, i) => { const qui = `Parent ${(i % Math.max(1, adultes)) + 1}`; out.push({ objet, qui, quantite: 1, cle: `${universId}|${qui}|${objet}`, enfant: false }); });
    u.parPersonne.forEach((objet) => out.push({ objet, qui: 'Chaque voyageur', quantite: voyageurs, cle: `${universId}|Chaque voyageur|${objet}`, enfant: false }));
    out.push({ objet: 'Tenues par personne', qui: 'Chaque voyageur', quantite: tenues, cle: `${universId}|Chaque voyageur|Tenues par personne`, enfant: false });
    if (enfants > 0) objetsEnfant[universId].forEach((objet) => out.push({ objet, qui: 'Enfant, mission préparée par les parents', quantite: enfants, cle: `${universId}|enfant|${objet}`, enfant: true }));
    return out;
  }, [universId, adultes, enfants, voyageurs, duree, lessive, objetsEnfant]);

  // Source unique : une ligne enfant cochée ici marque l'objet trouvé dans
  // la mission enfant, et inversement. Les autres lignes vivent dans les
  // coches de session de l'assistant parents.
  const estCochee = (l: Ligne) => l.enfant
    ? (objetsFaits[universId] ?? []).includes(l.objet)
    : assistant.coches.includes(l.cle);
  const basculer = (l: Ligne) => {
    if (l.enfant) {
      const faits = objetsFaits[universId] ?? [];
      setObjetsFaits(universId, faits.includes(l.objet) ? faits.filter((o) => o !== l.objet) : [...faits, l.objet]);
    } else {
      setAssistant({ coches: assistant.coches.includes(l.cle) ? assistant.coches.filter((c) => c !== l.cle) : [...assistant.coches, l.cle] });
    }
  };
  const prets = lignes.filter(estCochee).length;
  const budgetNum = parseFloat(budget.replace(',', '.')) || 0;

  const choix = (actif: boolean) =>
    `min-h-[56px] rounded-2xl border-2 px-5 font-semibold transition ${actif ? 'border-[#174f3a] bg-[#dce8dd] text-[#174f3a]' : 'border-[#e2d5bd] bg-white text-[#14231d] hover:border-[#174f3a]'}`;

  return (
    <div className="rounded-3xl bg-white border border-[#e2d5bd] p-6 shadow-sm">
      <ol className="flex flex-wrap gap-2 text-sm font-bold">
        {['Où va-t-on ?', 'Comment voyagez-vous ?', 'Avec qui ?', 'Qui prend quoi ?'].map((t, i) => (
          <li key={t} className={`rounded-full px-3 py-1 ${etape === i ? 'bg-[#174f3a] text-white' : 'bg-[#dce8dd] text-[#174f3a]'}`}>{i + 1}. {t}</li>
        ))}
      </ol>

      {etape === 0 && (
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="destination" className="font-semibold text-[#14231d]">Destination</label>
            <Input id="destination" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Où partez-vous ?" maxLength={80} className="mt-2 min-h-[56px] rounded-2xl text-base" />
          </div>
          <div>
            <label htmlFor="duree" className="font-semibold text-[#14231d]">Durée : {duree} jours</label>
            <input id="duree" type="range" min={2} max={30} value={duree} onChange={(e) => setDuree(Number(e.target.value))} className="mt-2 w-full accent-[#174f3a]" />
          </div>
          <div>
            <p className="font-semibold text-[#14231d]">Lessive possible en route ?</p>
            <div className="mt-2 flex gap-3">
              <button type="button" className={choix(lessive === 'oui')} onClick={() => setLessive('oui')}>Oui</button>
              <button type="button" className={choix(lessive === 'non')} onClick={() => setLessive('non')}>Non</button>
            </div>
          </div>
          <Button onClick={() => setEtape(1)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Continuer</Button>
        </div>
      )}

      {etape === 1 && (
        <div className="mt-6 space-y-5">
          <p className="text-[#5d6d63]">On ne prépare pas un vélo comme un van.</p>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(UNIVERS) as UniversId[]).map((id) => (
              <button key={id} type="button" className={choix(universId === id)} onClick={() => setUniversId(id)}>{UNIVERS[id].label}</button>
            ))}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEtape(0)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(2)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Continuer</Button>
          </div>
        </div>
      )}

      {etape === 2 && (
        <div className="mt-6 space-y-5">
          {([['Adultes', adultes, setAdultes, 1], ['Enfants', enfants, setEnfants, 0]] as const).map(([label, val, setter, min]) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <span className="font-semibold text-[#14231d]">{label}</span>
              <span className="flex items-center gap-3">
                <button type="button" aria-label={`Moins de ${label}`} className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setter(Math.max(min, val - 1))}>−</button>
                <span className="w-8 text-center text-xl font-bold">{val}</span>
                <button type="button" aria-label={`Plus de ${label}`} className="h-12 w-12 rounded-full border-2 border-[#e2d5bd] text-xl font-bold" onClick={() => setter(Math.min(10, val + 1))}>+</button>
              </span>
            </div>
          ))}
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setEtape(1)} className="min-h-[52px] rounded-2xl">Retour</Button>
            <Button onClick={() => setEtape(3)} className="min-h-[56px] rounded-2xl bg-[#174f3a] px-8 font-bold text-white hover:bg-[#0f3d2c]">Créer notre liste</Button>
          </div>
        </div>
      )}

      {etape === 3 && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-[#14231d]">Qui prend quoi ?</h3>
          <p className="mt-1 text-[#5d6d63]">
            {UNIVERS[universId].label}{destination ? ` vers ${destination}` : ''}, {duree} jours, {voyageurs} voyageurs. {prets} sur {lignes.length} éléments prêts.
          </p>
          <ul className="mt-4 divide-y divide-[#e2d5bd]">
            {lignes.map((l) => (
              <li key={l.cle}>
                <label className="flex min-h-[52px] cursor-pointer items-center gap-3 py-2">
                  <input type="checkbox" checked={estCochee(l)} onChange={() => basculer(l)} className="h-6 w-6 accent-[#174f3a]" />
                  <span className={`flex-1 ${estCochee(l) ? 'line-through text-[#5d6d63]' : 'text-[#14231d]'}`}>
                    {l.objet}{l.quantite > 1 ? ` × ${l.quantite}` : ''}
                  </span>
                  <span className="rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-semibold text-[#14231d]">{l.qui}</span>
                </label>
              </li>
            ))}
          </ul>

          {enfants > 0 && (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-5">
              <h4 className="font-bold text-[#14231d]">Les affaires de l'enfant, réglées par les parents</h4>
              <p className="mt-1 text-sm text-[#5d6d63]">C'est vous qui décidez ce que votre enfant doit prendre. Il verra le résultat dans sa partie, en mission jeu avec Noma, et cochera ce qu'il trouve, sans changer la liste. Sa progression : {(objetsFaits[universId] ?? []).filter((o) => objetsMission.includes(o)).length} sur {objetsMission.length} objets trouvés. Cocher ici marque l'objet trouvé dans sa mission, et inversement. Tout est gardé dans cet onglet seulement, rien n'est envoyé.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {objetsMission.map((objet) => (
                  <li key={objet} className="flex items-center gap-1 rounded-full bg-white py-1 pl-3 pr-1 text-sm font-semibold text-[#14231d]">
                    {objet}{(objetsFaits[universId] ?? []).includes(objet) ? ' ✓ trouvé' : ''}
                    <button type="button" aria-label={`Retirer ${objet} de la mission de l'enfant`} disabled={objetsMission.length <= 1}
                      onClick={() => setObjetsEnfant(universId, objetsMission.filter((o) => o !== objet))}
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
                  onClick={() => { const v = nouvelObjetEnfant.trim(); if (v && !objetsMission.includes(v)) setObjetsEnfant(universId, [...objetsMission, v]); setNouvelObjetEnfant(''); }}
                  className="min-h-[48px] shrink-0 rounded-2xl bg-[#c75b39] font-bold text-white hover:bg-[#a84a2e]">
                  <Plus className="mr-1 h-4 w-4" /> Ajouter
                </Button>
              </div>
            </div>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="budget" className="font-semibold text-[#14231d]">Budget prévu du voyage (€)</label>
              <Input id="budget" inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Ton budget" className="mt-2 min-h-[52px] rounded-2xl text-base" />
              {budgetNum > 0 && <p className="mt-2 font-semibold text-[#174f3a]">{(budgetNum / voyageurs).toFixed(0)} € par voyageur</p>}
            </div>
            <div className="flex flex-col justify-end gap-2">
              <Button
                onClick={async () => { try { await navigator.clipboard.writeText(window.location.href); } catch { /* aperçu */ } setPartage(true); }}
                className="min-h-[52px] rounded-2xl bg-[#174f3a] font-bold text-white hover:bg-[#0f3d2c]"
              >
                <Share2 className="mr-2 h-4 w-4" /> Partager le voyage
              </Button>
              {partage && <p className="flex items-center gap-1 text-sm font-semibold text-[#174f3a]"><Check className="h-4 w-4" /> Lien de cette page copié. Tes choix, ton budget et ta destination ne sont pas dans le lien.</p>}
            </div>
          </div>
          <p className="mt-4 text-sm text-[#5d6d63]">Rappels dans l'application : 3 semaines avant, 3 jours avant, la veille.</p>
          <Button variant="outline" onClick={() => setEtape(0)} className="mt-4 min-h-[52px] rounded-2xl">Recommencer</Button>
        </div>
      )}
    </div>
  );
}
