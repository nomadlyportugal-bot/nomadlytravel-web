import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { SEO_ROUTES, REDIRECTIONS_ANCIENNES, SITE_URL, OG_IMAGE, urlCanonique } from "./src/data/seo";
import { FAQ } from "./src/data/content";
import { ogNomadlyPng, icon192Png, icon512Png } from "./src/assets/generatedImages";

const echapper = (texte: string) => texte.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kebab = (nom: string) => nom.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

function donneesStructurees(pathname: string) {
  const graphe: unknown[] = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Nomadly",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon-512.png`,
      email: "bonjour@nomadlytravel.com",
      founder: [
        { "@type": "Person", name: "Franck Salomon" },
        { "@type": "Person", name: "Bruno Dos Santos" },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Nomadly",
      url: `${SITE_URL}/`,
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#application`,
      name: "Nomadly",
      url: `${SITE_URL}/`,
      applicationCategory: "TravelApplication",
      operatingSystem: "Web",
      inLanguage: "fr-FR",
      description: "La checklist complète de ton voyage, simple à répartir, avec budget, rappels, étapes, carnet et missions Noma en famille.",
      image: OG_IMAGE,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ];
  if (pathname === "/") {
    graphe.push({
      "@type": "FAQPage",
      mainEntity: FAQ.slice(0, 4).map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.r },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graphe };
}

function htmlRoute(base: string, route: (typeof SEO_ROUTES)[number]) {
  const canonique = urlCanonique(route.path);
  const titre = echapper(route.title);
  const description = echapper(route.description);
  let html = base
    .replace(/<title>.*?<\/title>/, `<title>${titre}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${titre}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonique}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${titre}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`)
    .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${route.index ? "index,follow" : "noindex,nofollow"}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonique}" />`);
  const preload = route.path === "/"
    ? '<link rel="preload" as="image" href="/images/hero-video-poster.webp" fetchpriority="high" />'
    : route.path === "/espace-enfant"
      ? '<link rel="preload" as="image" href="/images/noma-compagnon.webp" fetchpriority="high" />'
      : "";
  const jsonLd = route.index
    ? `<script type="application/ld+json">${JSON.stringify(donneesStructurees(route.path)).replace(/</g, "\\u003c")}</script>`
    : "";
  html = html.replace("</head>", `${preload}${jsonLd}</head>`);
  const contenuStatique = `<main style="max-width:72rem;margin:0 auto;padding:3rem 1rem;font-family:system-ui,sans-serif;color:#14231d"><p style="font-weight:800;color:#174f3a">Nomadly</p><h1 style="font-size:clamp(2rem,6vw,4rem);line-height:1.05">${echapper(route.heading)}</h1><p style="max-width:44rem;font-size:1.125rem;line-height:1.7">${echapper(route.summary)}</p><p><a href="/preparer" style="display:inline-block;border-radius:999px;background:#174f3a;color:#f7f1e5;padding:1rem 1.75rem;font-weight:800;text-decoration:none">Préparer notre voyage</a></p></main>`;
  return html.replace(/<div id="root">.*?<\/div>/s, `<div id="root">${contenuStatique}</div>`);
}

function htmlRedirection(cible: string) {
  const url = urlCanonique(cible);
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8" /><title>Nomadly</title><meta name="robots" content="noindex,follow" /><link rel="canonical" href="${url}" /><meta http-equiv="refresh" content="0; url=${cible}" /></head><body><p>Cette page a déménagé : <a href="${cible}">continuer sur Nomadly</a>.</p><script>location.replace(${JSON.stringify(cible)});</script></body></html>`;
}

const pluginNomadly = {
  name: "nomadly-seo-pwa-reel",
  enforce: "post" as const,
  closeBundle() {
    const dist = path.resolve(__dirname, "dist");
    const indexPath = path.join(dist, "index.html");
    if (!fs.existsSync(indexPath)) return;
    for (const ancien of [".htaccess", "offline.html", "placeholder.svg", "sitemap-dynamic.php", "test.txt", "favicon.ico", "game", "images"]) {
      fs.rmSync(path.join(dist, ancien), { recursive: true, force: true });
    }
    const sourceImages = fs.readFileSync(path.resolve(__dirname, "src/assets/images.ts"), "utf8");
    const dossierImages = path.join(dist, "images");
    fs.mkdirSync(dossierImages, { recursive: true });
    const images: string[] = [];
    for (const correspondance of sourceImages.matchAll(/export const (\w+) = 'data:image\/webp;base64,([^']+)';/g)) {
      const fichier = `${kebab(correspondance[1])}.webp`;
      fs.writeFileSync(path.join(dossierImages, fichier), Buffer.from(correspondance[2], "base64"));
      images.push(`/images/${fichier}`);
    }
    const sourceVideoHero = fs.readFileSync(path.resolve(__dirname, "src/assets/videoHero.ts"), "utf8");
    const correspondanceVideo = sourceVideoHero.match(/export const videoHeroFamilleBase64 = '([^']+)';/);
    if (!correspondanceVideo) throw new Error("Vidéo hero Nomadly introuvable dans src/assets/videoHero.ts");
    const dossierVideos = path.join(dist, "videos");
    fs.mkdirSync(dossierVideos, { recursive: true });
    fs.writeFileSync(path.join(dossierVideos, "nomadly-hero-famille.mp4"), Buffer.from(correspondanceVideo[1], "base64"));
    fs.writeFileSync(path.join(dist, "og-nomadly.png"), Buffer.from(ogNomadlyPng, "base64"));
    fs.writeFileSync(path.join(dist, "icon-192.png"), Buffer.from(icon192Png, "base64"));
    fs.writeFileSync(path.join(dist, "icon-512.png"), Buffer.from(icon512Png, "base64"));
    fs.copyFileSync(path.join(dist, "manifest.webmanifest"), path.join(dist, "manifest.json"));
    const base = fs.readFileSync(indexPath, "utf8");
    for (const route of SEO_ROUTES) {
      const html = htmlRoute(base, route);
      if (route.path === "/") fs.writeFileSync(indexPath, html);
      else {
        const dossier = path.join(dist, route.path);
        fs.mkdirSync(dossier, { recursive: true });
        fs.writeFileSync(path.join(dossier, "index.html"), html);
      }
    }
    for (const [ancien, cible] of Object.entries(REDIRECTIONS_ANCIENNES)) {
      const dossier = path.join(dist, ancien);
      fs.mkdirSync(dossier, { recursive: true });
      fs.writeFileSync(path.join(dossier, "index.html"), htmlRedirection(cible));
    }
    const route404 = {
      path: "/404",
      title: "Page introuvable · Nomadly",
      description: "Cette page Nomadly n’existe pas. Prépare ton voyage depuis l’accueil.",
      heading: "Cette page n’existe pas.",
      summary: "Le lien a peut-être changé. Reviens à l’accueil ou prépare directement ton voyage.",
      index: false,
    };
    fs.writeFileSync(path.join(dist, "404.html"), htmlRoute(base, route404));
    const urls = SEO_ROUTES.filter((route) => route.index)
      .map((route) => `  <url><loc>${urlCanonique(route.path)}</loc></url>`)
      .join("\n");
    fs.writeFileSync(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    fs.writeFileSync(path.join(dist, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + SITE_URL + "/sitemap.xml\n");
    const assetsDir = path.join(dist, "assets");
    const assets = fs.existsSync(assetsDir)
      ? fs.readdirSync(assetsDir).filter((f) => /^(index|react|icones)-.*\.(js|css)$/.test(f)).map((f) => `/assets/${f}`)
      : [];
    const shell = ["/", "/index.html", "/preparer/", "/espace-enfant/", "/manifest.webmanifest", "/favicon.png", "/icon.svg", "/icon-192.png", "/icon-512.png", "/images/hero-video-poster.webp", "/images/noma-compagnon.webp", ...assets];
    const version = crypto.createHash("sha256").update(shell.join("|") + images.join("|") + correspondanceVideo[1].length + correspondanceVideo[1].slice(0, 64)).digest("hex").slice(0, 12);
    const sw = `const CACHE='nomadly-reel-${version}';const SHELL=${JSON.stringify(shell)};`
      + "self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});"
      + "self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});"
      + "self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/videos/'))return;"
      + "if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put('/index.html',c));}return r;}).catch(()=>caches.match(e.request).then(c=>c||caches.match('/index.html'))));return;}"
      + "e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(CACHE).then(k=>k.put(e.request,x));}return r;})))});";
    fs.writeFileSync(path.join(dist, "sw.js"), sw);
  },
};

export default defineConfig(({ mode }) => ({
  server: { host: "::", port: 8080 },
  plugins: [react(), pluginNomadly],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") }, dedupe: ['react', 'react-dom'] },
  define: { 'process.env': {} },
  build: {
    sourcemap: false,
    modulePreload: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) return 'react';
          if (id.includes('node_modules/lucide-react')) return 'icones';
          return undefined;
        },
      },
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
        warn(warning);
      }
    }
  },
  optimizeDeps: {
    esbuildOptions: { target: 'esnext' },
    include: ['react', 'react-dom', 'react-router-dom', 'lucide-react']
  }
}));
