import { readFileSync } from 'node:fs';
let ok=true; const check=(n,c)=>{console.log(`${c?'OK':'ÉCHEC'} ${n}`); if(!c)ok=false};
const home=readFileSync('src/pages/Home.tsx','utf8'), layout=readFileSync('src/components/Layout.tsx','utf8'), css=readFileSync('src/index.css','utf8');
check('slogan simple et sous-titre court', home.includes('Qui prend') && home.includes('Une seule liste pour toute la famille. Chacun sait ce qu’il emporte.'));
check('vidéo existante centrale', home.includes('<VideoHeroNomadly />') && home.includes('/videos/nomadly-hero-famille.mp4') && home.includes('autoPlay') && home.includes('muted') && home.includes('loop') && home.includes('playsInline') && home.includes('hero-video-poster') && !home.includes('DemoTelephoneNomadly'));
check('hero famille tablette Franck nouveau nom cache video tablette', home.includes('CompositionHero') && home.includes('/images/hero-famille-tablette-franck4.webp') && home.includes('hero-tablette') && home.includes('<VideoHeroNomadly />') && css.includes('Merienda') && css.includes('Nunito Sans') && css.includes('aspect-ratio:1672/941') && css.includes('left:51%') && css.includes('top:41%') && css.includes('width:31%') && css.includes('height:50%') && css.includes('z-index:1') && css.includes('.hero-image-transparente') && css.includes('z-index:2') && css.includes('pointer-events:none') && home.indexOf('<VideoHeroNomadly />') < home.indexOf('hero-image-transparente') && css.includes('border-radius:12px') && home.includes('height={941}'));
check('palette Nomadly conservée', ['#174f3a','#c75b39','#f7f1e5'].every(c=>home.includes(c)));
check('ordre page entière', home.indexOf('hero-page') < home.indexOf('Essaie la répartition') && home.indexOf('Essaie la répartition') < home.indexOf('Trois étapes') && home.indexOf('Trois étapes') < home.indexOf('Ton enfant prépare avec Noma') && home.indexOf('Ton enfant prépare avec Noma') < home.indexOf('Nomadly web est gratuit') && home.indexOf('Nomadly web est gratuit') < home.indexOf('Questions fréquentes'));
check('header integre logo conserve', layout.includes('<Logo2027 />') && layout.includes('bg-[#f7f1e5]/95') && !layout.includes('rounded-[1.75rem] border'));
check('animations douces réduites si demandé', css.includes('@keyframes da-rise') && css.includes('prefers-reduced-motion: reduce'));
if(!ok)process.exit(1); console.log('DA accueil OK');

check('transition ondulee demo dessous', home.includes('viewBox="0 0 1440 90"') && home.indexOf('Essaie la répartition') > home.indexOf('1440 90'));
check('arguments et tuiles retirés', !home.includes('Voyagez l’esprit léger') && !home.includes('Tout ton voyage, au même endroit') && !home.includes('<MissionNoma'));
check('aperçu enfant bouton', home.includes('Ton enfant prépare avec Noma') && home.includes('Découvrir l’Espace enfant'));
check('trois étapes', ['Crée ta liste','Répartis','Chacun coche sa part'].every(c=>home.includes(c)));
check('prix gratuit faq courte cta final', home.includes('Nomadly web est gratuit') && home.includes('FAQ.slice(0, 4)') && home.includes('CTA final'));
check('mobile cta pouce personnages entiers', home.includes('min-h-14 w-full') && !home.includes('-left-1') && !home.includes('-right-1'));
if(!ok)process.exit(1); console.log('Maquette accueil OK');
