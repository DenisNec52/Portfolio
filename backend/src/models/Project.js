/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/PROJECT.JS — Progetti portfolio
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * I progetti mostrati nella sezione Projects. Ogni progetto ha una cover, una
 * gallery di screenshot, una descrizione breve (per la card) e lunga (pagina
 * dettaglio), tecnologie usate, link live/repo.
 *
 * STATUS:
 * - "published" → visibile pubblicamente nella route /projects
 * - "draft" → invisibile al pubblico, modificabile dall'admin (WIP)
 *
 * SLUG:
 * Lo slug è generato automaticamente dal titolo (es. "My Cool App" → "my-cool-app").
 * È l'URL-friendly usato nel routing: /projects/my-cool-app.
 * È UNICO: se esiste già un progetto con lo stesso slug, aggiungiamo un suffisso.
 */

const mongoose = require('mongoose');
// slugify: libreria che converte stringhe in slug (gestisce accenti, maiuscole, spazi).
const slugify = require('slugify');

// Riutilizziamo il sub-schema imageSchema definito in PersonalInfo.
const { imageSchema } = require('./PersonalInfo');

/**
 * Sub-schema per i singoli screenshot della gallery.
 * Oltre a url/publicId, ha un caption opzionale.
 */
const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String, default: '' },
  },
  { _id: false }
);

/**
 * Schema principale Project.
 */
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Titolo obbligatorio'],
      trim: true,
      maxlength: [150, 'Titolo max 150 caratteri'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,          // indice per query veloce su /projects/:slug
    },
    shortDescription: {
      type: String,
      required: [true, 'Descrizione breve obbligatoria'],
      trim: true,
      maxlength: [300, 'Max 300 caratteri'],
    },
    fullDescription: {
      type: String,
      trim: true,
      maxlength: [10000, 'Max 10000 caratteri'],
    },
    technologies: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: ['web', 'mobile', 'desktop', 'api', 'other'],
      default: 'web',
      index: true,          // indice per filtro categoria
    },
    coverImage: { type: imageSchema, default: null },
    gallery: { type: [galleryItemSchema], default: [] },

    liveUrl: { type: String, trim: true, default: '' },
    repoUrl: { type: String, trim: true, default: '' },

    // featured: true = mostra in "Featured Projects" della homepage
    featured: { type: Boolean, default: false, index: true },

    // order: permette di ordinare manualmente i progetti (asc)
    order: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },

    startDate: Date,
    endDate: Date,
  },
  { timestamps: true }
);

/**
 * INDICE COMPOSTO: per le query pubbliche tipo
 *   Project.find({ status: 'published' }).sort({ featured: -1, order: 1 })
 * Un indice su (status, featured, order) accelera esattamente questo pattern.
 */
projectSchema.index({ status: 1, featured: -1, order: 1 });

/**
 * HOOK pre-validate: genera lo slug automaticamente dal titolo.
 *
 * Usiamo pre-VALIDATE (non pre-save) perché se mettessimo `required: true` su
 * slug, il validator scatterebbe prima del pre-save e lo slug non ci sarebbe.
 * Pre-validate viene prima della validazione, quindi possiamo popolarlo in tempo.
 *
 * Rigeneriamo lo slug solo quando il titolo cambia O alla creazione.
 * Se qualcuno lo modifica manualmente, rispettiamo la sua scelta.
 */
projectSchema.pre('validate', async function (next) {
  // Se è nuovo o il titolo è cambiato → rigenera slug
  if (this.isNew || this.isModified('title')) {
    // Se l'utente ha fornito uno slug esplicito, non toccarlo
    if (!this.slug || this.isModified('title')) {
      let baseSlug = slugify(this.title, { lower: true, strict: true });
      let uniqueSlug = baseSlug;
      let counter = 1;

      // Garantisci unicità: se esiste già, aggiungi -1, -2, ...
      // Escludiamo il documento corrente (caso update con stesso titolo).
      while (
        await this.constructor.findOne({
          slug: uniqueSlug,
          _id: { $ne: this._id },
        })
      ) {
        uniqueSlug = `${baseSlug}-${counter}`;
        counter++;
      }
      this.slug = uniqueSlug;
    }
  }
  next();
});

module.exports = mongoose.model('Project', projectSchema);
