/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MAIN.JSX — Entry point dell'applicazione React
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Monta il componente <App /> nel <div id="root"> di index.html.
 * Importa anche i CSS globali e Bootstrap.
 *
 * StrictMode in dev attiva controlli extra (double-render dei componenti per
 * scovare side effects). Non è un problema, anzi aiuta a evidenziare bug.
 * In produzione StrictMode è un no-op (nessun overhead).
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Bootstrap CSS (grid system + utility). Non importiamo il JS Bootstrap,
// gestiamo le interazioni con React+Framer Motion.
import 'bootstrap/dist/css/bootstrap.min.css';

// I nostri stili globali (DOPO Bootstrap così possiamo override-arlo)
import './styles/global.css';
// Stili condivisi per i form admin
import './styles/admin-forms.css';

import App from './App';

// Crea il root React 18 (concurrent mode)
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* BrowserRouter abilita il client-side routing.
        Lo mettiamo PRIMA di AuthProvider perché AuthContext usa hook (logout
        potrebbe voler navigare). */}
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
