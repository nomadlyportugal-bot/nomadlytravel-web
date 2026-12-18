import type { EtapeVoyage } from './voyage';

export interface RappelVoyage { id: string; date: string; titre: string; texte: string; }
const iso = (d: Date) => d.toISOString().slice(0, 10);
const decaler = (date: string, jours: number) => {
  const d = new Date(`${date}T12:00:00`);
  if (!Number.isFinite(d.getTime())) return '';
  d.setDate(d.getDate() + jours);
  return iso(d);
};

export function rappelsVoyage(destination: string, depart: string, retour: string, etapes: EtapeVoyage[]): RappelVoyage[] {
  const rappels: RappelVoyage[] = [];
  if (depart) {
    rappels.push(
      { id: 'j-21', date: decaler(depart, -21), titre: 'Réservations et trajets', texte: `Vérifie les réservations, les billets et les étapes vers ${destination || 'ta destination'}.` },
      { id: 'j-3', date: decaler(depart, -3), titre: 'Papiers et matériel', texte: 'Papiers, moyens de paiement, révision du matériel et objets à charger.' },
      { id: 'veille', date: decaler(depart, -1), titre: 'La veille du départ', texte: 'Charge les lampes et téléphones, remplis les gourdes, prépare les affaires du premier jour.' },
      { id: 'depart', date: depart, titre: 'Départ', texte: `Départ vers ${destination || 'ta destination'} : liste Qui prend quoi et budget ouverts.` },
    );
  }
  etapes.filter((e) => e.date && !e.faite).forEach((e) => rappels.push({
    id: `etape-${e.id}`, date: e.date, titre: e.nom, texte: e.note || `${e.type} de ton itinéraire.`,
  }));
  if (retour) rappels.push({ id: 'retour', date: retour, titre: 'Retour', texte: 'Ferme le budget, range le matériel et écris le souvenir du retour dans le carnet.' });
  return rappels.filter((r) => r.date).sort((a, b) => a.date.localeCompare(b.date));
}

export function fichierCalendrier(rappels: RappelVoyage[]): string {
  const echapper = (v: string) => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const evenements = rappels.map((r) => [
    'BEGIN:VEVENT',
    `UID:${r.id}@nomadlytravel.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART;VALUE=DATE:${r.date.replace(/-/g, '')}`,
    `SUMMARY:${echapper(`Nomadly · ${r.titre}`)}`,
    `DESCRIPTION:${echapper(r.texte)}`,
    'END:VEVENT',
  ].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nomadly//Rappels voyage//FR', ...evenements, 'END:VCALENDAR'].join('\r\n');
}

export const lienCarte = (lieu: string) =>
  `https://www.openstreetmap.org/search?query=${encodeURIComponent(lieu)}`;
export const lienItineraire = (etapes: string[], mode: string) => {
  const propres = etapes.map((e) => e.trim()).filter(Boolean);
  if (!propres.length) return '';
  const travelmode = mode === 'velo' ? 'bicycling' : mode === 'rando' ? 'walking' : 'driving';
  const params = new URLSearchParams({ api: '1', travelmode, destination: propres[propres.length - 1] });
  if (propres.length > 1) {
    params.set('origin', propres[0]);
    const milieu = propres.slice(1, -1).slice(0, 9);
    if (milieu.length) params.set('waypoints', milieu.join('|'));
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
};

export interface MeteoReelle {
  lieu: string; date: string; min: number; max: number; pluie: number; vent: number; code: number;
}
export async function meteoDestination(destination: string, depart: string): Promise<MeteoReelle | null> {
  const lieu = destination.trim();
  if (!lieu || !depart) return null;
  const jours = Math.round((Date.parse(`${depart}T12:00:00`) - Date.now()) / 86400000);
  if (jours < 0 || jours > 15) return null;
  const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
  geoUrl.searchParams.set('name', lieu);
  geoUrl.searchParams.set('count', '1');
  geoUrl.searchParams.set('language', 'fr');
  geoUrl.searchParams.set('format', 'json');
  const geo = await fetch(geoUrl);
  if (!geo.ok) return null;
  const geoJson = await geo.json();
  const resultat = geoJson?.results?.[0];
  if (!resultat) return null;
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(resultat.latitude));
  url.searchParams.set('longitude', String(resultat.longitude));
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code');
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('start_date', depart);
  url.searchParams.set('end_date', depart);
  const reponse = await fetch(url);
  if (!reponse.ok) return null;
  const json = await reponse.json();
  const d = json?.daily;
  if (!d?.time?.length || d.temperature_2m_min?.[0] == null || d.temperature_2m_max?.[0] == null) return null;
  return {
    lieu: [resultat.name, resultat.country].filter(Boolean).join(', '),
    date: d.time[0], min: Math.round(d.temperature_2m_min[0]), max: Math.round(d.temperature_2m_max[0]),
    pluie: Math.round(d.precipitation_probability_max?.[0] ?? 0),
    vent: Math.round(d.wind_speed_10m_max?.[0] ?? 0), code: d.weather_code?.[0] ?? 0,
  };
}
export const libelleMeteoCode = (code: number) =>
  code === 0 ? 'ciel dégagé' : code <= 3 ? 'nuageux' : code <= 48 ? 'brouillard' :
  code <= 67 ? 'pluie' : code <= 77 ? 'neige' : code <= 82 ? 'averses' : 'orage';

export interface ProgressionExplorateur { etoiles: number; niveau: string; patchs: string[]; prochainPatch: string | null; }
export function progressionExplorateur(etoiles: number): ProgressionExplorateur {
  const seuils: [number, string][] = [[1, 'Patch étoile'], [3, 'Patch cœur'], [6, 'Patch palmier'], [10, 'Patch boussole']];
  const patchs = seuils.filter(([seuil]) => etoiles >= seuil).map(([, nom]) => nom);
  const prochain = seuils.find(([seuil]) => etoiles < seuil);
  return {
    etoiles,
    niveau: etoiles >= 10 ? 'Grand explorateur' : etoiles >= 6 ? 'Explorateur confirmé' : etoiles >= 3 ? 'Explorateur' : 'Débutant',
    patchs,
    prochainPatch: prochain ? `${prochain[1]} à ${prochain[0]} étoiles` : null,
  };
}
