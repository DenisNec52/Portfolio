/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/RATELIMITER.JS — Rate limiting (anti abuse)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Limita il numero di richieste per IP in una finestra temporale. Protegge:
 *   - login (brute-force password → limite stretto, es. 5/15min)
 *   - API in generale (scraping / DDoS soft → limite largo, es. 100/15min)
 *
 * STORAGE:
 * express-rate-limit di default salva i contatori in memoria (MemoryStore).
 * OK per istanza singola (Render free tier). Se in futuro avrai più istanze
 * (scaling orizzontale) serve uno store condiviso tipo Redis. Per ora è ok.
 *
 * NOTA SU RENDER / PROXY:
 * Render (come qualsiasi reverse proxy) mette il vero IP nell'header
 * X-Forwarded-For. Senza configurare `trust proxy` in Express, tutti gli IP
 * sembrerebbero essere quello del proxy (127.0.0.1 o interno) e il rate limit
 * bloccherebbe tutti. In app.js impostiamo `app.set('trust proxy', 1)`.
 */

const rateLimit = require('express-rate-limit');

// Finestra in millisecondi (RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).
// Default 15 minuti.
const windowMs =
  (parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 10) || 15) * 60 * 1000;

/**
 * Rate limiter GENERALE: applicato a tutte le rotte /api/*.
 * Default 100 richieste / 15 minuti per IP.
 */
const globalLimiter = rateLimit({
  windowMs,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,

  // Messaggio in caso di limite superato
  message: {
    success: false,
    message: 'Troppe richieste. Riprova tra qualche minuto.',
  },

  // Header "RateLimit-*" standard conformi RFC. Il frontend può leggerli.
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter LOGIN: applicato solo a POST /api/auth/login.
 * Più restrittivo: 5 tentativi / 15 minuti per IP.
 *
 * Difesa contro brute-force: anche con password debole, 5 tentativi ogni 15min
 * significa 480 tentativi/giorno per IP. Per bucare una password di 8 caratteri
 * random servirebbero ~10^12 tentativi → impossibile.
 */
const loginLimiter = rateLimit({
  windowMs,
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX, 10) || 5,

  // skipSuccessfulRequests: true → non consumare il budget se il login riesce.
  // Significa: l'IP può loggarsi 100 volte al giorno (OK uso normale), ma se
  // sbaglia password 5 volte di fila, viene bloccato per 15 minuti.
  skipSuccessfulRequests: true,

  message: {
    success: false,
    message: 'Troppi tentativi di login. Riprova tra 15 minuti.',
  },

  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { globalLimiter, loginLimiter };
