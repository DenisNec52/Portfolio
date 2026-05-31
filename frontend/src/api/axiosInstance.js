/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * API/AXIOSINSTANCE.JS — Client HTTP centralizzato
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Crea una istanza axios pre-configurata con:
 *   - baseURL letto da .env (VITE_API_URL)
 *   - withCredentials: true → manda automaticamente i cookie httpOnly al backend
 *   - timeout di 30s (oltre = errore network)
 *   - Interceptor di response per gestione errori centralizzata
 *
 * COME USARLO:
 * Tutti i file in api/*.js importano questa istanza, NON axios direttamente.
 *   import api from './axiosInstance';
 *   const { data } = await api.get('/projects');
 *
 * BENEFICI:
 * - URL relativi (api.get('/projects') invece di axios.get('http://.../api/projects'))
 * - Cookie auth gestiti automaticamente
 * - Errori formattati uniformemente
 * - Cambio backend URL = una sola variabile da modificare (.env)
 */

import axios from 'axios';

// Leggiamo l'URL del backend dalle variabili Vite.
// import.meta.env è il modo standard di Vite per leggere variabili.
// process.env funziona solo lato server Node.
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Istanza axios condivisa.
 */
const api = axios.create({
  baseURL,

  // withCredentials: true è CRUCIALE per il nostro flusso JWT-in-cookie.
  // Senza questo, axios NON manda il cookie httpOnly al backend e tutte le
  // chiamate admin tornerebbero 401.
  withCredentials: true,

  // Timeout: dopo 30s la richiesta viene cancellata.
  // Render free tier può richiedere ~30s per "spin-up" se è in idle.
  timeout: 30000,

  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * INTERCEPTOR DI RESPONSE
 *
 * Cosa fa: intercetta TUTTE le response prima che arrivino al codice chiamante.
 * Utile per:
 *   - Gestire 401 globalmente (es. redirect a login se sessione scaduta)
 *   - Loggare errori in modo uniforme
 *   - Trasformare la struttura della response se serve
 */
api.interceptors.response.use(
  // Prima funzione: chiamata in caso di SUCCESSO (status 2xx)
  (response) => response,

  // Seconda funzione: chiamata in caso di ERRORE (4xx, 5xx, network)
  (error) => {
    // Estrai info utili dall'errore axios
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || 'Errore sconosciuto';

    // Log in console solo in dev (produzione = silenzio per non disturbare DevTools utenti)
    if (import.meta.env.DEV) {
      console.error(`[API] ${error.config?.method?.toUpperCase()} ${error.config?.url} → ${status} ${message}`);
    }

    // GESTIONE 401 (NON AUTORIZZATO):
    // Se siamo in una rotta admin e il token è scaduto/mancante, il backend
    // ritorna 401. Qui NON facciamo redirect automatico (sarebbe brutale):
    // lasciamo che AuthContext o ProtectedRoute decidano come gestire.
    //
    // Eccezione: l'endpoint /auth/me ritorna 401 di proposito quando non sei
    // loggato. Quello è normale, non è un "errore" in senso UX.

    // Rilanciamo l'errore (con message normalizzato) così i caller possono
    // gestirlo nei propri try/catch.
    return Promise.reject({
      ...error,
      message,
      status,
    });
  }
);

export default api;
