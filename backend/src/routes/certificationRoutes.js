/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/CERTIFICATIONROUTES.JS — Endpoint certificazioni / titoli di studio
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const certificationController = require('../controllers/certificationController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const certificationValidators = [
  body('title').isString().trim().notEmpty().withMessage('Titolo obbligatorio'),
  body('issuer').isString().trim().notEmpty().withMessage('Ente emittente obbligatorio'),
  body('issueDate').isISO8601().withMessage('Data rilascio non valida'),
  body('expiryDate').optional({ nullable: true }).isISO8601(),
  body('startDate').optional({ nullable: true }).isISO8601(),
  body('type').optional().isIn(['certification', 'education']),
  body('credentialUrl').optional({ checkFalsy: true }).isURL().withMessage('URL non valido'),
  body('skills').optional().isArray(),
  body('eqfLevel').optional({ nullable: true }).isInt({ min: 1, max: 8 }),
  body('order').optional().isInt(),
];

router.get('/', certificationController.getCertifications);
router.get('/:id', protect, adminOnly, certificationController.getCertificationById);
router.post('/', protect, adminOnly, certificationValidators, runValidation, certificationController.createCertification);
router.put('/:id', protect, adminOnly, certificationValidators, runValidation, certificationController.updateCertification);
router.delete('/:id', protect, adminOnly, certificationController.deleteCertification);

module.exports = router;
