/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONFIG/DB.JS — Connessione a MongoDB via Mongoose
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Esporta una funzione `connectDB()` che apre la connessione al database MongoDB
 * usando la stringa MONGO_URI letta da variabili ambiente.
 *
 * PERCHÉ ESISTE:
 * Centralizziamo la logica di connessione in un solo punto. Se domani cambiano
 * opzioni di connessione, serve modificare un file solo.
 *
 * COME SI COLLEGA AL RESTO:
 * Viene importato da server.js all'avvio dell'applicazione, PRIMA che Express
 * inizi ad accettare richieste. Se la connessione fallisce, il processo termina:
 * meglio non partire affatto che partire con un DB rotto.
 */

// Importiamo Mongoose, la libreria ODM per MongoDB.
// "ODM" (Object Document Mapper) = layer che trasforma documenti JSON in oggetti JS
// e viceversa, con validazione, hook, populate, ecc.
const mongoose = require('mongoose');

/**
 * Connette Mongoose al database MongoDB.
 * Funzione async perché la connessione è un'operazione I/O asincrona.
 *
 * @returns {Promise<void>} risolve quando la connessione è stabilita
 */
const connectDB = async () => {
  try {
    // Leggiamo la stringa di connessione dall'ambiente.
    // Se manca, fallisce subito con errore chiaro invece di provare URI undefined.
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI non definita in .env — impossibile connettersi al database');
    }

    // Tentiamo la connessione.
    // A partire da Mongoose 6, le opzioni useNewUrlParser/useUnifiedTopology sono
    // default e non servono più. Lasciamo però esplicite alcune opzioni utili:
    const conn = await mongoose.connect(mongoUri, {
      // serverSelectionTimeoutMS: quanto aspettare prima di dichiarare il server irraggiungibile.
      // Default 30s è troppo: meglio fallire presto e avvertire.
      serverSelectionTimeoutMS: 10000,

      // socketTimeoutMS: timeout per operazioni singole dopo connessione stabilita.
      socketTimeoutMS: 45000,
    });

    // Log di conferma con il nome dell'host (utile per capire a quale cluster ci si è connessi).
    console.log(`✅ MongoDB connesso: ${conn.connection.host}`);

    // Listener sugli eventi della connessione (utili per debug in produzione).
    // "error" = errore dopo la connessione iniziale (es. rete caduta).
    mongoose.connection.on('error', (err) => {
      console.error('❌ Errore connessione MongoDB:', err.message);
    });

    // "disconnected" = scollegamento inaspettato (Mongoose tenterà auto-reconnect).
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnesso. Tentativo di riconnessione...');
    });

    // "reconnected" = connessione ristabilita dopo una caduta.
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB riconnesso.');
    });

    // Gestione chiusura pulita: quando il processo Node riceve SIGINT (Ctrl+C)
    // o SIGTERM (kill da Render in deploy), chiudiamo la connessione prima di uscire.
    // Senza questo, Mongo potrebbe tenere aperte connessioni "zombie".
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🛑 Connessione MongoDB chiusa per shutdown dell\'app');
      process.exit(0);
    });
  } catch (error) {
    // Qualsiasi errore in fase di connessione iniziale: logga e termina il processo.
    // process.exit(1) segnala uscita con errore al sistema operativo / Render.
    console.error(`❌ Errore fatale connessione MongoDB: ${error.message}`);
    process.exit(1);
  }
};

// Esportiamo la funzione con module.exports (CommonJS).
// Useremo: const connectDB = require('./config/db');
module.exports = connectDB;
