/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MODELS/USER.JS — Schema utente admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA RAPPRESENTA:
 * L'admin del portfolio (solo tu). Non ci sono registrazioni pubbliche: il primo
 * utente viene creato dallo script di seed usando ADMIN_EMAIL/ADMIN_PASSWORD dal .env.
 *
 * CAMPI CHIAVE:
 * - email (univoca, identificatore login)
 * - password (hashata con bcrypt, MAI salvata in chiaro)
 * - role ("admin" sempre, campo previsto per futura estensione multi-ruolo)
 *
 * SICUREZZA:
 * - L'hashing avviene in un HOOK pre-save: anche se qualcuno scrive a mano una
 *   password in chiaro, viene hashata prima di toccare il DB.
 * - Il metodo `matchPassword()` confronta la password fornita in login con
 *   quella hashata, in modo sicuro e time-constant.
 * - `toJSON` rimuove la password dall'output: se mandiamo l'utente al client
 *   per sbaglio, non esce mai l'hash.
 */

const mongoose = require('mongoose');
// bcryptjs = libreria di hashing password con salt. Implementazione JavaScript
// pura (no compilazione nativa C++), API 100% compatibile con `bcrypt`.
// Vantaggio: zero problemi di build cross-platform (Windows / Mac / Linux / hosting).
const bcrypt = require('bcryptjs');

// Numero di "rounds" bcrypt. Ogni +1 RADDOPPIA il tempo di hashing.
// 12 = ~250ms su CPU moderna. Buon compromesso sicurezza/velocità per il 2026.
const BCRYPT_ROUNDS = 12;

/**
 * Schema Mongoose dell'utente admin.
 */
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email obbligatoria'],
      unique: true,              // vincolo a livello DB: niente duplicati
      lowercase: true,           // normalizza a minuscolo prima di salvare
      trim: true,                // rimuove spazi inizio/fine
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Formato email non valido',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password obbligatoria'],
      minlength: [8, 'La password deve essere di almeno 8 caratteri'],
      // select: false fa sì che quando si legge un User da DB, il campo password
      // NON venga caricato di default. Si forza con .select('+password') se serve
      // (es. in login). Difesa in profondità contro leak accidentali.
      select: false,
    },
    name: {
      type: String,
      required: [true, 'Nome obbligatorio'],
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin'],           // enum = valori ammessi (estensibile se serve)
      default: 'admin',
    },
    lastLogin: {
      type: Date,
      default: null,             // popolato al primo login
    },
  },
  {
    // timestamps: true aggiunge automaticamente createdAt e updatedAt (Date)
    // gestiti da Mongoose. Ci risparmia di scriverli a mano ogni volta.
    timestamps: true,
  }
);

/**
 * HOOK pre-save: hashing della password.
 *
 * Viene eseguito PRIMA di ogni .save() (anche di update che passa da save).
 * Lo scopo è garantire che la password non finisca mai in DB in chiaro.
 *
 * `this` dentro un hook pre-save è il documento che si sta per salvare.
 * `next()` è la callback: chiamala per proseguire, chiamala con errore per fermare.
 */
userSchema.pre('save', async function (next) {
  // Se il campo password NON è stato modificato, non ri-hashiamo.
  // Motivo: se salviamo il documento dopo aver cambiato solo `lastLogin`,
  // la password è già hashata; ri-hasharla la corromperebbe.
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // Generiamo un salt (valore casuale concatenato alla password prima dell'hash).
    // Bcrypt lo fa automaticamente quando usiamo `bcrypt.hash(password, rounds)`.
    const hashed = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
    this.password = hashed;
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * METHOD: confronta una password in chiaro con quella hashata del documento.
 *
 * `methods.xxx` aggiunge un metodo a ogni documento di questa collection.
 * Si userà così nel controller:
 *   const user = await User.findOne({ email }).select('+password');
 *   const ok = await user.matchPassword(passwordInChiaro);
 *
 * bcrypt.compare internamente re-hasha la password in chiaro con lo stesso salt
 * della hashata e confronta. Il confronto è time-constant (non vulnerabile a
 * timing attack).
 *
 * @param {string} enteredPassword password ricevuta dal client
 * @returns {Promise<boolean>} true se coincidono
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

/**
 * TRANSFORM toJSON: rimuove la password quando il documento viene serializzato
 * in JSON (es. res.json(user)).
 *
 * È una rete di sicurezza: anche se dimentichiamo `.select('-password')`
 * da qualche parte, l'hash non esce.
 */
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;      // __v è il versionKey interno Mongoose, non utile al client
    return ret;
  },
});

/**
 * Compilazione del modello.
 *
 * mongoose.model('User', schema) → crea una collection chiamata "users"
 * (mongoose pluralizza automaticamente il nome). Il primo argomento è il nome
 * del modello usato per i ref in altre collection.
 */
const User = mongoose.model('User', userSchema);

module.exports = User;
