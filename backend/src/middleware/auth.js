/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/AUTH.JS — Verifica JWT (protezione rotte admin)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Due middleware:
 *   1. protect → blocca la request se manca un JWT valido nel cookie
 *   2. adminOnly → blocca se l'utente autenticato non ha role=admin
 *                  (ridondante ora perché abbiamo solo un ruolo, utile in futuro)
 *
 * FLUSSO:
 * 1. Leggi il cookie "token" dalla request
 * 2. Verifica la firma con JWT_SECRET (se manomesso, fallisce)
 * 3. Estrai user.id dal payload
 * 4. Carica l'utente dal DB (per avere dati freschi e confermare che esista)
 * 5. Attacca l'utente a `req.user` così i controller lo trovano
 * 6. Se fallisce a qualsiasi step → 401
 *
 * Il cookie arriva automaticamente se il frontend fa richieste con
 * `withCredentials: true` (axiosInstance.js lo imposta).
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Middleware protect: verifica JWT e popola req.user.
 *
 * Usa asyncHandler per gestire errori async senza try/catch.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Priorità 1: legge dal cookie (httpOnly, modalità standard).
  // cookieParser in app.js popola req.cookies.
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Priorità 2 (fallback): header Authorization: Bearer <token>.
  // Utile per test da Postman o per future integrazioni mobile.
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Nessun token → 401
  if (!token) {
    res.status(401);
    throw new Error('Accesso negato: token mancante');
  }

  // Verifica firma + scadenza. Se il token è stato manomesso o è expired,
  // jwt.verify lancia eccezione (gestita da errorHandler).
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Carichiamo l'utente dal DB usando l'ID dentro al token.
  // Motivi per NON fidarsi solo del payload JWT:
  //   - l'utente potrebbe essere stato cancellato
  //   - i suoi dati potrebbero essere cambiati
  //   - vogliamo req.user sempre fresco
  // `.select('-password')` esclude esplicitamente la password (oltre al select:false
  // dello schema, ridondante ma chiaro).
  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    res.status(401);
    throw new Error('Utente non trovato o rimosso');
  }

  // Attacchiamo l'utente alla request: i controller successivi possono
  // usare req.user.id, req.user.email, req.user.role.
  req.user = user;
  next();
});

/**
 * Middleware adminOnly: richiede role=admin.
 *
 * Va usato DOPO protect: si assume che req.user esista.
 *
 * Attualmente abbiamo solo "admin" come ruolo quindi il controllo è una
 * formalità, ma tenerlo ora permette di aggiungere facilmente "editor",
 * "viewer", ecc. in futuro senza riscrivere tutte le rotte.
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Accesso negato: richiesti privilegi admin');
  }
  next();
};

module.exports = { protect, adminOnly };
