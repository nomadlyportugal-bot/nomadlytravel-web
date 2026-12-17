import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Share2, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UNIVERS, type UniversId } from '@/data/content';
import { genererListe, dureeJours, filtrerMissionMeteo, saisonHabituelle, LESSIVE_JOURS, type LigneListe } from '@/data/liste';
import { useExplorateurPartage } from '@/components/Brand';
import BudgetPostes from '@/components/BudgetPostes';

type Ligne = LigneListe;

export default function Quiz({ universInitial = 'velo', restaurerSession = false }: { universInitial?: UniversId; restaurerSession?: boolean }) {
  // Règle produit : objets imposés réglés ici par les parents, objets
  // plaisir proposés par l'enfant en mission, validés ou refusés ici.
  const { objetsEnfant, setObjetsEnfant, objetsFaits, setObjetsFaits, universParents, setUniversParents, assistant, setAssistant, prenom, propositions, deciderPropositionEnfant } = useExplorateurPartage();
  // Retour accueil : on restaure l'assistant de session. Page dédiée : on
  // restaure seulement si le mode de session est celui de la page, sinon on
  // démarre sur le mode de la page sans écraser la session avant interaction.
  const restaurerRef = useRef(restaurerSession || universParents === universInitial);
  const restaurer = restaurerRef.current;
  const paramsUrl = useMemo(() => new URLSearchParams(window.location.search), []);
  const [etape, setEtapeState] = useState(Math.min(3, Math.max(0, Number(paramsUrl.get('etape') ?? (restaurer ? assistant.etape : 0)) || 0)));
  const iso = (jours: number) => { const d = new Date(); d.setDate(d.getDate() + jours); return d.toISOString().slice(0, 10); };
  const [destination, setDestinationState] = useState(paramsUrl.get('destination') ?? assistant.destination);
  const [depart, setDepartState] = useState(paramsUrl.get('depart') ?? assistant.depart ?? '');
  const [retour, setRetourState] = useState(paramsUrl.get('retour') ?? assistant.retour ?? '');
  const [universId, setUniversIdState] = useState<UniversId>(restaurerSession ? universParents : universInitial);
  const [adultes, setAdultesState] = useState(assistant.adultes);
  const [enfants, setEnfantsState] = useState(assistant.enfants);
  const [partage, setPartage] = useState(false);
  const [nouvelObjetEnfant, setNouvelObjetEnfant] = useState('');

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
  const setEnfants = (v: number) => { setEnfantsState(v); setAssistant({ enfants: v }); };
  useEffect(() => { setUniversParents(universId); }, []); // mode de la page = mode parents de session

  const voyageurs = adultes + enfants;
  const { lignes, libelleMeteo } = useMemo(() => genererListe({
    universId, destination, depart: departEff, retour: retourEff, adultes, enfants,
    objetsEnfant: objetsEnfant[universId], prenomExplorateur: prenom, attributions: assistant.attributions,
  }), [universId, destination, departEff, retourEff, adultes, enfants, objetsEnfant, prenom, assistant.attributions]);
  const responsables = [...Array.from({ length: adultes }, (_, i) => `Parent ${i + 1}`), ...Array.from({ length: enfants }, (_, i) => `Enfant ${i + 1}`)];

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
  const prets = lignes.filter(estCochee).length;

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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="depart" className="font-semibold text-[#14231d]">Date de départ</label>
              <Input id="depart" type="date" value={departEff} onChange={(e) => setDepart(e.target.value)} className="mt-2 min-h-[56px] rounded-2xl text-base" />
            </div>
            <div>
              <label htmlFor="retour" className="font-semibold text-[#14231d]">Date de retour</label>
              <Input id="retour" type="date" value={retourEff} min={departEff} onChange={(e) => setRetour(e.target.value)} className="mt-2 min-h-[56px] rounded-2xl text-base" />
            </div>
          </div>
          <p className="text-sm font-semibold text-[#5d6d63]">Durée calculée : {duree} jours. La liste tient compte de la météo habituelle de la destination à cette période, et les quantités de vêtements partent sur une lessive tous les {LESSIVE_JOURS} jours.</p>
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
            {UNIVERS[universId].label}{destination ? ` vers ${destination}` : ''}, du {departEff} au {retourEff}, {duree} jours, {voyageurs} voyageurs. {prets} sur {lignes.length} éléments prêts.
          </p>
          <p className="mt-2 rounded-2xl bg-[#efe0c8] px-4 py-3 text-sm font-semibold text-[#14231d]">Météo habituelle estimée, pas une prévision : {libelleMeteo}</p>
          <ul className="mt-4 divide-y divide-[#e2d5bd]">
            {lignes.map((l) => (
              <li key={l.cle}>
                <label className="flex min-h-[52px] cursor-pointer items-center gap-3 py-2">
                  <input type="checkbox" checked={estCochee(l)} onChange={() => basculer(l)} className="h-6 w-6 accent-[#174f3a]" />
                  <span className={`flex-1 ${estCochee(l) ? 'line-through text-[#5d6d63]' : 'text-[#14231d]'}`}>
                    {l.objet}{l.quantite > 1 ? ` × ${l.quantite}` : ''}{l.detail ? <span className="block text-sm text-[#5d6d63]">{l.detail}</span> : null}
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

          {enfants > 0 && (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-5">
              <h4 className="font-bold text-[#14231d]">Choisissez les missions de vos enfants</h4>
              <p className="mt-1 text-sm text-[#5d6d63]">Les objets imposés, c'est vous qui les décidez. Votre enfant peut aussi proposer des objets plaisir en mission avec Noma : à vous de valider, et l'objet entre dans la liste et sa mission. Sa progression : {(objetsFaits[universId] ?? []).filter((o) => objetsMission.includes(o)).length} sur {objetsMission.length} objets trouvés. Cocher ici marque l'objet trouvé dans sa mission, et inversement.</p>
              {propositions.filter((pr) => pr.univers === universId && pr.statut === 'attente').length > 0 && (
                <div className="mt-3 rounded-2xl bg-white p-4">
                  <p className="font-extrabold text-[#14231d]">Propositions de votre enfant, à valider</p>
                  <ul className="mt-2 space-y-2">
                    {propositions.filter((pr) => pr.univers === universId && pr.statut === 'attente').map((pr) => (
                      <li key={pr.id} className="flex flex-wrap items-center gap-2">
                        <span className="flex-1 font-semibold text-[#14231d]">{pr.objet}</span>
                        <button type="button" onClick={() => deciderPropositionEnfant(pr.id, true)}
                          className="min-h-[48px] rounded-full bg-[#174f3a] px-5 font-bold text-white hover:bg-[#0f3d2c]">Valider</button>
                        <button type="button" onClick={() => deciderPropositionEnfant(pr.id, false)}
                          className="min-h-[48px] rounded-full border-2 border-[#a84a2e] px-5 font-bold text-[#a84a2e] hover:bg-[#fff3d6]">Refuser</button>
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
                  className="min-h-[48px] shrink-0 rounded-2xl bg-[#c75b39] font-bold text-white hover:bg-[#a84a2e]">
                  <Plus className="mr-1 h-4 w-4" /> Ajouter
                </Button>
              </div>
              <p className="mt-3 text-xs font-semibold text-[#5d6d63]">Remarque : liste gardée dans cet onglet, rien n'est envoyé.</p>
            </div>
          )}
          <BudgetPostes voyageurs={voyageurs} />
          <div className="mt-5">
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
