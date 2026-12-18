import { useState } from 'react';
import { Plus, Trash2, TriangleAlert, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useExplorateurPartage } from '@/components/Brand';
import { POSTES, NIVEAUX_BUDGET, calculerBudget, estimerBudget, formatEuros, parseMontant, type NiveauBudget, type PosteId } from '@/data/budget';
import type { UniversId } from '@/data/content';

const nettoyerMontant = (v: string) => v.replace(/[^0-9.,]/g, '').slice(0, 12);

/**
 * Budget par postes (Bruno point 23) : prévu par poste, dépenses pendant
 * le voyage, dépensé, reste, coût par voyageur, alerte dépassement.
 * Budget gardé dans l'onglet, inclus dans la sauvegarde compte si tu enregistres connecté.
 */
export default function BudgetPostes({ voyageurs, mode = 'velo', adultes = 2, enfants = 0, bebes = 0, duree = 7 }: { voyageurs: number; mode?: UniversId; adultes?: number; enfants?: number; bebes?: number; duree?: number }) {
  const { assistant, setAssistant } = useExplorateurPartage();
  const { budgetPostes, depenses } = assistant;
  const [poste, setPoste] = useState<PosteId>('alimentation');
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [niveau, setNiveau] = useState<NiveauBudget>('serre');
  const [nuitsGratuites, setNuitsGratuites] = useState(2);
  const [vehiculePersonnel, setVehiculePersonnel] = useState(false);
  const conseil = estimerBudget({ mode, niveau, adultes, enfants, bebes, duree, nuitsGratuites, vehiculePersonnel });
  const exemple2 = estimerBudget({ mode, niveau: 'serre', adultes: 2, enfants: 0, duree, nuitsGratuites: 2 });
  const b = calculerBudget(budgetPostes, depenses, voyageurs);
  const montantNum = parseMontant(montant);

  const ajouter = () => {
    if (montantNum <= 0 || depenses.length >= 50) return;
    const label = POSTES.find((p) => p.id === poste)?.label ?? 'Dépense';
    setAssistant({
      depenses: [...depenses, {
        id: `${Date.now()}-${depenses.length}`,
        poste, libelle: libelle.trim().slice(0, 40) || label, montant: montantNum,
      }],
    });
    setLibelle(''); setMontant('');
  };

  return (
    <section aria-label="Budget du voyage par postes" className="mt-6 rounded-3xl border border-[#e2d5bd] bg-[#f7f1e5] p-5">
      <h4 className="flex items-center gap-2 font-bold text-[#14231d]">
        <Wallet className="h-5 w-5 text-[#174f3a]" /> Budget du voyage, par postes
      </h4>
      <p className="mt-1 text-sm text-[#5d6d63]">
        Nomadly te propose un budget conseillé, tu l'appliques ou tu poses le tien par poste.
        Ensuite, ajoute tes dépenses pendant le voyage, Nomadly compare le dépensé au prévu.
        Sans compte, le budget est enregistré sur cet appareil. Connecté, enregistrer le voyage sauvegarde aussi ce budget.
      </p>


      <div className="mt-4 rounded-2xl bg-white p-4">
        <h5 className="font-bold text-[#14231d]">Budget conseillé pour ton voyage</h5>
        <p className="mt-1 text-sm text-[#5d6d63]">
          Exemple : 2 personnes en budget serré, {duree} jours, 2 nuits gratuites par semaine,
          environ <strong className="text-[#14231d]">{formatEuros(exemple2.totalJour)} par jour</strong>,
          soit {formatEuros(exemple2.totalAvecImprevus)} avec 10 % d'imprévus.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="font-semibold text-[#14231d]">Niveau
            <select aria-label="Niveau de budget" value={niveau} onChange={(e) => setNiveau(e.target.value as NiveauBudget)}
              className="ml-2 min-h-[48px] rounded-2xl border border-[#e2d5bd] bg-white px-3 font-bold">
              {NIVEAUX_BUDGET.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
          </label>
          <label className="font-semibold text-[#14231d]">Nuits gratuites par semaine
            <select aria-label="Nuits gratuites par semaine" value={nuitsGratuites} onChange={(e) => setNuitsGratuites(Number(e.target.value))}
              className="ml-2 min-h-[48px] rounded-2xl border border-[#e2d5bd] bg-white px-3 font-bold">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          {mode === 'van' && (
            <label className="flex min-h-[48px] items-center gap-2 font-semibold text-[#14231d]">
              <input type="checkbox" checked={vehiculePersonnel} onChange={(e) => setVehiculePersonnel(e.target.checked)} className="h-6 w-6 accent-[#174f3a]" />
              Camping-car personnel, pas de location
            </label>
          )}
        </div>
        <p className="mt-3 text-[#14231d]">
          Pour {conseil.voyageursTotal} voyageur{conseil.voyageursTotal > 1 ? 's' : ''} au total : {adultes} adulte{adultes > 1 ? 's' : ''}{enfants > 0 ? `, ${enfants} enfant${enfants > 1 ? 's' : ''} de 4 à 16 ans` : ''}{bebes > 0 ? `, ${bebes} bébé${bebes > 1 ? 's' : ''} de 0 à 3 ans non compté${bebes > 1 ? 's' : ''} dans l’estimation` : ''}, {duree} jours :
          environ <strong>{formatEuros(conseil.totalJour)} par jour</strong> ({formatEuros(conseil.parPersonneJour)} par personne),
          soit <strong>{formatEuros(conseil.totalAvecImprevus)}</strong> avec 10 % d'imprévus.
          Hébergement {formatEuros(conseil.parJour.hebergement)}, alimentation {formatEuros(conseil.parJour.alimentation)},
          transport {formatEuros(conseil.parJour.transport)}, activités {formatEuros(conseil.parJour.activites)} par jour.
        </p>
        <p className="mt-2 text-sm text-[#5d6d63]">
          {conseil.comprend} Hypothèses : prix 2026, Europe de l'Ouest, haute saison.
          Enfant compté 0,5 adulte en hébergement et transport, 0,7 en nourriture, 0,6 en activités, moins de 3 ans non comptés.
          Non compris : trajet aller-retour, achat du matériel, assurance, caution de location.
          Sources du barème : Wikicampers, Avygeo, Chapka, CampingFrance, Camping-Car Park, refuges FFCAM 2026, France Vélo Tourisme, enrouelibre.
        </p>
        <Button type="button" onClick={() => setAssistant({ budgetPostes: conseil.postes })}
          className="mt-3 min-h-[52px] rounded-2xl bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c]">
          Appliquer ce budget conseillé
        </Button>
      </div>

      {b.depassements.length > 0 && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-2xl bg-[#fbe3d9] px-4 py-3 text-sm font-semibold text-[#8a3a1f]">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          Dépassement : {b.depassements.map((l) => `${l.label} +${formatEuros(l.depassement)}`).join(', ')}.
          {b.reste < 0 ? ` Le budget total est dépassé de ${formatEuros(-b.reste)}.` : ''}
        </p>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {b.parPoste.map((l) => (
          <div key={l.id} className="rounded-2xl bg-white p-4">
            <label htmlFor={`budget-${l.id}`} className="font-semibold text-[#14231d]">{l.label} prévu (€)</label>
            <Input id={`budget-${l.id}`} inputMode="decimal" value={budgetPostes[l.id]}
              onChange={(e) => setAssistant({ budgetPostes: { ...budgetPostes, [l.id]: nettoyerMontant(e.target.value) } })}
              placeholder="0" className="mt-2 min-h-[48px] rounded-2xl text-base" />
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#efe0c8]" aria-hidden="true">
              <div className={`h-full rounded-full ${l.depassement > 0 ? 'bg-[#c75b39]' : 'bg-[#174f3a]'}`}
                style={{ width: `${l.prevu > 0 ? Math.min(100, (l.depense / l.prevu) * 100) : l.depense > 0 ? 100 : 0}%` }} />
            </div>
            <p className="mt-2 text-sm text-[#5d6d63]">
              Dépensé <strong className="text-[#14231d]">{formatEuros(l.depense)}</strong>
              {l.prevu > 0 && (l.depassement > 0
                ? <> · <strong className="text-[#a84a2e]">dépassé de {formatEuros(l.depassement)}</strong></>
                : <> · reste {formatEuros(l.reste)}</>)}
            </p>
          </div>
        ))}
        <div className="rounded-2xl bg-[#174f3a] p-4 text-[#f7f1e5]">
          <p className="text-sm font-semibold uppercase tracking-wide">Total prévu</p>
          <p className="mt-1 text-3xl font-extrabold">{formatEuros(b.totalPrevu)}</p>
          <p className="mt-2 text-sm">
            Dépensé {formatEuros(b.totalDepense)} · Reste {formatEuros(b.reste)}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {formatEuros(b.parVoyageur)} par voyageur, total divisé par {voyageurs} voyageur{voyageurs > 1 ? 's' : ''}
            {b.totalDepense > 0 && <> · déjà {formatEuros(b.depenseParVoyageur)} dépensés par voyageur</>}
          </p>
        </div>
      </div>

      <h5 className="mt-5 font-bold text-[#14231d]">Ajouter une dépense</h5>
      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1.4fr_0.8fr_auto]">
        <select aria-label="Poste de la dépense" value={poste} onChange={(e) => setPoste(e.target.value as PosteId)}
          className="min-h-[48px] rounded-2xl border border-[#e2d5bd] bg-white px-3 text-base font-semibold text-[#14231d]">
          {POSTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <Input value={libelle} onChange={(e) => setLibelle(e.target.value)} maxLength={40}
          placeholder="Quoi ? Ex. courses du soir" aria-label="Libellé de la dépense"
          className="min-h-[48px] rounded-2xl bg-white text-base" />
        <Input value={montant} onChange={(e) => setMontant(nettoyerMontant(e.target.value))} inputMode="decimal"
          placeholder="Montant €" aria-label="Montant de la dépense en euros"
          className="min-h-[48px] rounded-2xl bg-white text-base" />
        <Button type="button" disabled={montantNum <= 0 || depenses.length >= 50} onClick={ajouter}
          className="min-h-[48px] rounded-2xl bg-[#174f3a] font-bold text-white hover:bg-[#0f3d2c]">
          <Plus className="mr-1 h-4 w-4" /> Ajouter
        </Button>
      </div>

      {depenses.length > 0 && (
        <ul className="mt-3 divide-y divide-[#e2d5bd] rounded-2xl bg-white px-4">
          {depenses.map((d) => (
            <li key={d.id} className="flex min-h-[48px] items-center gap-2 py-2 sm:gap-3">
              <span className="shrink-0 rounded-full bg-[#efe0c8] px-2.5 py-1 text-xs font-semibold text-[#14231d] sm:px-3 sm:text-sm">
                {POSTES.find((p) => p.id === d.poste)?.label}
              </span>
              <span className="min-w-0 flex-1 break-words text-[#14231d]">{d.libelle}</span>
              <strong className="shrink-0 text-[#14231d]">{formatEuros(d.montant)}</strong>
              <button type="button" aria-label={`Retirer la dépense ${d.libelle}`}
                onClick={() => setAssistant({ depenses: depenses.filter((x) => x.id !== d.id) })}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#a84a2e] hover:bg-[#f7f1e5]">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
