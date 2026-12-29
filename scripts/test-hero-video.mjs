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

check('vidéo hero à la place du défilé image', home.includes('<VideoHeroNomadly />') && !home.includes('<DuoExplorateurNoma'));
check('autoplay muet boucle inline', home.includes('autoPlay muted') && home.includes('muted') && home.includes('loop') && home.includes('playsInline'));
check('preload metadata lecture fiable', home.includes('preload="metadata"') && home.includes('onCanPlay'));
check('poster plein cadre interface', home.includes("posterHero = '/images/hero-video-poster.webp'") && home.includes('poster={posterHero}') && vite.includes('/images/hero-video-poster.webp'));
check('mouvement réduit et économie données respectés', home.includes('prefers-reduced-motion: reduce') && home.includes('saveData'));
check('bouton pause lecture accessible', home.includes('Mettre la vidéo Nomadly en pause') && home.includes('aria-pressed={enLecture}'));
check('fallback image si erreur vidéo', home.includes('onError={() => setErreur(true)}') && home.includes('Liste Nomadly Qui prend quoi'));
check('cadrage centre mobile', css.includes('.hero-phone-screen') && css.includes('object-fit: cover') && css.includes('matrix3d'));
check('source MP4 publique versionnée', home.includes('/videos/nomadly-hero-famille.mp4?v=20261222-corrige'));
check('build décode la vidéo hors bundle', vite.includes('nomadly-hero-famille.mp4') && vite.includes('videoHeroFamilleBase64'));
check('service worker laisse passer les plages vidéo', vite.includes("u.pathname.startsWith('/videos/')"));
check('fichier vidéo MP4 valide', video.subarray(4, 8).toString() === 'ftyp');
check('poids web contenu', video.length > 1_000_000 && video.length < 2_200_000);

if (existsSync('dist/videos/nomadly-hero-famille.mp4')) {
  check('vidéo émise dans dist', statSync('dist/videos/nomadly-hero-famille.mp4').size === video.length);
}

if (!ok) process.exit(1);
console.log(`Vidéo hero : ${video.length} octets`);
