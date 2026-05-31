/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * vite.config.js — Configurazione del build tool Vite
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Vite è il "compilatore" che trasforma JSX/JS moderno in codice eseguibile
 * dal browser. In dev fornisce un server HMR (Hot Module Replacement) ultraveloce.
 * In build produce bundle ottimizzati con tree-shaking aggressivo.
 *
 * SE VUOI CAMBIARE PORTA o configurare un PROXY al backend, è qui.
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  // Plugin React: abilita JSX, Fast Refresh in dev, ottimizzazioni in prod
  plugins: [react()],

  server: {
    // Porta del dev server. Default 5173. Se occupata, Vite ne sceglie un'altra.
    port: 5173,

    // host: true espone il server sulla rete locale (utile per testare da telefono).
    // Default: solo localhost.
    host: true,

    // PROXY (opzionale, alternativa al CORS):
    // Se decommenti, le chiamate del frontend a /api vengono inoltrate al backend
    // (così non hai problemi CORS in dev). MA noi abbiamo già CORS configurato
    // sul backend, quindi non serve. Commentato per riferimento futuro.
    //
    // proxy: {
    //   '/api': {
    //     target: 'http://localhost:5000',
    //     changeOrigin: true,
    //   },
    // },
  },

  // BUILD: configurazione output produzione
  build: {
    // Cartella di output (sarà ../dist se manteniamo default).
    outDir: 'dist',

    // Mappe sorgenti: utili per debug in produzione.
    // false = bundle più piccolo, false in produzione è ok per portfolio.
    sourcemap: false,

    // Code splitting: Vite divide automaticamente il bundle in chunks più piccoli
    // basati sui dynamic imports. Le pagine admin (pesanti) saranno caricate solo
    // se l'utente accede a /admin/*. Vedi React.lazy + Suspense in App.jsx.
    rollupOptions: {
      output: {
        // Raggruppa le dipendenze pesanti in chunks dedicati per cache più efficace
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'chart-vendor': ['chart.js', 'react-chartjs-2'],
          'animation-vendor': ['framer-motion'],
        },
      },
    },
  },
});
