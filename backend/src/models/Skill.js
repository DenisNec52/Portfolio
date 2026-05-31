/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/SKILL.JS — Competenze (webdev, industrial, digital, languages)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * Le skill mostrate nella sezione Skills. Nel caso di Denis, copre SIA le skill
 * web development sia quelle industriali (saldatura, torni), sia quelle digitali
 * trasversali (DigComp 2.1) e le lingue.
 *
 * Il campo `category` permette al frontend di raggrupparle in sezioni diverse.
 *
 * ICONA:
 * Usiamo le classi di Font Awesome 6 come stringhe (es. "fab fa-react").
 * Il frontend renderizza <i className={skill.icon} />.
 */

const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nome skill obbligatorio'],
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
      enum: ['webdev', 'industrial', 'digital', 'languages', 'other'],
      default: 'webdev',
      index: true,      // indice per filtro per categoria
    },
    // Livello in percentuale (0-100) per renderizzare barre progress
    level: {
      type: Number,
      required: true,
      min: [0, 'Livello minimo 0'],
      max: [100, 'Livello massimo 100'],
      default: 50,
    },
    icon: {
      type: String,
      trim: true,
      default: 'fas fa-code',    // fallback: icona codice generica
    },
    color: {
      type: String,
      trim: true,
      // regex opzionale: se specificato deve essere hex (es. "#FF5733")
      match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$|^$/, 'Colore deve essere in formato hex'],
      default: '#6C757D',
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },
    // Ordinamento manuale (asc). Utile se vuoi "React" prima di "Node.js" anche
    // se l'ordine di inserimento è diverso.
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indice composto (category + order) per query pubbliche raggruppate.
skillSchema.index({ category: 1, order: 1 });

module.exports = mongoose.model('Skill', skillSchema);
