/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/EXPERIENCE.JS — Esperienze lavorative (timeline)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Ciascuna posizione lavorativa. Il frontend le ordina per data (dalla più recente)
 * e le mostra come timeline verticale.
 *
 * CAMPO `current`:
 * Se `current: true`, il lavoro è ancora in corso → nel frontend mostriamo
 * "2025 – Presente" invece di "2025 – 2026".
 *
 * Esempio dal tuo CV:
 * - MasterWatt (25/05/2025 – Presente) → current: true, endDate: null
 * - Armo (28/08/2023 – 22/05/2025)    → current: false, endDate: "2025-05-22"
 */

const mongoose = require('mongoose');
const { imageSchema } = require('./PersonalInfo');

const experienceSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, 'Ruolo obbligatorio'],
      trim: true,
      maxlength: 150,
    },
    company: {
      type: String,
      required: [true, 'Azienda obbligatoria'],
      trim: true,
      maxlength: 150,
    },
    // Logo azienda (opzionale)
    companyLogo: { type: imageSchema, default: null },

    location: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'freelance', 'internship', 'contract'],
      default: 'full-time',
    },

    startDate: {
      type: Date,
      required: [true, 'Data inizio obbligatoria'],
    },
    endDate: {
      type: Date,
      // null = lavoro ancora in corso (combinato con current: true)
      default: null,
    },
    current: {
      type: Boolean,
      default: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    // Lista dei compiti/responsabilità principali (bullet points nella UI)
    responsibilities: {
      type: [String],
      default: [],
    },
    // Tecnologie/competenze usate in quel ruolo (tag nella UI)
    technologies: {
      type: [String],
      default: [],
    },

    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

/**
 * HOOK pre-validate: coerenza current/endDate.
 *
 * - Se current=true, forziamo endDate a null (non ha senso avere una fine).
 * - Se endDate valorizzata, forziamo current a false.
 * Così il frontend può fidarsi del flag senza doppi controlli.
 */
experienceSchema.pre('validate', function (next) {
  if (this.current) {
    this.endDate = null;
  } else if (this.endDate) {
    this.current = false;
  }
  next();
});

// Indice su startDate (ordinamento cronologico discendente è la query principale)
experienceSchema.index({ startDate: -1 });

module.exports = mongoose.model('Experience', experienceSchema);
