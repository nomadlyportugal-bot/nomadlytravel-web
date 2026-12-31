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

check('vidéo originale téléphone hero', home.includes('<VideoHeroNomadly />') && home.includes('/videos/nomadly-hero-famille.mp4') && home.includes('autoPlay') && home.includes('muted') && home.includes('loop') && home.includes('playsInline') && home.includes('hero-video-poster') && !home.includes('DemoTelephoneNomadly'));
check('aucune démo HTML téléphone', !home.includes('DemoTelephoneNomadly') && !css.includes('.demo-app'));
check('vidéo calée écran tablette image Franck', css.includes('left:50%') && css.includes('top:40%') && css.includes('width:34%') && css.includes('height:52%') && css.includes('z-index:1') && css.includes('.hero-image-transparente') && css.includes('z-index:2') && css.includes('pointer-events:none') && home.indexOf('<VideoHeroNomadly />') < home.indexOf('hero-image-transparente') && css.includes('border-radius:12px'));
check('image Franck nouveau nom anti-cache', home.includes('/images/hero-famille-tablette-franck4.webp') && !home.includes('/images/hero-scene-famille.webp'));
check('mouvement réduit respecté', css.includes('prefers-reduced-motion: reduce'));
check('bouton pause vidéo accessible', home.includes('Mettre la vidéo Nomadly en pause') && home.includes('aria-pressed={pause}'));
check('poster secours vidéo', home.includes('onError') && home.includes('/images/hero-video-poster.webp'));
check('cadrage vidéo iPad', css.includes('.hero-tablette') && css.includes('object-fit:contain') && css.includes('aspect-ratio:1672/630'));
check('vidéo originale jamais retirée', home.includes('/videos/nomadly-hero-famille.mp4?v=20261222-corrige'));
check('build décode la vidéo hors bundle', vite.includes('nomadly-hero-famille.mp4') && vite.includes('videoHeroFamilleBase64'));
check('service worker laisse passer les plages vidéo', vite.includes("u.pathname.startsWith('/videos/')"));
check('fichier vidéo MP4 valide', video.subarray(4, 8).toString() === 'ftyp');
check('poids web contenu', video.length > 1_000_000 && video.length < 2_200_000);

if (existsSync('dist/videos/nomadly-hero-famille.mp4')) {
  check('vidéo émise dans dist', statSync('dist/videos/nomadly-hero-famille.mp4').size === video.length);
}

if (!ok) process.exit(1);
console.log(`Vidéo hero : ${video.length} octets`);
