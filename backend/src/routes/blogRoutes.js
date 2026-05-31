/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/BLOGROUTES.JS — Endpoint /api/blog/*
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const {
  getPosts,
  getPostBySlug,
  getAllPostsAdmin,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/blogController');

const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

const validations = [
  body('title').optional().trim().isLength({ min: 1, max: 200 }),
  body('content').optional().isLength({ min: 1, max: 100000 }),
  body('excerpt').optional().isLength({ max: 500 }),
  body('status').optional().isIn(['published', 'draft']),
  body('tags').optional().isArray(),
];

router.get('/', getPosts);
router.get('/admin/all', protect, adminOnly, getAllPostsAdmin);

router.post(
  '/',
  protect,
  adminOnly,
  [
    body('title').trim().notEmpty().withMessage('Titolo obbligatorio'),
    body('content').trim().notEmpty().withMessage('Contenuto obbligatorio'),
    ...validations,
  ],
  runValidation,
  createPost
);

router.put('/:id', protect, adminOnly, validations, runValidation, updatePost);
router.delete('/:id', protect, adminOnly, deletePost);

router.get('/:slug', getPostBySlug);

module.exports = router;
