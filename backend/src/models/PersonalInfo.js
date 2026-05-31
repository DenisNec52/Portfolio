/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/PERSONALINFO.JS — Dati personali (Hero + About)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * I dati personali mostrati nella Hero section e nell'About me. È una collection
 * "singleton": ci sarà SEMPRE UN SOLO documento (il tuo profilo). Non ci sono
 * molteplici profili da gestire.
 *
 * PERCHÉ UN MODEL SEPARATO INVECE DI METTERE TUTTO IN USER?
 * - User gestisce autenticazione (email+password). Pubblicamente non deve uscire.
 * - PersonalInfo gestisce dati vetrina: bio, foto profilo, link social.
 *   Sono completamente PUBBLICI (il frontend li legge senza login).
 * Separare le due cose è una scelta di sicurezza + semantica.
 *
 * SUB-DOCUMENT per immagini:
 * Le immagini Cloudinary sono rappresentate come oggetti con `url` (per <img>)
 * e `publicId` (per poterle cancellare da Cloudinary quando le sostituisci).
 * Questo pattern si ripete in tutti i model con immagini.
 */

const mongoose = require('mongoose');

/**
 * Sub-schema riutilizzabile per le immagini Cloudinary.
 * Lo useremo anche in Project, Experience, ecc.
 * Definirlo una volta ed esportarlo alla fine del file evita duplicazione.
 */
const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  // _id: false → non generare un ObjectId per il sub-documento (non serve).
  { _id: false }
);

/**
 * Sub-schema per i social links.
 */
const socialsSchema = new mongoose.Schema(
  {
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    instagram: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Schema principale PersonalInfo.
 */
const personalInfoSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Nome completo obbligatorio'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Titolo professionale obbligatorio'],
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [300, 'La tagline non può superare 300 caratteri'],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [2000, 'La bio non può superare 2000 caratteri'],
    },
    // Foto profilo (sub-documento opzionale: null fino a che non carichi qualcosa)
    profileImage: { type: imageSchema, default: null },
    // CV in PDF scaricabile (anch'esso su Cloudinary, resource_type=raw per i PDF)
    cvFile: { type: imageSchema, default: null },

    location: { type: String, trim: true },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Formato email non valido'],
    },
    phone: { type: String, trim: true },

    socials: { type: socialsSchema, default: () => ({}) },

    // Array di punti salienti mostrati nella Hero section come pallini/tag
    highlights: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

/**
 * HOOK pre-save: forza singleton.
 * Impedisce l'inserimento di più documenti. Se esiste già un documento,
 * blocchiamo il secondo insert.
 *
 * NOTA: per UPDATE del documento esistente, il hook non interferisce
 * perché `isNew` è false.
 */
personalInfoSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await this.constructor.countDocuments();
    if (count > 0) {
      return next(new Error('Esiste già un documento PersonalInfo. Usa update invece di create.'));
    }
  }
  next();
});

// Esportiamo anche imageSchema per riutilizzo in altri model.
module.exports = mongoose.model('PersonalInfo', personalInfoSchema);
module.exports.imageSchema = imageSchema;
