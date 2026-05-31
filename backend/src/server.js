/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SERVER.JS — Entry point del backend
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 *   1. Carica le variabili ambiente da .env (DEVE essere primissima riga)
 *   2. Apre la connessione a MongoDB
 *   3. Esegue auto-seed dell'utente admin (se non esiste)
 *   4. Avvia il listener Express sulla PORT
 *   5. Configura handler globali per errori non gestiti
 *
 * SEPARAZIONE da app.js:
 * app.js esporta solo l'oggetto Express → testabile in isolamento.
 * server.js si occupa di "infrastruttura": DB, listener, signal handling.
 */

// ⚠️ DEVE essere la prima istruzione: tutti gli `require` successivi si
// affidano a process.env per la configurazione (db.js legge MONGO_URI,
// cloudinary.js legge le credenziali, ecc.)
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { autoSeedAdmin } = require('./utils/seedDatabase');

// Render assegna automaticamente process.env.PORT. In locale usiamo PORT del .env (default 5000).
const PORT = process.env.PORT || 5000;

/**
 * Avvio sequenziale dell'applicazione.
 * Connetti DB PRIMA di avviare Express, così non accettiamo richieste
 * prima che il DB sia pronto (eviterebbe errori "DB not connected").
 */
const startServer = async () => {
  try {
    // 1. Connessione MongoDB (se fallisce, exit(1) gestito dentro connectDB)
    await connectDB();

    // 2. Auto-seed admin (best effort, non blocca se fallisce)
    await autoSeedAdmin();

    // 3. Avvio listener Express
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════════');
      console.log(`🚀 Backend in ascolto sulla porta ${PORT}`);
      console.log(`   Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   URL locale: http://localhost:${PORT}`);
      console.log('═══════════════════════════════════════════════');
      console.log('');
    });

    // ─── HANDLER ERRORI GLOBALI ────────────────────────────────────────────
    // Catturano errori che sfuggono a tutti i try/catch e middleware.
    // Senza questi, in produzione il processo morirebbe silenziosamente.

    /**
     * unhandledRejection: una Promise rejecta senza .catch()
     * Esempio: una query MongoDB che fallisce senza handler.
     */
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Promise Rejection:', reason);
      // Spegnimento graceful: chiude il server, poi exit
      server.close(() => process.exit(1));
    });

    /**
     * uncaughtException: errore sincrono non catturato.
     * Esempio: un throw fuori da try/catch che non passa per asyncHandler.
     */
    process.on('uncaughtException', (err) => {
      console.error('❌ Uncaught Exception:', err);
      server.close(() => process.exit(1));
    });

    /**
     * SIGTERM: segnale di shutdown inviato dal sistema (Render lo usa
     * durante i deploy per fermare la vecchia istanza).
     * Chiudiamo il server pulitamente: evita di troncare richieste in corso.
     */
    process.on('SIGTERM', () => {
      console.log('🛑 SIGTERM ricevuto, shutdown graceful...');
      server.close(() => {
        console.log('✅ Server chiuso correttamente.');
      });
    });
  } catch (error) {
    console.error('❌ Errore fatale all\'avvio:', error);
    process.exit(1);
  }
};

startServer();
