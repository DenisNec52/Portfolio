/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/TRACKER.JS — Helper per parsing visita
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Funzione `buildVisitData(req, extra)` che estrae e struttura i dati per creare
 * un documento Visit: parsa user-agent, hasha IP, normalizza device.
 *
 * PERCHÉ È UN "MIDDLEWARE" SEPARATO:
 * Non è un classico middleware Express (.use), ma è un HELPER usato dal
 * controller analytics (POST /api/analytics/track). La logica è isolata qui
 * per riutilizzo potenziale (es. se in futuro aggiungi tracking lato server
 * per endpoint specifici).
 *
 * PRIVACY:
 * - IP hashato SHA-256 + salt (non salvato in chiaro)
 * - Nessun cookie di tracking persistente (lato client useremo sessionStorage
 *   con un UUID che vive solo nella sessione)
 */

// ua-parser-js: libreria che parsa lo user-agent HTTP e restituisce
// {browser, device, os} in formato strutturato.
const { UAParser } = require('ua-parser-js');
const { hashString } = require('../utils/hashHelper');

/**
 * Normalizza il tipo device da ua-parser a un enum ristretto.
 *
 * ua-parser può restituire: mobile, tablet, console, smarttv, wearable, embedded, undefined.
 * Noi semplifichiamo: desktop / mobile / tablet / unknown.
 */
const normalizeDevice = (parsed) => {
  const type = parsed.device?.type;
  if (type === 'mobile') return 'mobile';
  if (type === 'tablet') return 'tablet';
  // Se device.type è undefined, è quasi certamente desktop (browser PC).
  if (!type) return 'desktop';
  return 'unknown';
};

/**
 * Costruisce l'oggetto dati per un nuovo documento Visit a partire dalla request.
 *
 * @param {import('express').Request} req
 * @param {Object} extra - Dati aggiuntivi passati dal client (type, path, referrer, sessionId, metadata)
 * @returns {Object} oggetto pronto per new Visit({...})
 */
const buildVisitData = (req, extra = {}) => {
  // req.ip funziona grazie a app.set('trust proxy', 1) in app.js:
  // senza quello, dietro a Render/proxy vedremmo sempre l'IP interno.
  const rawIp = req.ip || req.connection?.remoteAddress || '';
  const userAgent = req.headers['user-agent'] || '';

  const parser = new UAParser(userAgent);
  const parsed = parser.getResult();

  return {
    type: extra.type || 'pageview',
    path: extra.path || req.originalUrl || '/',
    referrer: extra.referrer || req.headers.referer || '',

    // IP hashato: usabile per contare unici, non per identificare
    ip: hashString(rawIp),

    userAgent,
    device: normalizeDevice(parsed),
    browser: parsed.browser?.name || '',
    os: parsed.os?.name || '',

    // Paese: senza un servizio geo-IP (MaxMind, ipapi.co) non possiamo inferirlo
    // affidabilmente lato backend. Lo lasciamo vuoto per ora, ma il campo c'è
    // se vuoi abilitarlo in futuro.
    country: extra.country || '',

    sessionId: extra.sessionId || '',
    metadata: extra.metadata || {},
  };
};

module.exports = { buildVisitData };
