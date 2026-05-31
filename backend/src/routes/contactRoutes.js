/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROUTES/CONTACTROUTES.JS — Endpoint /api/contact/*
 * ═══════════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const { body } = require('express-validator');

const {
  sendMessage,
  getMessages,
  markAsRead,
  markAsReplied,
  deleteMessage,
} = require('../controllers/contactController');

const { protect, adminOnly } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');

const router = express.Router();

// PUBLIC: invio messaggio
router.post(
  '/',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Nome: 2-100 caratteri'),
    body('email').trim().isEmail().normalizeEmail().withMessage('Email non valida'),
    body('subject').optional().trim().isLength({ max: 200 }),
    body('message')
      .trim()
      .isLength({ min: 10, max: 5000 })
      .withMessage('Messaggio: 10-5000 caratteri'),
  ],
  runValidation,
  sendMessage
);

// ADMIN
router.get('/', protect, adminOnly, getMessages);
router.patch('/:id/read', protect, adminOnly, markAsRead);
router.patch('/:id/replied', protect, adminOnly, markAsReplied);
router.delete('/:id', protect, adminOnly, deleteMessage);

module.exports = router;
