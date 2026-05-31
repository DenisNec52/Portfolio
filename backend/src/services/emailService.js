/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SERVICES/EMAILSERVICE.JS — Invio email via MailerSend (predisposto, opzionale)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Wrapper per l'SDK MailerSend. Espone una funzione semplice
 * `sendContactNotification(data)` che il contactController chiama dopo aver
 * salvato un messaggio.
 *
 * FEATURE FLAG:
 * Se MAIL_ENABLED=false (default), la funzione ritorna { success: false,
 * reason: 'disabled' } SENZA lanciare errori. Il contact form continuerà a
 * salvare i messaggi nel DB e li leggerai dalla dashboard admin.
 *
 * COME ATTIVARE (passo passo):
 *   1. Vai su https://mailersend.com → registrati gratis
 *   2. Email API → Domains → aggiungi un dominio (es. denisportfolio.com)
 *      e configura i record DNS che ti danno (SPF, DKIM)
 *      ALTERNATIVA SENZA DOMINIO: nella sezione "Trial domains" prendi quello
 *      di test (limita a 5 destinatari ma funziona)
 *   3. Email API → API tokens → "Create new token" → permessi "Full access"
 *   4. Copia il token e mettilo nel .env:
 *        MAIL_ENABLED=true
 *        MAILERSEND_API_KEY=mlsn.xxxxxxxxxxxx
 *        MAIL_FROM_EMAIL=noreply@denisportfolio.com    (un'email DEL dominio verificato)
 *        MAIL_FROM_NAME=Portfolio Denis Necula
 *        MAIL_TO_EMAIL=denis.necula7@gmail.com         (la tua email personale)
 *   5. Riavvia il backend: vedrai "📧 MailerSend inizializzato correttamente."
 *
 * STRUTTURA EMAIL:
 * Quando un visitatore manda un messaggio dal contact form, ricevi un'email così:
 *   FROM: Portfolio Denis Necula <noreply@denisportfolio.com>
 *   TO: denis.necula7@gmail.com
 *   REPLY-TO: <email del visitatore>          ← così premi "Rispondi" e scrivi a lui
 *   SUBJECT: Nuovo messaggio: <subject>
 *   BODY: HTML formattato con i dati del messaggio
 */

// Importa il client MailerSend già configurato (o null se disabilitato)
const { mailersendClient, isMailEnabled } = require('../config/mailersend');
// Le classi EmailParams, Sender, Recipient sono il modello dati dell'SDK
const { EmailParams, Sender, Recipient } = require('mailersend');

/**
 * Invia un'email di notifica all'admin per un nuovo contact form.
 *
 * RESILIENZA:
 * Questa funzione NON lancia mai errori. In caso di problema (provider down,
 * limite raggiunto, ecc.) ritorna { success: false, reason } e logga.
 * Il caller (contactController) decide cosa fare.
 *
 * @param {Object} data - { name, email, subject, message }
 * @returns {Promise<{success: boolean, reason?: string}>}
 */
const sendContactNotification = async ({ name, email, subject, message }) => {
  // Feature flag: se disabilitato, ritorna subito
  if (!isMailEnabled || !mailersendClient) {
    return { success: false, reason: 'disabled' };
  }

  // Controllo configurazione: se le variabili FROM/TO mancano, non possiamo procedere
  if (!process.env.MAIL_FROM_EMAIL || !process.env.MAIL_TO_EMAIL) {
    console.warn('⚠️  MAIL_FROM_EMAIL o MAIL_TO_EMAIL non configurate');
    return { success: false, reason: 'missing-config' };
  }

  try {
    // Mittente: deve essere del dominio verificato su MailerSend
    const sender = new Sender(
      process.env.MAIL_FROM_EMAIL,
      process.env.MAIL_FROM_NAME || 'Portfolio'
    );

    // Destinatario: la tua email personale
    const recipients = [new Recipient(process.env.MAIL_TO_EMAIL, 'Admin')];

    // HTML formattato del corpo email
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333; border-bottom: 2px solid #6610f2; padding-bottom: 10px;">
          📬 Nuovo messaggio dal portfolio
        </h2>
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <tr>
            <td style="padding: 10px; background: #f5f5f5; font-weight: bold; width: 120px;">Da:</td>
            <td style="padding: 10px;">${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</td>
          </tr>
          <tr>
            <td style="padding: 10px; background: #f5f5f5; font-weight: bold;">Oggetto:</td>
            <td style="padding: 10px;">${escapeHtml(subject || '(nessun oggetto)')}</td>
          </tr>
          <tr>
            <td style="padding: 10px; background: #f5f5f5; font-weight: bold; vertical-align: top;">Messaggio:</td>
            <td style="padding: 10px; white-space: pre-wrap;">${escapeHtml(message)}</td>
          </tr>
        </table>
        <p style="margin-top: 30px; color: #666; font-size: 0.9em;">
          Premi "Rispondi" per scrivere direttamente a ${escapeHtml(email)}.
        </p>
      </div>
    `;

    // Versione testo semplice per client che non supportano HTML
    const textContent =
      `Nuovo messaggio dal portfolio\n\n` +
      `Da: ${name} <${email}>\n` +
      `Oggetto: ${subject || '(nessun oggetto)'}\n\n` +
      `Messaggio:\n${message}\n`;

    // Costruzione dell'oggetto EmailParams
    const emailParams = new EmailParams()
      .setFrom(sender)
      .setTo(recipients)
      // setReplyTo: quando premi "Rispondi" nel client email, va all'email del visitatore
      .setReplyTo(new Sender(email, name))
      .setSubject(`Nuovo messaggio: ${subject || '(nessun oggetto)'}`)
      .setHtml(htmlContent)
      .setText(textContent);

    // Invio
    await mailersendClient.email.send(emailParams);

    return { success: true };
  } catch (error) {
    // L'SDK MailerSend a volte risponde con errore HTTP strutturato (response.body),
    // a volte con un errore network. Logghiamo entrambi i casi.
    const errMsg = error?.body?.message || error.message || 'errore sconosciuto';
    console.error('❌ Errore invio email MailerSend:', errMsg);
    return { success: false, reason: errMsg };
  }
};

/**
 * Escape HTML per evitare injection di tag dannosi nel contenuto email.
 *
 * Senza questo, se un visitatore scrive `<script>alert(1)</script>` nel
 * messaggio, finirebbe come HTML eseguibile nell'email. Trasformiamo in entità
 * HTML perché venga visualizzato come testo.
 *
 * @param {string} str
 * @returns {string}
 */
const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

module.exports = {
  sendContactNotification,
};
