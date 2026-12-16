import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: '/', // Utilise des chemins absolus pour éviter les erreurs sur les sous-pages SPA
  build: {
    outDir: "dist", // Dossier de sortie standard pour Vite
    sourcemap: true, // Utile pour le debug
    emptyOutDir: true, // Nettoie le dossier dist avant le build
    rollupOptions: {
      output: {
        manualChunks: {
          // React core — no circular deps, safe to isolate
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Animation — completely standalone
          'vendor-motion': ['framer-motion'],
          // Internationalization — standalone
          'vendor-i18n': ['i18next', 'react-i18next'],
          // Date utilities — standalone
          'vendor-dates': ['date-fns'],
        },
      },
    },
  },
  define: {
    'import.meta.env.VITE_SUPABASE_PROJECT_ID': JSON.stringify('kgbhugupimefusruyydl'),
    'process.env.VITE_SUPABASE_PROJECT_ID': JSON.stringify('kgbhugupimefusruyydl'),
  },
  server: {
    host: "::",
    port: 5173,
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
