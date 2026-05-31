/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/MESSAGE.JS — Messaggi del contact form
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Ogni submission del contact form pubblico diventa un documento qui.
 * L'admin legge i messaggi dalla dashboard, può segnarli come letti/risposti.
 *
 * Se MailerSend è attivo (MAIL_ENABLED=true), oltre al salvataggio viene
 * inviata una notifica email all'admin. Se disabilitato, il messaggio viene
 * comunque salvato e tu lo vedi dalla dashboard.
 *
 * I campi ip/userAgent sono salvati per rilevare spam/abuse patterns,
 * ma l'IP viene hashato (vedi tracker.js) per rispetto della privacy.
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome obbligatorio'],
      trim: true,
      minlength: [2, 'Nome troppo corto'],
      maxlength: [100, 'Nome troppo lungo'],
    },
    email: {
      type: String,
      required: [true, 'Email obbligatoria'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email non valida'],
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '(nessun oggetto)',
    },
    message: {
      type: String,
      required: [true, 'Messaggio obbligatorio'],
      trim: true,
      minlength: [10, 'Messaggio troppo corto'],
      maxlength: [5000, 'Messaggio troppo lungo'],
    },
    read: {
      type: Boolean,
      default: false,
      index: true,        // per query "messaggi non letti" della dashboard
    },
    replied: {
      type: Boolean,
      default: false,
    },
    ip: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Indice su data creazione discendente (ordinamento default in admin)
messageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
