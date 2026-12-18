import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
const out = join(mkdtempSync(join(tmpdir(), 'reel-')), 'reel.mjs');
buildSync({ entryPoints: ['src/data/reel.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
const { rappelsVoyage, fichierCalendrier, lienCarte, lienItineraire, libelleMeteoCode, progressionExplorateur } = await import(out);
let echecs = 0;
const check = (nom, cond) => { console.log(`${cond ? 'OK ' : 'ÉCHEC'} ${nom}`); if (!cond) echecs++; };
const etapes = [
  { id: 'e1', nom: 'Faro', type: 'etape', date: '2027-07-04', note: '', faite: false },
  { id: 'e2', nom: 'Tavira', type: 'nuit', date: '2027-07-06', note: '', faite: true },
];
const rappels = rappelsVoyage('Algarve', '2027-07-03', '2027-07-09', etapes);
check('rappels J-21 J-3 veille départ étape retour', rappels.map((r) => r.id).join(',') === 'j-21,j-3,veille,depart,etape-e1,retour');
check('étape faite sans rappel', !rappels.some((r) => r.id === 'etape-e2'));
const ics = fichierCalendrier(rappels);
check('calendrier ICS réel', ics.includes('BEGIN:VCALENDAR') && ics.includes('DTSTART;VALUE=DATE:20270612') && ics.includes('SUMMARY:Nomadly'));
check('lien carte lieu encodé', lienCarte('Faro, Portugal').includes('openstreetmap.org/search?query=Faro%2C%20Portugal'));
const itineraire = lienItineraire(['Quarteira','Faro','Tavira'], 'velo');
check('itinéraire vélo étapes réelles', itineraire.includes('google.com/maps/dir/') && itineraire.includes('travelmode=bicycling') && itineraire.includes('waypoints=Faro') && itineraire.includes('destination=Tavira'));
check('libellé météo', libelleMeteoCode(61) === 'pluie');
const sw = readFileSync('public/sw.js', 'utf8');
check('hors ligne même origine seulement', sw.includes('url.origin !== self.location.origin') && sw.includes("caches.match('/index.html')"));
const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
check('manifest installable', manifest.name === 'Nomadly' && manifest.display === 'standalone' && manifest.start_url === '/');
check('progression patchs niveau réels', progressionExplorateur(6).niveau === 'Explorateur confirmé' && progressionExplorateur(6).patchs.join(',') === 'Patch étoile,Patch cœur,Patch palmier');
if (echecs) process.exit(1);
