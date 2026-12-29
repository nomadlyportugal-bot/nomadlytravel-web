import { useState } from 'react';
import { Star, RotateCcw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Univers } from '@/data/content';
import { ChoixExplorateur, EXPLORATEURS, imageExplorateur, NomaAvatar, useExplorateurPartage } from './Brand';
import { filtrerMissionMeteo, saisonHabituelle } from '@/data/liste';
import { IDEES_PLAISIR } from '@/data/propositions';
import { progressionExplorateur } from '@/data/reel';

export default function MissionNoma({ univers, sansConfiguration = false }: { univers: Univers; sansConfiguration?: boolean }) {
  const { explorateur, ageEnfant, setExplorateur, prenom: prenomExplorateur, setPrenom: setPrenomExplorateur, objetsEnfant, objetsFaits, setObjetsFaits, assistant, propositions, proposerObjetEnfant, etapes } = useExplorateurPartage();
  const [idee, setIdee] = useState('');
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  // Objets imposés par les parents, plus les objets plaisir proposés par
  // l'enfant et validés par les parents. L'enfant coche ce qu'il trouve.
  const objetsBruts = objetsEnfant[univers.id]?.length ? objetsEnfant[univers.id] : univers.mission.map((m) => m.objet);
  const objets = filtrerMissionMeteo(objetsBruts, saisonHabituelle(assistant.destination, assistant.depart || new Date().toISOString().slice(0, 10)).saison);
  // Source unique : les objets trouvés vivent dans l'état partagé, le
  // compteur des parents se met à jour quand l'enfant coche sa mission.
  const trouves = (objetsFaits[univers.id] ?? []).filter((o) => objets.includes(o));
  const iconeDe = (objet: string) => univers.mission.find((m) => m.objet === objet)?.icone ?? '🎒';
  const total = objets.length;
  // Source unique : la mission demande le premier objet pas encore trouvé.
  // Cocher côté parents avance donc la mission, décocher la fait revenir,
  // et trouver ici coche la ligne parents, sans étape locale séparée.
  const objetActuel = objets.find((o) => !trouves.includes(o));
  const fini = !objetActuel;
  const etoilesEtapes = etapes.filter((e) => e.faite).length;
  const progression = progressionExplorateur(trouves.length + etoilesEtapes);

  const avancer = (objet: string) => {
    if (!trouves.includes(objet)) setObjetsFaits(univers.id, [...trouves, objet]);
  };
  const rejouer = () => setObjetsFaits(univers.id, []);

  return (
    <div className="rounded-[2rem] border-2 border-dashed border-[#c75b39] bg-[#fff3d6] p-6 shadow-sm" aria-label="Mission avec Noma le crabe, même voyage que les parents">
      <div className="flex items-start justify-between gap-4">
        <p className="text-xs font-bold uppercase tracking-wide text-[#a84a2e]">Mode Noma · Moment enfant du même voyage</p>
        <span className="-mt-2 flex shrink-0 items-end"><img src={imageExplorateur(choisi, ageEnfant)} alt={prenomExplorateur.trim() ? `${prenomExplorateur.trim()}, ton explorateur, en pied` : "Ton explorateur sans nom, en pied"} className="h-28 w-auto object-contain" /><NomaAvatar className="-ml-2 h-20 w-24" /></span>
      </div>
      {!sansConfiguration && <div className="mt-4"><ChoixExplorateur value={explorateur} onChange={setExplorateur} compact /></div>}
      {!sansConfiguration && <label className="mt-4 block font-bold text-[#14231d]">Le prénom de ton explorateur
        <input
          value={prenomExplorateur}
          onChange={(e) => setPrenomExplorateur(e.target.value)}
          maxLength={30}
          placeholder="À toi de le nommer"
          className="mt-2 w-full rounded-2xl border border-[#e2d5bd] bg-white px-4 py-3 font-semibold text-[#14231d] outline-none focus:border-[#c75b39]"
        />
        <span className="mt-1.5 block text-sm font-semibold text-[#5d6d63]">Il n'a pas de nom : donne-lui le tien, ou invente le sien. Noma, le petit crabe, l'accompagne.</span>
      </label>}
      <div className="mt-4 flex flex-wrap items-center gap-2" aria-live="polite">
        {Array.from({ length: total }).map((_, i) => (
          <Star key={i} className={i < trouves.length ? 'h-6 w-6 fill-[#e9b44c] text-[#e9b44c]' : 'h-6 w-6 text-[#dce8dd]'} />
        ))}
        <span className="ml-2 text-sm font-semibold text-[#14231d]">{trouves.length} sur {total} étoile{trouves.length > 1 ? 's' : ''}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-b-2xl rounded-t-lg border-2 border-[#a84a2e] bg-white" aria-hidden="true">
          <div className="absolute inset-x-0 bottom-0 bg-[#e9b44c] transition-all" style={{ height: `${(trouves.length / total) * 100}%` }} />
          <div className="absolute inset-x-2 top-2 h-3 rounded-full bg-[#a84a2e]" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#14231d]">{prenomExplorateur.trim() ? `Le sac de ${prenomExplorateur.trim()} se remplit` : "Le sac de ton explorateur se remplit"}</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white">
            <div className="h-full bg-[#a84a2e] transition-all" style={{ width: `${(trouves.length / total) * 100}%` }} />
          </div>
          <p className="mt-2 text-sm font-semibold text-[#5d6d63]">{`Chaque objet trouvé et chaque étape terminée gagnent une étoile. Niveau : ${progression.niveau}. Patchs gagnés : ${progression.patchs.length ? progression.patchs.join(', ') : 'aucun pour le moment'}.${progression.prochainPatch ? ` Prochain : ${progression.prochainPatch}.` : ''}`}</p>
        </div>
      </div>
      {trouves.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {trouves.map((o) => (
            <li key={o} className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-medium text-[#174f3a]">{o}</li>
          ))}
        </ul>
      )}
      {!fini && (
        <div className="mt-6 text-center">
          <p className="text-lg font-semibold text-[#14231d]">Prépare le voyage avec NOMA, le petit crabe. Il te demande : aide {prenomExplorateur.trim() || "ton explorateur"} à remplir son sac.</p>
          <p className="mt-4 text-6xl" aria-hidden="true">{iconeDe(objetActuel!)}</p>
          <p className="mt-2 text-xl font-bold text-[#14231d]">{objetActuel}</p>
          <Button onClick={() => avancer(objetActuel!)} className="mt-5 min-h-[60px] rounded-2xl bg-[#a84a2e] px-8 text-lg font-bold text-white hover:bg-[#8a3a1f]">
            Je l'ai trouvé !
          </Button>
        </div>
      )}
      {fini && (
        <div className="mt-6 text-center">
          <p className="text-2xl font-bold text-[#174f3a]">{prenomExplorateur.trim() ? `${prenomExplorateur.trim()} a son sac plein` : "Sac plein"}, {progression.etoiles} étoile{progression.etoiles > 1 ? 's' : ''} gagnée{progression.etoiles > 1 ? 's' : ''} avec Noma, niveau {progression.niveau}.</p>
          <p className="mt-3 text-[#14231d]">Tes parents sont heureux de découvrir le résultat de tes missions ! Personne d'autre ne le voit.</p>
          <Button onClick={rejouer} variant="outline" className="mt-5 min-h-[52px] rounded-2xl border-[#174f3a] text-[#174f3a]">
            <RotateCcw className="mr-2 h-4 w-4" /> Rejouer
          </Button>
        </div>
      )}
      <div className="mt-6 rounded-3xl bg-white p-5">
        <p className="font-extrabold text-[#14231d]">Propose un objet à tes parents 🎒</p>
        <p className="mt-1 text-sm text-[#5d6d63]">Un objet plaisir que tu aimerais emporter. Tes parents valident dans leur partie, et il entre dans ta mission.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {IDEES_PLAISIR.filter((i) => !objetsBruts.some((o) => o.toLowerCase() === i.toLowerCase())).map((i) => (
            <button key={i} type="button" onClick={() => proposerObjetEnfant(univers.id, i)}
              className="min-h-[48px] rounded-full border-2 border-[#c75b39] px-4 font-bold text-[#a84a2e] hover:bg-[#fff3d6]">
              <Plus className="mr-1 inline h-4 w-4" />{i}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={idee} onChange={(e) => setIdee(e.target.value)} maxLength={40}
            placeholder="Ou écris ton idée" aria-label="Propose un objet à tes parents"
            className="min-h-[52px] min-w-0 flex-1 rounded-2xl border border-[#e2d5bd] bg-white px-4 font-semibold text-[#14231d] outline-none focus:border-[#c75b39]" />
          <Button type="button" disabled={!idee.trim()}
            onClick={() => { proposerObjetEnfant(univers.id, idee); setIdee(''); }}
            className="min-h-[52px] shrink-0 rounded-2xl bg-[#a84a2e] font-bold text-white hover:bg-[#8a3a1f]">
            Proposer
          </Button>
        </div>
        {propositions.filter((pr) => pr.univers === univers.id).length > 0 && (
          <ul className="mt-4 space-y-2" aria-live="polite">
            {propositions.filter((pr) => pr.univers === univers.id).map((pr) => (
              <li key={pr.id} className="rounded-2xl bg-[#f7f1e5] px-4 py-3 font-semibold text-[#14231d]">
                {pr.objet} — {pr.statut === 'attente' && '⏳ en attente de tes parents'}
                {pr.statut === 'validee' && '⭐ validé par tes parents, il est dans ta mission !'}
                {pr.statut === 'refusee' && '💛 pas cette fois, Noma garde ton idée pour un autre voyage.'}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-5 text-center text-sm text-[#5d6d63]">Propositions et objets trouvés se synchronisent avec la liste des parents dans ce voyage. De 4 à 12 ans via le compte du parent, sans compte autonome ; adolescent de 13 à 16 ans membre supervisé seulement avec consentement parental. Prénom seulement, jamais nom de famille, adresse, école, téléphone ou photo. Si quelque chose te met mal à l’aise, préviens un adulte de confiance.</p>
    </div>
  );
}
