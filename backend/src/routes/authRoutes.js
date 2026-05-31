/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/AUTHROUTES.JS — Endpoint di autenticazione
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Endpoint definiti:
 *   POST /api/auth/login    → login (rate-limited stretto + validazione)
 *   POST /api/auth/logout   → logout (richiede sessione attiva)
 *   GET  /api/auth/me       → info utente loggato (richiede sessione)
 *   PUT  /api/auth/password → cambio password (richiede sessione + validazione)
 *
 * MIDDLEWARE PIPELINE per /login:
 *   loginLimiter → validazione (body) → runValidation → controller
 *
 * MIDDLEWARE PIPELINE per rotte protette:
 *   protect → adminOnly → controller
 */

const express = require('express');
const { body } = require('express-validator');

const authController = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { runValidation } = require('../middleware/validate');

// Express router: mini-istanza di Express per raggruppare rotte di un dominio.
// Verrà montato in app.js con app.use('/api/auth', authRoutes).
const router = express.Router();

/**
 * Validatori riutilizzabili.
 * Definirli qui (e non in linea) li rende leggibili e riutilizzabili.
 */
const loginValidators = [
  body('email')
    .isEmail()
    .withMessage('Email non valida')
    .trim()
    .toLowerCase(),            // solo trim spazi + lowercase, NIENTE rimozione punti
  body('password')
    .isString()
    .withMessage('Password obbligatoria')
    .isLength({ min: 1 })
    .withMessage('Password obbligatoria'),
];

const changePasswordValidators = [
  body('currentPassword')
    .isString()
    .isLength({ min: 1 })
    .withMessage('Password corrente obbligatoria'),
  body('newPassword')
    .isString()
    .isLength({ min: 8 })
    .withMessage('La nuova password deve essere di almeno 8 caratteri'),
];

// ────────────────────────────────────────────────────────────────────────────
// ROTTE PUBBLICHE
// ────────────────────────────────────────────────────────────────────────────

router.post(
  '/login',
  loginLimiter,           // max 5 tentativi/15min per IP
  loginValidators,
  runValidation,
  authController.login
);

// ────────────────────────────────────────────────────────────────────────────
// ROTTE PROTETTE
// ────────────────────────────────────────────────────────────────────────────

router.post('/logout', protect, adminOnly, authController.logout);
router.get('/me', protect, adminOnly, authController.getMe);
router.put(
  '/password',
  protect,
  adminOnly,
  changePasswordValidators,
  runValidation,
  authController.changePassword
);

module.exports = router;
