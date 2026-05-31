/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/SKILLROUTES.JS — Endpoint skill
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const skillController = require('../controllers/skillController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const skillValidators = [
  body('name').isString().trim().notEmpty().withMessage('Nome obbligatorio').isLength({ max: 100 }),
  body('category')
    .optional()
    .isIn(['webdev', 'industrial', 'digital', 'languages', 'other'])
    .withMessage('Categoria non valida'),
  body('level').optional().isInt({ min: 0, max: 100 }).withMessage('Livello 0-100'),
  body('yearsOfExperience').optional().isInt({ min: 0 }),
  body('order').optional().isInt(),
];

router.get('/', skillController.getSkills);
router.get('/:id', protect, adminOnly, skillController.getSkillById);
router.post('/', protect, adminOnly, skillValidators, runValidation, skillController.createSkill);
router.put('/:id', protect, adminOnly, skillValidators, runValidation, skillController.updateSkill);
router.delete('/:id', protect, adminOnly, skillController.deleteSkill);

module.exports = router;
