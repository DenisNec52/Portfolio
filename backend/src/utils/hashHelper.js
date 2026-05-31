/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * UTILS/HASHHELPER.JS — Hashing IP per privacy analytics
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * PROBLEMA:
 * Vogliamo contare VISITATORI UNICI (quanti IP diversi hanno visitato)
 * senza però memorizzare gli IP in chiaro, che sono dati personali (GDPR).
 *
 * SOLUZIONE:
 * Hash SHA-256 dell'IP con un salt fisso (JWT_SECRET).
 * - Stessi IP → stesso hash (possiamo dedupare)
 * - Hash → impossibile risalire all'IP originale
 * - Con salt → impossibile pre-computare tabelle di hash comuni
 *
 * NOTA: crypto è modulo built-in di Node, non serve installare nulla.
 */

const crypto = require('crypto');

/**
 * Hasha una stringa (tipicamente un IP) con SHA-256 + salt.
 *
 * @param {string} value - Stringa da hashare
 * @returns {string} Hash hex di 64 caratteri, oppure '' se input vuoto
 */
const hashString = (value) => {
  if (!value) return '';
  // Il salt lo prendiamo da JWT_SECRET: è già un segreto di deployment,
  // non serve aggiungere un'altra variabile ambiente.
  const salt = process.env.JWT_SECRET || 'default-salt-change-me';
  return crypto
    .createHash('sha256')
    .update(value + salt)
    .digest('hex');
};

module.exports = { hashString };
