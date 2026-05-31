/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/PROJECTROUTES.JS — Endpoint progetti
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * IMPORTANTE - ORDINE DELLE ROTTE:
 * Le rotte specifiche (/admin/all, /admin/:id) DEVONO essere dichiarate PRIMA
 * di quelle parametriche (/:slug). Express le valuta in ordine: se /:slug fosse
 * prima, intercetterebbe anche /admin (slug = "admin") e non arriveremmo mai
 * a getAdminProjects.
 */

const express = require('express');
const { body } = require('express-validator');

const projectController = require('../controllers/projectController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const projectValidators = [
  body('title').isString().trim().notEmpty().withMessage('Titolo obbligatorio'),
  body('shortDescription')
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 300 })
    .withMessage('Descrizione breve obbligatoria, max 300 caratteri'),
  body('fullDescription').optional().isString().isLength({ max: 10000 }),
  body('technologies').optional().isArray(),
  body('category')
    .optional()
    .isIn(['web', 'mobile', 'desktop', 'api', 'other'])
    .withMessage('Categoria non valida'),
  body('liveUrl').optional({ checkFalsy: true }).isURL().withMessage('URL non valido'),
  body('repoUrl').optional({ checkFalsy: true }).isURL().withMessage('URL non valido'),
  body('featured').optional().isBoolean(),
  body('order').optional().isInt(),
  body('status').optional().isIn(['published', 'draft']),
];

// ─── ADMIN (devono venire prima delle rotte parametriche pubbliche) ─────────
router.get('/admin/all', protect, adminOnly, projectController.getAdminProjects);
router.get('/admin/:id', protect, adminOnly, projectController.getProjectById);
router.post(
  '/',
  protect,
  adminOnly,
  projectValidators,
  runValidation,
  projectController.createProject
);
router.put(
  '/:id',
  protect,
  adminOnly,
  projectValidators,
  runValidation,
  projectController.updateProject
);
router.delete('/:id', protect, adminOnly, projectController.deleteProject);

// ─── PUBBLICHE ──────────────────────────────────────────────────────────────
router.get('/', projectController.getPublicProjects);
router.get('/:slug', projectController.getProjectBySlug);

module.exports = router;
