/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/PERSONALINFOROUTES.JS — Endpoint Hero/About
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const personalInfoController = require('../controllers/personalInfoController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

/**
 * Validatori per l'update.
 * Tutti optional perché update è parziale: passi solo i campi che vuoi cambiare.
 */
const updateValidators = [
  body('fullName').optional().isString().trim().notEmpty().withMessage('Nome non valido'),
  body('title').optional().isString().trim().notEmpty().withMessage('Titolo non valido'),
  body('tagline').optional().isString().trim().isLength({ max: 300 }),
  body('bio').optional().isString().trim().isLength({ max: 2000 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('highlights').optional().isArray().withMessage('highlights deve essere un array'),
  body('socials').optional().isObject().withMessage('socials deve essere un oggetto'),
];

router.get('/', personalInfoController.getPersonalInfo);

router.put(
  '/',
  protect,
  adminOnly,
  updateValidators,
  runValidation,
  personalInfoController.updatePersonalInfo
);

module.exports = router;
