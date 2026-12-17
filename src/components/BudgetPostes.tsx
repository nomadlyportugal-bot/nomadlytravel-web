import { useState } from 'react';
import { Plus, Trash2, TriangleAlert, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useExplorateurPartage } from '@/components/Brand';
import { POSTES, calculerBudget, formatEuros, parseMontant, type PosteId } from '@/data/budget';

const nettoyerMontant = (v: string) => v.replace(/[^0-9.,]/g, '').slice(0, 12);

/**
 * Budget par postes (Bruno point 23) : prévu par poste, dépenses pendant
 * le voyage, dépensé, reste, coût par voyageur, alerte dépassement.
 * Démonstration locale, gardée dans cet onglet, rien n'est envoyé.
 */
export default function BudgetPostes({ voyageurs }: { voyageurs: number }) {
  const { assistant, setAssistant } = useExplorateurPartage();
  const { budgetPostes, depenses } = assistant;
  const [poste, setPoste] = useState<PosteId>('alimentation');
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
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
        Pose ton budget prévu par poste, ajoute tes dépenses pendant le voyage, Nomadly compare le dépensé au prévu.
        Démonstration : tout est gardé dans cet onglet seulement, rien n'est envoyé.
      </p>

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
            {formatEuros(b.parVoyageur)} par voyageur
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
