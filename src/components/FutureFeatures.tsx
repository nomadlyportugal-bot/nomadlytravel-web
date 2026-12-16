import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Flag,
  Lightbulb,
  MapPin,
  MessageCircle,
  Navigation,
  ShieldCheck,
  Sparkles,
  Tent,
  Utensils,
  WifiOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const etapes = [
  {
    id: 'depart',
    titre: 'Départ',
    texte: 'Le point de départ de la famille, avec la liste et les rappels déjà prêts.',
    x: 62,
    y: 238,
    icone: Flag,
  },
  {
    id: 'pause',
    titre: 'Pause famille',
    texte: 'Une pause prévue pour manger, boire et laisser les enfants souffler.',
    x: 188,
    y: 158,
    icone: Utensils,
  },
  {
    id: 'nuit',
    titre: 'Étape du soir',
    texte: 'Le lieu de nuit choisi par les adultes, visible dans le voyage de la famille.',
    x: 318,
    y: 196,
    icone: Tent,
  },
  {
    id: 'arrivee',
    titre: 'Arrivée',
    texte: 'La fin de l’étape, puis le carnet de voyage garde le souvenir en V2.',
    x: 438,
    y: 78,
    icone: MapPin,
  },
];

export function GpsDemo({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(etapes[1]);
  const Icone = active.icone;

  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e2d5bd] bg-[#f7f1e5] px-5 py-4">
        <span className="rounded-full bg-[#e9b44c] px-3 py-1 text-sm font-extrabold text-[#14231d]">V2</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-bold text-[#174f3a]">Carte de démonstration</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold text-[#14231d]">
          <WifiOff className="h-4 w-4" /> Hors ligne prévu
        </span>
      </div>

      <div className={compact ? 'grid gap-0 lg:grid-cols-[1.35fr_1fr]' : 'grid gap-0 lg:grid-cols-[1.5fr_1fr]'}>
        <div className="relative min-h-[320px] bg-[#eef5ef]">
          <svg viewBox="0 0 500 300" className="absolute inset-0 h-full w-full" role="img" aria-label="Carte de démonstration avec quatre étapes génériques">
            <defs>
              <pattern id="gps-grid" width="42" height="42" patternUnits="userSpaceOnUse">
                <path d="M42 0H0V42" fill="none" stroke="#d8e7dc" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="500" height="300" fill="url(#gps-grid)" />
            <path d="M-20 70 C90 35 145 105 235 82 S390 20 525 58" fill="none" stroke="#b9d8c2" strokeWidth="24" strokeLinecap="round" opacity="0.65" />
            <path d="M-15 282 C105 238 155 286 255 250 S410 205 520 238" fill="none" stroke="#efe0c8" strokeWidth="28" strokeLinecap="round" />
            <path d="M62 238 C125 205 145 178 188 158 S278 210 318 196 S405 112 438 78" fill="none" stroke="#174f3a" strokeWidth="7" strokeLinecap="round" strokeDasharray="2 14" />
            <path d="M62 238 C125 205 145 178 188 158 S278 210 318 196 S405 112 438 78" fill="none" stroke="#c75b39" strokeWidth="3" strokeLinecap="round" />
            {etapes.map((etape, index) => (
              <g key={etape.id}>
                <circle cx={etape.x} cy={etape.y} r={active.id === etape.id ? 25 : 19} fill={active.id === etape.id ? '#c75b39' : '#174f3a'} stroke="#fff" strokeWidth="5" />
                <text x={etape.x} y={etape.y + 6} textAnchor="middle" fill="#fff" fontSize="17" fontWeight="800">{index + 1}</text>
              </g>
            ))}
          </svg>
          <div className="absolute left-4 top-4 rounded-2xl bg-white/95 px-4 py-3 shadow-sm">
            <p className="flex items-center gap-2 font-extrabold text-[#14231d]"><Navigation className="h-5 w-5 text-[#174f3a]" /> Itinéraire de la famille</p>
            <p className="mt-1 text-sm text-[#5d6d63]">Exemple générique, aucune position réelle demandée.</p>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm font-extrabold uppercase tracking-wide text-[#c75b39]">GPS et étapes · V2</p>
          <h3 className="mt-2 text-2xl font-extrabold text-[#14231d]">Le voyage continue sur la carte</h3>
          <p className="mt-3 text-[#5d6d63]">
            En V2, les étapes choisies par les adultes pourront suivre la famille sur une carte,
            même sans réseau. La préparation reste le cœur disponible d’abord.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2" aria-label="Choisir une étape de démonstration">
            {etapes.map((etape, index) => (
              <button
                key={etape.id}
                type="button"
                onClick={() => setActive(etape)}
                aria-pressed={active.id === etape.id}
                className={`min-h-[52px] rounded-2xl border-2 px-3 text-left font-bold transition ${active.id === etape.id ? 'border-[#c75b39] bg-[#fbf6ea] text-[#14231d]' : 'border-[#e2d5bd] bg-white text-[#5d6d63] hover:border-[#174f3a]'}`}
              >
                {index + 1}. {etape.titre}
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-2xl bg-[#f7f1e5] p-4" aria-live="polite">
            <p className="flex items-center gap-2 font-extrabold text-[#174f3a]"><Icone className="h-5 w-5" /> {active.titre}</p>
            <p className="mt-2 text-[#5d6d63]">{active.texte}</p>
          </div>
          {!compact && (
            <ul className="mt-5 space-y-2 font-semibold text-[#14231d]">
              <li>· Étapes du voyage sur carte</li>
              <li>· Itinéraire consultable hors ligne</li>
              <li>· Activités famille autour des étapes</li>
              <li>· Aucune position publique des enfants</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const badges = [
  ['Premier départ', 'Première liste terminée en famille'],
  ['Explorateur vélo', 'Voyage à vélo préparé ensemble'],
  ['Nuit dehors', 'Première étape avec couchage extérieur'],
  ['Famille organisée', 'Chacun a pris sa part'],
];

export function TribuDemo({ compact = false }: { compact?: boolean }) {
  const [suggestion, setSuggestion] = useState('');
  const [ajoutee, setAjoutee] = useState(false);
  const [signale, setSignale] = useState(false);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#e2d5bd] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e2d5bd] bg-[#f7f1e5] px-5 py-4">
        <span className="rounded-full bg-[#c75b39] px-3 py-1 text-sm font-extrabold text-white">V3</span>
        <span className="rounded-full bg-[#dce8dd] px-3 py-1 text-sm font-bold text-[#174f3a]">Démonstration</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#efe0c8] px-3 py-1 text-sm font-bold text-[#14231d]">
          <ShieldCheck className="h-4 w-4" /> Adultes seulement visibles
        </span>
      </div>

      <div className="p-6">
        <p className="text-sm font-extrabold uppercase tracking-wide text-[#c75b39]">La tribu · V3</p>
        <h3 className="mt-2 text-2xl font-extrabold text-[#14231d]">D’autres familles sur le même chemin</h3>
        <p className="mt-3 text-[#5d6d63]">
          Plus tard, les adultes pourront repérer d’autres familles sur le même itinéraire,
          échanger des conseils et gagner des badges d’explorateur. Ce n’est pas encore disponible.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {badges.slice(0, compact ? 2 : 4).map(([nom, texte]) => (
            <article key={nom} className="rounded-2xl bg-[#f7f1e5] p-4">
              <Award className="h-7 w-7 text-[#c75b39]" />
              <h4 className="mt-2 font-extrabold text-[#14231d]">{nom}</h4>
              <p className="mt-1 text-sm text-[#5d6d63]">{texte}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-[#e2d5bd] p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#14231d]"><MessageCircle className="h-5 w-5 text-[#174f3a]" /> Commentaire exemple</p>
            <p className="mt-3 text-[#5d6d63]">« Pensez à vérifier l’eau avant la dernière montée, surtout avec des enfants. »</p>
            <p className="mt-3 text-sm font-bold text-[#174f3a]">Parent explorateur · exemple, pas un vrai témoignage</p>
            <button type="button" onClick={() => setSignale(true)} className="mt-4 min-h-[44px] rounded-xl border border-[#e2d5bd] px-4 font-bold text-[#5d6d63] hover:border-[#c75b39] hover:text-[#14231d]">
              Signaler en un geste
            </button>
            {signale && <p className="mt-2 text-sm font-semibold text-[#174f3a]" role="status">Exemple : le signalement serait envoyé à la modération.</p>}
          </article>

          <article className="rounded-2xl border border-[#e2d5bd] p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#14231d]"><Lightbulb className="h-5 w-5 text-[#c75b39]" /> Suggestion exemple</p>
            <p className="mt-3 text-[#5d6d63]">« Une aire de jeux près de l’étape du soir aide les enfants à finir la journée. »</p>
            {!compact && (
              <form
                className="mt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (suggestion.trim()) setAjoutee(true);
                }}
              >
                <label htmlFor="suggestion-tribu" className="font-bold text-[#14231d]">Essaie une suggestion</label>
                <textarea
                  id="suggestion-tribu"
                  value={suggestion}
                  onChange={(event) => { setSuggestion(event.target.value); setAjoutee(false); }}
                  placeholder="Un conseil utile pour une autre famille…" maxLength={280}
                  className="mt-2 min-h-[88px] w-full rounded-2xl border border-[#e2d5bd] p-3 text-base outline-none focus:border-[#174f3a]"
                />
                <Button type="submit" className="mt-3 min-h-[52px] rounded-2xl bg-[#174f3a] px-6 font-bold text-white hover:bg-[#0f3d2c]">Prévisualiser</Button>
                {ajoutee && <p className="mt-3 rounded-2xl bg-[#dce8dd] p-3 font-semibold text-[#174f3a]" role="status">Démonstration seulement : rien n’a été publié ni envoyé.</p>}
              </form>
            )}
          </article>
        </div>

        <div className="mt-6 rounded-2xl bg-[#efe0c8] p-5">
          <p className="flex items-center gap-2 font-extrabold text-[#14231d]"><ShieldCheck className="h-5 w-5 text-[#174f3a]" /> Les règles de la tribu</p>
          <ul className="mt-3 grid gap-2 font-semibold text-[#14231d] sm:grid-cols-2">
            <li>· Seuls les adultes apparaissent</li>
            <li>· Les profils enfants ne sont jamais visibles</li>
            <li>· Aucun contact inconnu avec les enfants</li>
            <li>· Signalement en un geste</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export function FutureLinks() {
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      <Link to="/gps-itineraire" className="rounded-3xl bg-[#dce8dd] p-6 font-bold text-[#174f3a] hover:bg-[#c9dccb]">
        <Navigation className="mb-3 h-9 w-9" /> GPS et itinéraire
        <span className="mt-1 block text-sm font-semibold text-[#14231d]">Étapes sur carte et hors ligne, prévu en V2</span>
      </Link>
      <Link to="/tribu" className="rounded-3xl bg-[#efe0c8] p-6 font-bold text-[#14231d] hover:bg-[#f5ddc4]">
        <Sparkles className="mb-3 h-9 w-9 text-[#c75b39]" /> La tribu des familles
        <span className="mt-1 block text-sm font-semibold text-[#5d6d63]">Rencontres entre adultes et badges, prévu en V3</span>
      </Link>
    </div>
  );
}
