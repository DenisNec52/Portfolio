/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/ERRORHANDLER.JS — Gestione errori centralizzata
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Due middleware esportati:
 *   1. notFound → catch-all per rotte non esistenti (404)
 *   2. errorHandler → handler globale degli errori (chiamato con next(err))
 *
 * COME FUNZIONA IN EXPRESS:
 * Express riconosce i middleware di errore dalla FIRMA a 4 parametri:
 *   (err, req, res, next) → middleware errore
 *   (req, res, next)      → middleware normale
 * Entrambi vanno registrati ALL'ULTIMO POSTO in app.js, dopo tutte le rotte.
 *
 * PATTERN:
 * Nei controller, per segnalare un errore custom:
 *   res.status(404);
 *   throw new Error('Progetto non trovato');
 * asyncHandler (utils) cattura il throw e chiama next(err). Qui lo trasformiamo
 * in una JSON response consistente.
 */

/**
 * Middleware "notFound": intercetta richieste a rotte inesistenti.
 * Va PRIMA di errorHandler in app.js.
 *
 * Crea un errore 404 e lo passa al prossimo middleware (errorHandler).
 */
const notFound = (req, res, next) => {
  const error = new Error(`Rotta non trovata: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Middleware di gestione errori globale.
 * Trasforma qualsiasi errore in una response JSON consistente.
 */
const errorHandler = (err, req, res, next) => {
  // Se lo status code è ancora 200 (default), cambialo in 500.
  // I controller possono pre-impostare res.status() prima del throw
  // per comunicare uno status specifico (es. 404, 400, 403).
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Errore interno del server';

  // ─── Mongoose ValidationError ───
  // Scatta quando un document fallisce la validazione (required, minlength, enum...)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Concateniamo tutti i messaggi per singolo campo
    const messages = Object.values(err.errors).map((e) => e.message);
    message = messages.join(', ');
  }

  // ─── Mongoose CastError ───
  // Scatta quando un ObjectId è malformato (es. /api/projects/abc123)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `ID non valido: ${err.value}`;
  }

  // ─── Duplicate key (MongoServerError 11000) ───
  // Scatta su indici unique (es. email utente già esistente)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyPattern || {})[0] || 'campo';
    message = `${field} già esistente`;
  }

  // ─── JWT errors ───
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token non valido';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Sessione scaduta, effettua nuovamente il login';
  }

  // Log dell'errore completo nel server (per il developer).
  // In dev logghiamo tutto lo stack, in prod solo messaggio + path.
  if (process.env.NODE_ENV === 'development') {
    console.error(`❌ [${req.method} ${req.originalUrl}]`, err);
  } else {
    console.error(`❌ [${req.method} ${req.originalUrl}] ${message}`);
  }

  // Risposta al client. Stack trace SOLO in dev (non esporre interni in prod).
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
