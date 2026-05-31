/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/BLOGPOST.JS — Articoli del blog
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Gli articoli del blog. La sezione blog è OPZIONALE: se non crei articoli,
 * il frontend mostra uno stato "Nessun articolo".
 *
 * CONTENT:
 * Il campo `content` contiene il corpo dell'articolo in Markdown.
 * Il frontend usa `react-markdown` per renderizzarlo come HTML sicuro.
 *
 * readTime (campo auto-calcolato):
 * Calcolato in pre-save dividendo le parole per 200 (velocità lettura media).
 * Mostrato nella card come "3 min read".
 *
 * views:
 * Contatore incrementato a ogni GET /api/blog/:slug.
 */

const mongoose = require('mongoose');
const slugify = require('slugify');
const { imageSchema } = require('./PersonalInfo');

const blogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Titolo obbligatorio'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [500, 'Excerpt max 500 caratteri'],
    },
    content: {
      type: String,
      required: [true, 'Contenuto obbligatorio'],
      maxlength: 100000,
    },
    coverImage: { type: imageSchema, default: null },

    tags: {
      type: [String],
      default: [],
    },

    // Riferimento all'autore (solo tu per ora). `ref` abilita .populate('author')
    // per caricare i dati dell'utente quando si legge il post.
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,    // popolato al primo passaggio draft → published
    },
    readTime: {
      type: Number,
      default: 1,       // minuti, auto-calcolato in pre-save
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

/**
 * HOOK pre-validate: genera slug + excerpt (se vuoto) + readTime.
 */
blogPostSchema.pre('validate', async function (next) {
  // 1. Slug
  if (this.isNew || this.isModified('title')) {
    if (!this.slug || this.isModified('title')) {
      let baseSlug = slugify(this.title, { lower: true, strict: true });
      let uniqueSlug = baseSlug;
      let counter = 1;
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

  // 2. Excerpt automatico se vuoto: primi 200 caratteri del content senza Markdown
  if (!this.excerpt && this.content) {
    // Rimuove markdown base (#, *, _, `, link [](), immagini ![]())
    const plain = this.content
      .replace(/!?\[[^\]]*\]\([^)]*\)/g, '')   // immagini/link
      .replace(/[*_`#>]/g, '')                 // formattazione
      .replace(/\s+/g, ' ')                    // spazi multipli
      .trim();
    this.excerpt = plain.slice(0, 200) + (plain.length > 200 ? '...' : '');
  }

  // 3. ReadTime: parole / 200 WPM, min 1 minuto
  if (this.content) {
    const wordCount = this.content.trim().split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(wordCount / 200));
  }

  next();
});

/**
 * HOOK pre-save: popola publishedAt alla prima pubblicazione.
 */
blogPostSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

blogPostSchema.index({ status: 1, publishedAt: -1 });

module.exports = mongoose.model('BlogPost', blogPostSchema);
