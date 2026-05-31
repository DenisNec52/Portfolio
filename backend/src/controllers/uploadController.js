/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/UPLOADCONTROLLER.JS — Upload e delete immagini Cloudinary
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Pattern admin upload:
 *   1. Frontend manda multipart/form-data con campo "image" e "resourceType"
 *   2. Multer (middleware) riceve e uploada su Cloudinary
 *   3. Multer popola req.file con { path: cloudinary_url, filename: public_id }
 *   4. Questo controller restituisce { url, publicId } al frontend
 *   5. Frontend salva quei due valori nel form e li manda nel POST/PUT della risorsa
 */

const asyncHandler = require('../utils/asyncHandler');
const { deleteImage } = require('../services/imageService');

/**
 * @desc    Upload immagine
 * @route   POST /api/upload/image
 * @access  Private (admin)
 */
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Nessun file caricato');
  }

  res.status(201).json({
    success: true,
    data: {
      url: req.file.path,
      publicId: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    },
  });
});

/**
 * @desc    Cancella immagine da Cloudinary
 * @route   DELETE /api/upload/image
 * @access  Private (admin)
 *
 * Body: { publicId: "portfolio/projects/abc123" }
 */
const removeImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) {
    res.status(400);
    throw new Error('publicId obbligatorio');
  }

  const result = await deleteImage(publicId);
  res.json({ success: true, data: result });
});

module.exports = { uploadImage, removeImage };
