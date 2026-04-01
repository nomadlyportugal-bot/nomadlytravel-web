import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: './', // Utilise des chemins relatifs pour fonctionner dans n'importe quel dossier OVH
  build: {
    outDir: "dist", // Dossier de sortie standard pour Vite
    sourcemap: true, // Utile pour le debug
    emptyOutDir: true, // Nettoie le dossier dist avant le build
  },
  define: {
    'import.meta.env.VITE_SUPABASE_PROJECT_ID': JSON.stringify('wmhmqxevbkdzvujauonr'),
    'process.env.VITE_SUPABASE_PROJECT_ID': JSON.stringify('wmhmqxevbkdzvujauonr'),
  },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
