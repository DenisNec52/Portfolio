/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONFIG/MAILERSEND.JS — Configurazione SDK MailerSend (email transazionali)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Inizializza il client MailerSend se la feature è abilitata (MAIL_ENABLED=true).
 * Esporta il client (o null se disabilitato).
 *
 * PERCHÉ ESISTE:
 * Isoliamo qui tutta la logica di setup del servizio email. Il resto del codice
 * (services/emailService.js) lo usa senza sapere come è configurato.
 *
 * FEATURE FLAG:
 * Siccome l'email è OPZIONALE e da attivare dopo, leggiamo MAIL_ENABLED.
 * - Se "false" (default): ritorniamo null → emailService.js restituirà sempre
 *   "email disabled", senza rompere nulla. Il contact form continuerà a salvare
 *   i messaggi nel DB e tu li leggerai dal pannello admin.
 * - Se "true": inizializziamo il client con la API key.
 *
 * COME ATTIVARE:
 * 1. Registra account su https://mailersend.com (3000 email/mese gratis)
 * 2. Verifica un dominio (serve configurare DNS) oppure usa il dominio trial
 * 3. Genera un API Token con permessi "Full access"
 * 4. Nel .env imposta:
 *      MAIL_ENABLED=true
 *      MAILERSEND_API_KEY=<token>
 *      MAIL_FROM_EMAIL=<email_del_dominio_verificato>
 *      MAIL_TO_EMAIL=<tua_email_personale>
 * 5. Riavvia il backend. Fine: il contact form invierà notifiche email.
 */

// SDK ufficiale MailerSend per Node.
const { MailerSend } = require('mailersend');

// Leggiamo il flag di attivazione. Il valore arriva come stringa, confrontiamo.
const isMailEnabled = process.env.MAIL_ENABLED === 'true';

// Dichiariamo la variabile client come null di default.
// Sarà popolata solo se la feature è abilitata.
let mailersendClient = null;

if (isMailEnabled) {
  // Controllo di sanità: se abilitato ma manca la API key, meglio loggare chiaramente
  // invece di lasciar esplodere alla prima chiamata.
  if (!process.env.MAILERSEND_API_KEY) {
    console.warn(
      '⚠️  MAIL_ENABLED=true ma MAILERSEND_API_KEY è vuota. Email disabilitate.'
    );
  } else {
    // Inizializzazione del client con la API key.
    mailersendClient = new MailerSend({
      apiKey: process.env.MAILERSEND_API_KEY,
    });
    console.log('📧 MailerSend inizializzato correttamente.');
  }
} else {
  console.log('📧 Email disabilitate (MAIL_ENABLED=false). Contact form salverà solo in DB.');
}

// Esportiamo client + flag. Il flag serve a emailService.js per decidere
// subito se inviare o no, senza ri-leggere l'env.
module.exports = {
  mailersendClient,
  isMailEnabled: isMailEnabled && mailersendClient !== null,
};
