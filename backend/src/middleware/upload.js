/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/UPLOAD.JS — Configurazione Multer per upload → Cloudinary
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Configura Multer (middleware Express per multipart/form-data) usando come
 * storage quello di Cloudinary (configurato in config/cloudinary.js).
 *
 * EFFETTO:
 * Quando una rotta usa `upload.single('image')` come middleware:
 *   1. Il client manda un form-data con campo "image" = file
 *   2. Multer intercetta il file
 *   3. Lo passa a CloudinaryStorage
 *   4. CloudinaryStorage uploadsa su Cloudinary e ritorna url/public_id
 *   5. Il controller riceve `req.file` con { path: url, filename: publicId, ... }
 *
 * LIMITI:
 * - max file size: 10MB (alzabile, ma attento al tempo di upload)
 * - MIME types: solo immagini e PDF
 */

const multer = require('multer');
const { cloudinaryStorage } = require('../config/cloudinary');

/**
 * Filtro MIME: accetta solo tipi di file attesi.
 *
 * Multer chiama questa funzione prima di processare il file.
 * Chiamare cb(null, true) → accetta
 * Chiamare cb(new Error(...)) → rifiuta
 */
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Formato file non supportato: ${file.mimetype}`), false);
  }
};

/**
 * Istanza Multer configurata.
 */
const upload = multer({
  storage: cloudinaryStorage,
  fileFilter,
  limits: {
    // 10 MB in byte
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = upload;
