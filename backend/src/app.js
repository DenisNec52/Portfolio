/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * APP.JS — Configurazione Express (middleware + routes)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Costruisce l'oggetto `app` di Express e lo esporta. NON avvia il server:
 * questo è compito di server.js. Separare app.js da server.js permette di
 * importare l'app per testarla (es. con supertest) senza aprire una porta.
 *
 * ORDINE DEI MIDDLEWARE:
 * Express valuta i middleware nell'ordine in cui sono dichiarati.
 * L'ordine corretto è cruciale, ad esempio:
 *   1. trust proxy (per IP corretti su Render)
 *   2. helmet (security headers, prima di tutto)
 *   3. cors (prima del body parser, così il preflight OPTIONS è gestito presto)
 *   4. compression (deve precedere le response per comprimere)
 *   5. body parsers (json, urlencoded)
 *   6. cookie-parser (prima dei middleware che leggono cookie, es. auth)
 *   7. mongo-sanitize (prima di toccare i dati)
 *   8. logging
 *   9. rate limiter
 *   10. routes
 *   11. notFound
 *   12. errorHandler (ULTIMO, deve catturare tutto)
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

// Middleware custom
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

// Routes
const authRoutes = require('./routes/authRoutes');
const personalInfoRoutes = require('./routes/personalInfoRoutes');
const projectRoutes = require('./routes/projectRoutes');
const skillRoutes = require('./routes/skillRoutes');
const experienceRoutes = require('./routes/experienceRoutes');
const certificationRoutes = require('./routes/certificationRoutes');
const blogRoutes = require('./routes/blogRoutes');
const contactRoutes = require('./routes/contactRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Crea istanza Express
const app = express();

// ─── 1. TRUST PROXY ─────────────────────────────────────────────────────────
// Render (e qualsiasi reverse proxy/load balancer) mette il vero IP del client
// nell'header "X-Forwarded-For". Senza questa configurazione, req.ip sarebbe
// sempre l'IP interno del proxy.
// Valore "1" = fidati di 1 hop di proxy (sufficiente per Render). Più hop,
// numero maggiore. Mai "true" in prod (insicuro: chiunque potrebbe spoofare).
app.set('trust proxy', 1);

// ─── 2. SECURITY HEADERS (helmet) ───────────────────────────────────────────
// Helmet imposta una collezione di header HTTP di sicurezza:
//   - X-Frame-Options (anti clickjacking)
//   - X-Content-Type-Options (anti MIME sniffing)
//   - Strict-Transport-Security (forza HTTPS)
//   - Content-Security-Policy (controllo origini caricate)
//   ... e altri
// La config default è ottima per API JSON.
app.use(helmet({
  // crossOriginResourcePolicy: per servire risorse cross-origin (immagini Cloudinary
  // mostrate dal frontend Vercel) impostiamo "cross-origin" invece del default
  // restrittivo "same-origin"
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ─── 3. CORS ────────────────────────────────────────────────────────────────
// CORS = Cross-Origin Resource Sharing.
// Quando il frontend (es. portfolio.vercel.app) chiama l'API (api.render.com),
// il browser per default blocca la richiesta perché è cross-origin.
// CORS dice al browser quali origin sono autorizzati.
//
// origin: lista letta da CORS_ORIGIN (.env), separata da virgola.
// credentials: true → permette al browser di mandare il cookie httpOnly.
//   ATTENZIONE: con credentials=true, origin NON può essere "*". Deve essere
//   una whitelist esplicita.
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Richieste senza origin (es. Postman, curl) → permesse
      if (!origin) return callback(null, true);
      // Origin in whitelist → permesso
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // Altrimenti → bloccato
      return callback(new Error(`CORS bloccato per origin: ${origin}`));
    },
    credentials: true,                         // permette i cookie cross-origin
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── 4. COMPRESSION ─────────────────────────────────────────────────────────
// Comprime le response con gzip/brotli. Riduce il payload del 70-80% sui JSON.
// Trasparente: il browser decomprime automaticamente.
app.use(compression());

// ─── 5. BODY PARSERS ────────────────────────────────────────────────────────
// express.json() parsa Content-Type: application/json → req.body
// limit '1mb' protegge da payload enormi che potrebbero esaurire memoria.
app.use(express.json({ limit: '1mb' }));

// express.urlencoded() parsa form HTML classici (Content-Type: application/x-www-form-urlencoded).
// extended: false → usa querystring nativo. true → usa qs (più espressivo).
// Per una API JSON pura non servirebbe ma lo lasciamo per robustezza.
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// ─── 6. COOKIE PARSER ───────────────────────────────────────────────────────
// Popola req.cookies con i cookie ricevuti. Necessario per il middleware auth
// che legge il cookie "token".
app.use(cookieParser());

// ─── 7. MONGO SANITIZE ──────────────────────────────────────────────────────
// Rimuove caratteri MongoDB pericolosi ($, .) dai campi req.body, req.query,
// req.params. Difesa contro NoSQL injection: senza questo, un attaccante
// potrebbe mandare {"email": {"$gt": ""}} per bypassare login.
app.use(mongoSanitize());

// ─── 8. LOGGING ─────────────────────────────────────────────────────────────
// Morgan logga ogni richiesta nel terminale.
// In dev: formato 'dev' colorato e dettagliato (METHOD URL STATUS - TIME ms)
// In prod: formato 'combined' (Apache log style, più informativo per audit)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ─── 9. RATE LIMITING GLOBALE ───────────────────────────────────────────────
// Applicato a TUTTE le rotte sotto /api. Il loginLimiter (più stretto) è
// applicato in più sopra a /api/auth/login dentro authRoutes.
app.use('/api', globalLimiter);

// ─── 10. HEALTHCHECK ────────────────────────────────────────────────────────
// Endpoint usato da Render (e altri provider) per verificare che il servizio
// sia vivo. Render fa una GET a "/" o un path configurato ogni tanto: se
// risponde 200, il servizio è considerato healthy.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Portfolio API — servizio attivo',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// ─── 11. ROUTES ─────────────────────────────────────────────────────────────
// Montiamo ogni router al suo prefisso.
// Convenzione: /api/<risorsa>
app.use('/api/auth', authRoutes);
app.use('/api/personal-info', personalInfoRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/certifications', certificationRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);

// ─── 12. ERROR HANDLERS (ULTIMI) ────────────────────────────────────────────
// notFound deve venire DOPO tutte le routes: se nessuna ha matchato, è un 404.
app.use(notFound);

// errorHandler è davvero l'ultimo: cattura TUTTI gli errori passati con next(err).
// La sua firma a 4 parametri (err, req, res, next) lo rende riconoscibile
// da Express come "error middleware".
app.use(errorHandler);

module.exports = app;
