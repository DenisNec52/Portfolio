/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/UPLOADROUTES.JS — Endpoint /api/upload/*
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const { uploadImage, removeImage } = require('../controllers/uploadController');
const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

/**
 * POST /api/upload/image
 *
 * Middleware chain:
 *   1. protect          → richiede login admin
 *   2. adminOnly        → role check
 *   3. upload.single    → multer parsa il form-data, uppa su Cloudinary,
 *                         popola req.file. Il nome campo deve essere "image".
 *   4. uploadImage      → controller restituisce metadati
 */
router.post('/image', protect, adminOnly, upload.single('image'), uploadImage);

/**
 * DELETE /api/upload/image
 * Body: { publicId }
 */
router.delete(
  '/image',
  protect,
  adminOnly,
  [body('publicId').trim().notEmpty().withMessage('publicId obbligatorio')],
  runValidation,
  removeImage
);

module.exports = router;
