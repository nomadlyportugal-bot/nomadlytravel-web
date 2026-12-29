import { readFileSync, existsSync, statSync } from 'node:fs';

let ok = true;
const check = (nom, condition) => {
  console.log(`${condition ? 'OK' : 'ÉCHEC'} ${nom}`);
  if (!condition) ok = false;
};

const home = readFileSync('src/pages/Home.tsx', 'utf8');
const css = readFileSync('src/index.css', 'utf8');
const vite = readFileSync('vite.config.ts', 'utf8');
const sourceVideo = readFileSync('src/assets/videoHero.ts', 'utf8');
const correspondance = sourceVideo.match(/export const videoHeroFamilleBase64 = '([^']+)';/);
const video = correspondance ? Buffer.from(correspondance[1], 'base64') : Buffer.alloc(0);

check('démo téléphone hero', home.includes('<DemoTelephoneNomadly />') && home.includes('Passeports') && home.includes('Papa'));
check('démo boucle 7s', css.includes('7s infinite'));
check('compteur démo', home.includes('1 sur 3 prêts'));
check('inclinaison téléphone', css.includes('matrix3d'));
check('mouvement réduit respecté', css.includes('prefers-reduced-motion: reduce'));
check('bouton pause démo accessible', home.includes('Mettre la démo Nomadly en pause') && home.includes('aria-pressed={pause}'));
check('état final mouvement réduit', css.includes('.demo-count-2{opacity:1!important'));
check('cadrage centre mobile', css.includes('.hero-phone-screen') && css.includes('object-fit: cover') && css.includes('matrix3d'));
check('ancienne vidéo retirée hero', !home.includes('/videos/nomadly-hero-famille.mp4'));
check('build décode la vidéo hors bundle', vite.includes('nomadly-hero-famille.mp4') && vite.includes('videoHeroFamilleBase64'));
check('service worker laisse passer les plages vidéo', vite.includes("u.pathname.startsWith('/videos/')"));
check('fichier vidéo MP4 valide', video.subarray(4, 8).toString() === 'ftyp');
check('poids web contenu', video.length > 1_000_000 && video.length < 2_200_000);

if (existsSync('dist/videos/nomadly-hero-famille.mp4')) {
  check('vidéo émise dans dist', statSync('dist/videos/nomadly-hero-famille.mp4').size === video.length);
}

if (!ok) process.exit(1);
console.log(`Vidéo hero : ${video.length} octets`);
