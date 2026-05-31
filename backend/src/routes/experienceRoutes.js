/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/EXPERIENCEROUTES.JS — Endpoint esperienze
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const experienceController = require('../controllers/experienceController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const experienceValidators = [
  body('role').isString().trim().notEmpty().withMessage('Ruolo obbligatorio'),
  body('company').isString().trim().notEmpty().withMessage('Azienda obbligatoria'),
  body('startDate').isISO8601().withMessage('Data inizio non valida (formato ISO8601)'),
  body('endDate').optional({ nullable: true }).isISO8601().withMessage('Data fine non valida'),
  body('current').optional().isBoolean(),
  body('type')
    .optional()
    .isIn(['full-time', 'part-time', 'freelance', 'internship', 'contract']),
  body('description').optional().isString().isLength({ max: 2000 }),
  body('responsibilities').optional().isArray(),
  body('technologies').optional().isArray(),
];

router.get('/', experienceController.getExperiences);
router.get('/:id', protect, adminOnly, experienceController.getExperienceById);
router.post('/', protect, adminOnly, experienceValidators, runValidation, experienceController.createExperience);
router.put('/:id', protect, adminOnly, experienceValidators, runValidation, experienceController.updateExperience);
router.delete('/:id', protect, adminOnly, experienceController.deleteExperience);

module.exports = router;
