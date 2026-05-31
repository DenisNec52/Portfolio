/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/CERTIFICATION.JS — Certificazioni + titoli di studio
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Certificazioni professionali E titoli di studio (licenza media, diploma, ecc.).
 * Uso UN UNICO model distinto col campo `type` invece di due collection quasi
 * identiche. Il frontend le può raggruppare o separare liberamente.
 *
 * TIPI:
 * - "certification" → certificato professionale (es. Epicode Web Developer)
 * - "education" → titolo scolastico/accademico (es. diploma, licenza media)
 *
 * CAMPI OPZIONALI PER EDUCATION:
 * grade, eqfLevel, startDate sono specifici dei titoli scolastici.
 * Per le certificazioni pure, restano null.
 */

const mongoose = require('mongoose');
const { imageSchema } = require('./PersonalInfo');

const certificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Titolo obbligatorio'],
      trim: true,
      maxlength: 250,
    },
    issuer: {
      type: String,
      required: [true, 'Ente emittente obbligatorio'],
      trim: true,
      maxlength: 200,
    },
    // Tipo: cert professionale o titolo di studio
    type: {
      type: String,
      enum: ['certification', 'education'],
      default: 'certification',
      index: true,
    },

    issueDate: {
      type: Date,
      required: [true, 'Data rilascio obbligatoria'],
    },
    expiryDate: {
      type: Date,
      default: null,  // null = non scade
    },
    // Per education: data di inizio del percorso
    startDate: { type: Date, default: null },

    credentialId: {
      type: String,
      trim: true,
      default: '',
    },
    credentialUrl: {
      type: String,
      trim: true,
      default: '',
    },

    // Immagine del certificato/badge (es. il PDF grafico Epicode)
    image: { type: imageSchema, default: null },

    // Skills/argomenti coperti dalla certificazione (tag nella UI)
    skills: {
      type: [String],
      default: [],
    },

    // ─── CAMPI SPECIFICI PER EDUCATION ─────────────────────────────────────
    // Voto finale (es. "86/100" o "95/100"). Stringa per flessibilità.
    grade: { type: String, trim: true, default: '' },

    // EQF (European Qualifications Framework): livello 1-8
    eqfLevel: { type: Number, min: 1, max: 8, default: null },

    // Location (es. "Torino, Italia")
    location: { type: String, trim: true, default: '' },

    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Indice su data rilascio per ordinamento cronologico discendente
certificationSchema.index({ issueDate: -1 });

module.exports = mongoose.model('Certification', certificationSchema);
