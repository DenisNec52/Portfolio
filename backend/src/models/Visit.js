/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/VISIT.JS — Analytics: visite e eventi
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Ogni documento = una visita di pagina O un evento di interazione.
 * È la collection che alimenta la dashboard analytics dell'admin.
 *
 * TIPI DI EVENTO:
 * - "pageview"    → visita di una pagina (inviato automaticamente a ogni route change)
 * - "click"       → click su elementi tracciati (link progetto, social, download)
 * - "download"    → download del CV
 * - "form_submit" → submission del contact form
 * - "event"       → generico, usare con metadata.name per custom events
 *
 * PRIVACY:
 * L'IP NON viene salvato in chiaro. Prima di arrivare qui passa per tracker.js
 * che lo hasha con SHA-256 + salt (vedi utils/hashHelper). Questo permette
 * comunque di contare visitatori unici senza tracciare persone identificabili.
 *
 * SESSION ID:
 * Generato lato frontend (crypto.randomUUID) al primo load e salvato in
 * sessionStorage. Raggruppa tutti gli eventi di una stessa sessione utente.
 */

const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['pageview', 'click', 'download', 'form_submit', 'event'],
      index: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
      index: true,       // per query "pagine più viste"
    },
    referrer: {
      type: String,
      default: '',       // da dove viene il visitatore (Google, link esterno, ecc.)
    },

    // IP hashato (NON in chiaro). Usato solo per contare visitatori unici.
    ip: { type: String, default: '' },

    userAgent: { type: String, default: '' },

    // Parsati da ua-parser-js (middleware tracker)
    device: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet', 'unknown'],
      default: 'unknown',
      index: true,
    },
    browser: { type: String, default: '' },
    os: { type: String, default: '' },

    // ISO country code (opzionale, solo se riusciamo a inferirlo)
    country: { type: String, default: '' },

    // ID sessione frontend (UUID, raggruppa eventi di stessa visita)
    sessionId: { type: String, default: '', index: true },

    // Dati extra liberi per eventi custom (es. { projectId: "xxx", buttonName: "demo" })
    // Schema.Types.Mixed = qualsiasi struttura. Comodo ma senza validazione.
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    // Qui usiamo timestamps: true per avere createdAt (quando è avvenuta la visita)
    // Non serve updatedAt (non aggiorniamo mai una visita), ma Mongoose li accoppia.
    timestamps: true,
  }
);

// Indice composto per query temporali (default delle analytics)
visitSchema.index({ createdAt: -1, type: 1 });

/**
 * TTL INDEX (Time To Live): cancella automaticamente visite vecchie.
 *
 * Opzionale ma utile: dopo 365 giorni MongoDB cancella il documento.
 * Senza questo, la collection cresce per sempre e alla lunga riempie il tier free.
 *
 * Per disattivare questa pulizia automatica, commenta la riga sotto.
 * Per cambiare durata, modifica expireAfterSeconds (in secondi).
 *
 * 365 giorni = 365 * 24 * 60 * 60 = 31_536_000 secondi
 */
visitSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31_536_000 });

module.exports = mongoose.model('Visit', visitSchema);
