import { useEffect, useRef, useState } from 'react';
import type { UniversId } from '@/data/content';
import { ASSETS, EXPLORATEURS, imageExplorateur, useExplorateurPartage, type ExplorateurId } from './Brand';

/**
 * Scène 3D de l'espace enfant, reprise du code Mission Sac de Franck
 * (ancien site statique equipement.html : diorama Three.js procédural,
 * buildBike / buildVan / buildGeneric rando / person), portée en composant
 * React propre. Three.js est chargé en lazy, uniquement sur cette page.
 * Aucun GLB lourd chargé : visitorboy/visitorgirl font 19-20 Mo, noma.glb
 * 1,67 Mo, trop lourds pour le web mobile. Fallback image si WebGL absent.
 */
// Le personnage 3D suit le choix de l'enfant : peau, cheveux et tenue
// reprennent les couleurs de l'explorateur choisi, en léger procédural.
const STYLES: Record<ExplorateurId, { peau: string; cheveux: string; tenue: string; chapeau: string; boules?: boolean; queue?: boolean }> = {
  'garcon-brun': { peau: '#f2c19b', cheveux: '#5a3a22', tenue: '#7a8455', chapeau: '#d9c39a' },
  'fille-brune': { peau: '#c98d64', cheveux: '#3a2417', tenue: '#c75b39', chapeau: '#d9c39a', boules: true },
  'fille-blonde': { peau: '#f6cfae', cheveux: '#e8c96a', tenue: '#1f6f94', chapeau: '#d9c39a', queue: true },
  'garcon-noir': { peau: '#8a5638', cheveux: '#1c1410', tenue: '#7a8455', chapeau: '#d9c39a' },
};
export default function SceneEnfant3D({ univers }: { univers: UniversId }) {
  const { explorateur, ageEnfant } = useExplorateurPartage();
  const choisi = EXPLORATEURS.find((e) => e.id === explorateur) ?? EXPLORATEURS[0];
  const hostRef = useRef<HTMLDivElement>(null);
  const [pret, setPret] = useState(false);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    let annule = false;
    let nettoyer = () => {};
    (async () => {
      try {
        const T = await import('three');
        const host = hostRef.current;
        if (annule || !host) return;
        const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const scene = new T.Scene();
        scene.background = new T.Color('#f7f1e5');
        scene.fog = new T.Fog('#f7f1e5', 30, 78);
        const cam = new T.PerspectiveCamera(38, host.clientWidth / (host.clientHeight || 380), 0.5, 400);
        const R = new T.WebGLRenderer({ antialias: true });
        R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        R.shadowMap.enabled = true;
        R.shadowMap.type = T.PCFSoftShadowMap;
        host.appendChild(R.domElement);
        R.domElement.style.width = '100%';
        R.domElement.style.height = '100%';
        R.domElement.style.display = 'block';
        R.domElement.style.touchAction = 'none';

        scene.add(new T.HemisphereLight('#fff8e8', '#41616d', 0.95));
        const dir = new T.DirectionalLight('#fff0cf', 1.6);
        dir.position.set(10, 18, 9);
        dir.castShadow = true;
        dir.shadow.mapSize.set(1024, 1024);
        dir.shadow.camera.left = -14; dir.shadow.camera.right = 14;
        dir.shadow.camera.top = 14; dir.shadow.camera.bottom = -14;
        scene.add(dir);

        type Mat = InstanceType<typeof T.MeshStandardMaterial>;
        type Groupe = InstanceType<typeof T.Group>;
        const mat = (color: string, rough = 0.72) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02, flatShading: true });
        const smooth = (color: string, rough = 0.55) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 });
        function mesh(geo: InstanceType<typeof T.BufferGeometry>, material: Mat, x = 0, y = 0, z = 0, parent?: Groupe) {
          const m = new T.Mesh(geo, material);
          m.position.set(x, y, z);
          m.castShadow = true; m.receiveShadow = true;
          parent?.add(m);
          return m;
        }
        function tube(parent: Groupe, a: number[], b: number[], r: number, material: Mat) {
          const va = new T.Vector3(a[0], a[1], a[2]);
          const vb = new T.Vector3(b[0], b[1], b[2]);
          const m = mesh(new T.CylinderGeometry(r, r, va.distanceTo(vb), 10), material, 0, 0, 0, parent);
          m.position.copy(va).add(vb).multiplyScalar(0.5);
          m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
          return m;
        }
        function roundedBox(parent: Groupe, w: number, h: number, d: number, r: number, material: Mat, x: number, y: number, z: number) {
          const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
          mesh(new T.BoxGeometry(w, Math.max(0.01, h - r * 2), d), material, 0, 0, 0, g);
          mesh(new T.BoxGeometry(Math.max(0.01, w - r * 2), h, d), material, 0, 0, 0, g);
          mesh(new T.BoxGeometry(w, h, Math.max(0.01, d - r * 2)), material, 0, 0, 0, g);
          ([[-1, -1], [-1, 1], [1, -1], [1, 1]] as const).forEach(([sx, sz]) => {
            mesh(new T.CylinderGeometry(r, r, Math.max(0.01, h - r * 2), 10), material, sx * (w / 2 - r), 0, sz * (d / 2 - r), g);
            mesh(new T.SphereGeometry(r, 10, 8), material, sx * (w / 2 - r), h / 2 - r, sz * (d / 2 - r), g);
            mesh(new T.SphereGeometry(r, 10, 8), material, sx * (w / 2 - r), -h / 2 + r, sz * (d / 2 - r), g);
          });
          return g;
        }

        // Île et décor, repris du diorama d'origine
        const island = new T.Group(); scene.add(island);
        const floor = mesh(new T.CylinderGeometry(15.5, 13.8, 1.15, 64), mat('#78969e', 0.95), 0, -0.58, 0, island);
        floor.castShadow = false;
        const meadow = mesh(new T.CylinderGeometry(15.15, 15.35, 0.22, 64), mat('#7fae8b', 0.95), 0, 0.02, 0, island);
        meadow.castShadow = false;
        const path = mesh(new T.BoxGeometry(3.2, 0.08, 25), mat('#d9c49a', 0.95), 0, 0.16, 0, island);
        path.rotation.y = 0.18; path.castShadow = false;
        const decor = new T.Group(); scene.add(decor);
        function mountain(x: number, z: number, h: number, r: number) {
          const g = new T.Group(); g.position.set(x, 0, z); decor.add(g);
          mesh(new T.ConeGeometry(r, h, 7), mat('#5d7d8c', 0.95), 0, h / 2, 0, g);
          mesh(new T.ConeGeometry(r * 0.34, h * 0.34, 7), smooth('#ffffff', 0.85), 0, h * 0.83, 0, g);
        }
        mountain(-10.5, -8.5, 6.8, 4.4); mountain(10.8, -9.2, 7.6, 4.9); mountain(0, -13, 5.4, 4.2);
        function tree(x: number, z: number, s = 1) {
          const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); decor.add(g);
          mesh(new T.CylinderGeometry(0.13, 0.2, 1.15, 8), mat('#6b4a35', 0.9), 0, 0.55, 0, g);
          mesh(new T.ConeGeometry(0.85, 1.65, 9), mat('#2d6a4f', 0.9), 0, 1.55, 0, g);
          mesh(new T.ConeGeometry(0.62, 1.25, 9), mat('#3b8262', 0.9), 0, 2.35, 0, g);
          mesh(new T.ConeGeometry(0.38, 0.85, 9), mat('#55a06f', 0.9), 0, 3.0, 0, g);
        }
        ([[-7.8, -4.8, 1.15], [-9.2, 0.8, 0.9], [8.1, -4.5, 1.1], [9.4, 1.4, 0.85], [-6.4, 5.8, 0.72], [6.8, 5.6, 0.75]] as const)
          .forEach(([x, z, s]) => tree(x, z, s));
        function cloud(x: number, y: number, z: number, s: number) {
          const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); decor.add(g);
          const cm = smooth('#ffffff', 0.95);
          ([[0, 0, 0, 1], [0.95, -0.08, 0, 0.72], [-0.9, -0.1, 0, 0.66], [0.25, 0.32, 0, 0.62]] as const).forEach(([cx, cy, cz, r]) => {
            const m = mesh(new T.SphereGeometry(r, 18, 12), cm, cx, cy, cz, g);
            m.scale.y = 0.55; m.castShadow = false;
          });
          return g;
        }
        const clouds = [cloud(-8, 8.4, -10, 1.15), cloud(7.5, 9.3, -11, 1.35), cloud(0, 10.4, -14, 0.95)];

        const subject = new T.Group();
        subject.position.set(0, 0.12, 0);
        scene.add(subject);

        function wheel(parent: Groupe, x: number, y: number, z: number, r = 1.18) {
          const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
          const tire = mesh(new T.TorusGeometry(r, 0.105, 14, 48), smooth('#17252b', 0.82), 0, 0, 0, g);
          tire.rotation.y = Math.PI / 2;
          const rim = mesh(new T.TorusGeometry(r - 0.13, 0.035, 8, 44), smooth('#d7e1e3', 0.32), 0, 0, 0, g);
          rim.rotation.y = Math.PI / 2;
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            tube(g, [0, 0, 0], [0, Math.sin(a) * (r - 0.15), Math.cos(a) * (r - 0.15)], 0.012, smooth('#c9d6d8', 0.35));
          }
          const hub = mesh(new T.CylinderGeometry(0.11, 0.11, 0.24, 14), smooth('#8fa4aa', 0.3), 0, 0, 0, g);
          hub.rotation.z = Math.PI / 2;
        }

        function buildBike() {
          const frame = smooth('#2d6a4f', 0.38);
          const dark = smooth('#17252b', 0.62);
          const metal = smooth('#aebfc3', 0.3);
          wheel(subject, 0, 1.2, -1.72); wheel(subject, 0, 1.2, 1.72);
          tube(subject, [0, 1.2, -1.72], [0, 2.48, -0.72], 0.075, frame);
          tube(subject, [0, 2.48, -0.72], [0, 1.22, 0.02], 0.08, frame);
          tube(subject, [0, 1.22, 0.02], [0, 1.2, -1.72], 0.065, frame);
          tube(subject, [0, 2.48, -0.72], [0, 2.58, 1.05], 0.08, frame);
          tube(subject, [0, 1.22, 0.02], [0, 2.58, 1.05], 0.085, frame);
          tube(subject, [0, 2.58, 1.05], [0, 1.2, 1.72], 0.07, frame);
          tube(subject, [0, 2.58, 1.05], [0, 2.92, 1.18], 0.055, metal);
          tube(subject, [-0.58, 2.94, 1.18], [0.58, 2.94, 1.18], 0.045, dark);
          tube(subject, [0, 2.48, -0.72], [0, 2.86, -0.82], 0.05, metal);
          roundedBox(subject, 0.42, 0.16, 0.82, 0.07, smooth('#5b3a2a', 0.72), 0, 2.96, -0.88);
          [-0.62, 0.62].forEach((x) => {
            const bag = roundedBox(subject, 0.48, 1.05, 1.05, 0.16, smooth(x < 0 ? '#e8a23d' : '#d9822b', 0.68), x, 1.18, -1.62);
            roundedBox(bag, 0.52, 0.18, 0.78, 0.07, smooth('#8a5424', 0.7), 0, 0.46, 0);
          });
          const roll = mesh(new T.CylinderGeometry(0.34, 0.34, 1.05, 18), smooth('#2d6a4f', 0.72), 0, 2.02, -1.62, subject);
          roll.rotation.z = Math.PI / 2;
          const bottle = mesh(new T.CylinderGeometry(0.16, 0.18, 0.72, 16), smooth('#1f6f94', 0.42), 0.22, 1.72, 0.48, subject);
          bottle.rotation.x = 0.72;
          subject.rotation.y = -0.32;
        }

        function buildVan() {
          const body = smooth('#f7f3ea', 0.42);
          const glass = smooth('#173f52', 0.18);
          const dark = smooth('#17252b', 0.7);
          roundedBox(subject, 3.1, 2.65, 5.4, 0.28, body, 0, 1.92, -0.55);
          roundedBox(subject, 3.0, 1.75, 1.65, 0.24, body, 0, 1.45, 2.75);
          const windshield = roundedBox(subject, 2.55, 1.05, 0.12, 0.08, glass, 0, 1.86, 3.58);
          windshield.rotation.x = -0.12;
          [-1.58, 1.58].forEach((x) => {
            roundedBox(subject, 0.08, 0.85, 1.55, 0.05, glass, x, 2.35, -1.45);
            roundedBox(subject, 0.08, 0.72, 1.05, 0.05, glass, x, 2.28, 0.65);
            roundedBox(subject, 0.08, 0.16, 5.6, 0.04, smooth('#c75b39', 0.5), x, 1.05, 0.15);
          });
          roundedBox(subject, 2.15, 0.18, 2.6, 0.07, smooth('#1f6f94', 0.35), 0, 3.36, -0.75);
          ([[-1.45, 2.25], [1.45, 2.25], [-1.45, -2.15], [1.45, -2.15]] as const).forEach(([x, z]) => {
            const w = mesh(new T.CylinderGeometry(0.68, 0.68, 0.42, 28), dark, x, 0.68, z, subject);
            w.rotation.z = Math.PI / 2;
            const hub = mesh(new T.CylinderGeometry(0.3, 0.3, 0.45, 20), smooth('#c8d4d6', 0.3), x, 0.68, z, subject);
            hub.rotation.z = Math.PI / 2;
          });
          [-1.05, 1.05].forEach((x) => roundedBox(subject, 0.48, 0.22, 0.1, 0.05, smooth('#ffe6a3', 0.3), x, 1.18, 3.62));
          roundedBox(subject, 2.9, 0.34, 0.18, 0.07, dark, 0, 0.72, 3.62);
          const awning = roundedBox(subject, 2.4, 0.1, 3.4, 0.04, smooth('#e8a23d', 0.75), 3.0, 3.0, -0.5);
          awning.rotation.z = -0.1;
          tube(subject, [4.12, 0, -2.05], [4.12, 2.85, -2.05], 0.035, smooth('#8fa4aa', 0.35));
          tube(subject, [4.12, 0, 1.05], [4.12, 2.85, 1.05], 0.035, smooth('#8fa4aa', 0.35));
          subject.rotation.y = -0.42;
        }

        function buildRando() {
          const tent = mesh(new T.ConeGeometry(2.15, 2.25, 4), smooth('#e8873a', 0.72), 0, 1.12, 0, subject);
          tent.rotation.y = Math.PI / 4; tent.scale.z = 1.35;
          const door = mesh(new T.ConeGeometry(0.78, 1.35, 3), smooth('#173f52', 0.65), 0, 0.68, 1.55, subject);
          door.rotation.y = Math.PI;
          tube(subject, [0, 2.25, 0], [0, 3.0, 0], 0.035, smooth('#8fa4aa', 0.35));
          roundedBox(subject, 0.72, 0.38, 0.04, 0.02, smooth('#c75b39', 0.6), 0.38, 2.82, 0);
          subject.rotation.y = -0.38;
        }

        // Personnage explorateur, repris de person() du code d'origine
        function person(x: number, z: number, i: number) {
          const g = new T.Group();
          g.position.set(x, 0.12, z);
          g.rotation.y = Math.atan2(-x, -z);
          scene.add(g);
          const style = i === 0 ? STYLES[explorateur] : null;
          const colors = ['#2d6a4f', '#1f6f94', '#c75b39', '#e8a23d'];
          const cloth = smooth(style ? style.tenue : colors[i % colors.length], 0.68);
          const skin = smooth(style ? style.peau : (i % 2 ? '#c98d64' : '#f2c19b'), 0.65);
          [-0.17, 0.17].forEach((lx) => {
            tube(g, [lx, 0.08, 0], [lx, 0.82, 0], 0.11, smooth('#263f4a', 0.7));
            roundedBox(g, 0.24, 0.13, 0.42, 0.05, smooth('#f4f7f6', 0.6), lx, 0.07, 0.1);
          });
          roundedBox(g, 0.68, 0.92, 0.42, 0.16, cloth, 0, 1.24, 0);
          tube(g, [-0.38, 1.55, 0], [-0.62, 0.92, 0.08], 0.1, cloth);
          tube(g, [0.38, 1.55, 0], [0.62, 0.92, 0.08], 0.1, cloth);
          mesh(new T.SphereGeometry(0.34, 20, 16), skin, 0, 2.02, 0, g);
          if (style) {
            const hair = smooth(style.cheveux, 0.8);
            const chevelure = mesh(new T.SphereGeometry(0.355, 20, 12, 0, Math.PI * 2, 0, Math.PI / 1.7), hair, 0, 2.06, -0.03, g);
            chevelure.scale.y = 0.85;
            if (style.boules) [-0.34, 0.34].forEach((bx) => mesh(new T.SphereGeometry(0.15, 14, 12), hair, bx, 2.32, 0, g));
            if (style.queue) tube(g, [0, 2.3, -0.3], [0.08, 1.72, -0.48], 0.09, hair);
          }
          const capMat = style ? smooth(style.chapeau, 0.72) : cloth;
          const cap = mesh(new T.SphereGeometry(0.38, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), capMat, 0, 2.14, 0, g);
          cap.scale.y = 0.72;
          const bord = mesh(new T.CylinderGeometry(0.52, 0.52, 0.045, 24), capMat, 0, 2.14, 0, g);
          bord.scale.z = 0.92;
          roundedBox(g, 0.58, 0.78, 0.3, 0.13, smooth(i % 2 ? '#e8a23d' : '#f2a65a', 0.68), 0, 1.28, -0.38);
          return g;
        }

        if (univers === 'velo') buildBike();
        else if (univers === 'van') buildVan();
        else buildRando();
        const explorateur = person(3.4, 3.2, 0);
        person(-3.6, 2.6, 1);

        let angle = 0.55;
        let elevation = 0.42;
        const radius = 15.2;
        let dragging = false;
        let lastX = 0; let lastY = 0;
        let lastInteraction = 0;
        const el = R.domElement;
        const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; lastInteraction = performance.now(); el.setPointerCapture(e.pointerId); };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          angle -= (e.clientX - lastX) * 0.008;
          elevation = Math.max(0.14, Math.min(1.05, elevation + (e.clientY - lastY) * 0.005));
          lastX = e.clientX; lastY = e.clientY;
          lastInteraction = performance.now();
        };
        const onUp = () => { dragging = false; lastInteraction = performance.now(); };
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);

        const resize = () => {
          const w = host.clientWidth || 400;
          const h = host.clientHeight || 380;
          R.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
        };
        resize();
        window.addEventListener('resize', resize);

        let raf = 0;
        const clock = new T.Clock();
        const animate = () => {
          raf = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();
          if (!reduit && !dragging && performance.now() - lastInteraction > 2500) angle += 0.0016;
          if (!reduit) {
            explorateur.position.y = 0.12 + Math.abs(Math.sin(t * 2.2)) * 0.12;
            clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.12 + i) * 0.0018; });
          }
          cam.position.set(Math.sin(angle) * radius, Math.sin(elevation) * radius, Math.cos(angle) * radius);
          cam.lookAt(0, 1.4, 0);
          R.render(scene, cam);
        };
        animate();
        if (!annule) setPret(true);

        nettoyer = () => {
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', resize);
          el.removeEventListener('pointerdown', onDown);
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
          el.removeEventListener('pointercancel', onUp);
          scene.traverse((o) => {
            const m = o as InstanceType<typeof T.Mesh>;
            m.geometry?.dispose?.();
            const material = m.material as Mat | Mat[] | undefined;
            if (Array.isArray(material)) material.forEach((x) => x.dispose());
            else material?.dispose?.();
          });
          R.dispose();
          el.remove();
        };
      } catch {
        if (!annule) setEchec(true);
      }
    })();
    return () => { annule = true; nettoyer(); };
  }, [univers, explorateur]);

  if (echec) {
    return (
      <div className="flex h-[320px] items-end justify-center rounded-[2rem] bg-[#efe0c8] p-4 sm:h-[380px]" role="img" aria-label="Ton explorateur et Noma le petit crabe, prêts pour la mission">
        <img src={imageExplorateur(choisi, ageEnfant)} alt="" className="h-full object-contain" loading="lazy" />
        <img src={ASSETS.nomaCompagnon} alt="" className="-ml-6 w-32 object-contain sm:w-40" loading="lazy" />
      </div>
    );
  }
  return (
    <div className="relative">
      <div ref={hostRef} className="h-[320px] cursor-grab overflow-hidden rounded-[2rem] bg-[#efe0c8] active:cursor-grabbing sm:h-[380px]"
        role="img" aria-label="Scène 3D de ton voyage : ton véhicule, ton explorateur et le décor, fais glisser pour tourner" />
      {!pret && (
        <p className="absolute inset-0 flex items-center justify-center font-bold text-[#5d6d63]">Chargement de la scène 3D…</p>
      )}
      <p className="mt-2 text-center text-sm font-semibold text-[#5d6d63]">Fais glisser la scène 3D pour tourner autour de ton voyage.</p>
    </div>
  );
}
