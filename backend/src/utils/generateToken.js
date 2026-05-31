/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * UTILS/GENERATETOKEN.JS — Helper per JWT (generazione + set cookie)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Due funzioni:
 *   1. generateToken(userId) → crea un JWT firmato con JWT_SECRET
 *   2. sendTokenCookie(res, token) → lo mette in un cookie httpOnly nella response
 *
 * Perché non set-cookie a mano in ogni controller? Centralizziamo le opzioni
 * di sicurezza (httpOnly, secure, sameSite, maxAge) così è impossibile
 * dimenticarsene.
 */

const jwt = require('jsonwebtoken');

/**
 * Genera un JWT firmato contenente l'ID utente.
 *
 * Struttura del JWT:
 *   HEADER.PAYLOAD.SIGNATURE
 * dove:
 *   - HEADER dice "alg: HS256, typ: JWT"
 *   - PAYLOAD contiene i dati (noi mettiamo solo l'id)
 *   - SIGNATURE = HMAC-SHA256(header + payload, JWT_SECRET)
 *
 * Il client NON può modificare il token senza invalidarlo (la firma non tornerebbe).
 *
 * @param {string} userId - ObjectId dell'utente
 * @returns {string} JWT firmato
 */
const generateToken = (userId) => {
  // Payload minimo: solo l'id. Altri dati (email, nome) li carichiamo
  // dal DB in ogni request via middleware/auth, così il token resta piccolo
  // e i dati sono sempre freschi (non stantii nel token).
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Calcola la maxAge del cookie (in ms) dal formato stringa JWT_EXPIRES_IN.
 * jsonwebtoken accetta "7d", "15m", "1h", ma il cookie vuole millisecondi.
 *
 * @param {string} expiresIn - Es. "7d", "1h"
 * @returns {number} Millisecondi
 */
const parseExpiresToMs = (expiresIn) => {
  const match = expiresIn.match(/^(\d+)([smhdw])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000; // default 7 giorni
  const [, num, unit] = match;
  const n = parseInt(num, 10);
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 };
  return n * unitMs[unit];
};

/**
 * Imposta il cookie "token" con il JWT nella response.
 *
 * Opzioni di sicurezza:
 * - httpOnly: il JS lato client NON può leggere il cookie (difesa XSS)
 * - secure: il cookie va solo su HTTPS (in prod). In dev permettiamo HTTP.
 * - sameSite "strict" o "lax":
 *     strict = il cookie NON viene mandato per richieste cross-site
 *     lax = mandato solo per navigazioni top-level GET (default moderno)
 *   Per API separata backend/frontend su domini diversi (es. vercel ↔ render),
 *   serve "none" + secure. Altrimenti il browser blocca il cookie.
 *     In produzione: sameSite=none, secure=true.
 *     In sviluppo: sameSite=lax, secure=false.
 *
 * @param {import('express').Response} res - Response Express
 * @param {string} token - JWT da salvare
 */
const sendTokenCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  const maxAge = parseExpiresToMs(process.env.JWT_EXPIRES_IN || '7d');

  res.cookie('token', token, {
    httpOnly: true,
    secure: isProd,                       // HTTPS-only in prod
    sameSite: isProd ? 'none' : 'lax',    // cross-site in prod
    maxAge,
    path: '/',
    // domain: lascia undefined se vuoto. Render e Vercel richiedono dominio esplicito
    // SOLO se vuoi condividere il cookie tra sottodomini. In setup standard cross-site
    // (front su vercel.app, api su render.com), NON serve domain.
    domain: process.env.COOKIE_DOMAIN || undefined,
  });
};

/**
 * Cancella il cookie "token" (logout).
 * Uguale al set-cookie ma con maxAge=0.
 */
const clearTokenCookie = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 0,
    path: '/',
    domain: process.env.COOKIE_DOMAIN || undefined,
  });
};

module.exports = {
  generateToken,
  sendTokenCookie,
  clearTokenCookie,
};
