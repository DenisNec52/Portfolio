/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/ANALYTICSROUTES.JS — Endpoint analytics
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * NOTE:
 * - /track è PUBBLICO (chiamato da ogni pageview del frontend) ma rate-limited
 *   tramite globalLimiter di app.js
 * - /summary e /timeseries sono ADMIN (dati aggregati per dashboard)
 */

const express = require('express');
const { body } = require('express-validator');

const analyticsController = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const trackValidators = [
  body('type')
    .optional()
    .isIn(['pageview', 'click', 'download', 'form_submit', 'event'])
    .withMessage('Tipo evento non valido'),
  body('path').isString().trim().notEmpty().withMessage('Path obbligatorio'),
  body('referrer').optional().isString(),
  body('sessionId').optional().isString(),
  body('metadata').optional().isObject(),
];

router.post('/track', trackValidators, runValidation, analyticsController.trackEvent);
router.get('/summary', protect, adminOnly, analyticsController.getSummary);
router.get('/timeseries', protect, adminOnly, analyticsController.getTimeseries);

module.exports = router;
