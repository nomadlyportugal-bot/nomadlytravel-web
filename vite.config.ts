
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), {
    name: 'nomadly-pwa-reel', enforce: 'post',
    generateBundle(_options, bundle) {
      const assets = Object.keys(bundle).filter((f) => f.startsWith('assets/')).map((f) => `/${f}`);
      const shell = ['/', '/index.html', '/manifest.webmanifest', '/favicon.png', '/icon.svg', ...assets];
      const version = assets.join('|').length + '-' + assets.length;
      const sw = `const CACHE='nomadly-reel-${version}';const SHELL=${JSON.stringify(shell)};`
        + "self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});"
        + "self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});"
        + "self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;"
        + "if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put('/index.html',c));}return r;}).catch(()=>caches.match('/index.html')));return;}"
        + "e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(CACHE).then(k=>k.put(e.request,x));}return r;})))});";
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
      const index = bundle['index.html'];
      if (index && index.type === 'asset') this.emitFile({ type: 'asset', fileName: '404.html', source: index.source });
    },
  }],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ['react', 'react-dom'],
  },
  // Ensure proper handling of env variables
  define: {
    'process.env': {}
  },
  // Improve build error handling
  build: {
    sourcemap: false,
    modulePreload: false,
    rollupOptions: {
      onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') {
          return;
        }
        warn(warning);
      }
    }
  },
  // Optimization settings to help with module loading issues
  optimizeDeps: {
    esbuildOptions: {
      target: 'esnext',
    },
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'lucide-react',
    ]
  }
}));
