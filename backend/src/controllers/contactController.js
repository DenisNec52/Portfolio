/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/CONTACTCONTROLLER.JS — Contact form
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Submission pubblica (chiunque può inviare). Salva in DB SEMPRE, e se
 * MailerSend è abilitato spedisce notifica email all'admin.
 */

const Message = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');
const { sendContactNotification } = require('../services/emailService');

const sendMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const ip = req.ip || '';
  const userAgent = req.headers['user-agent'] || '';

  const newMessage = await Message.create({
    name,
    email,
    subject: subject || '(nessun oggetto)',
    message,
    ip,
    userAgent,
  });

  // Fire-and-forget: non await, non blocca la risposta utente
  sendContactNotification({ name, email, subject, message }).catch((err) => {
    console.warn('⚠️  Notifica email contact form fallita:', err.message);
  });

  res.status(201).json({
    success: true,
    message: 'Messaggio inviato! Ti risponderò appena possibile.',
    data: { id: newMessage._id },
  });
});

const getMessages = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.unread === 'true') filter.read = false;

  const messages = await Message.find(filter).sort({ createdAt: -1 });
  const unreadCount = await Message.countDocuments({ read: false });

  res.json({
    success: true,
    data: messages,
    meta: { unreadCount },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true }
  );
  if (!message) {
    res.status(404);
    throw new Error('Messaggio non trovato');
  }
  res.json({ success: true, data: message });
});

const markAsReplied = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { replied: true, read: true },
    { new: true }
  );
  if (!message) {
    res.status(404);
    throw new Error('Messaggio non trovato');
  }
  res.json({ success: true, data: message });
});

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('Messaggio non trovato');
  }
  res.json({ success: true, message: 'Messaggio eliminato' });
});

module.exports = {
  sendMessage,
  getMessages,
  markAsRead,
  markAsReplied,
  deleteMessage,
};
