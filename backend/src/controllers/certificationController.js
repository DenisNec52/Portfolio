/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/CERTIFICATIONCONTROLLER.JS — Certificazioni + titoli di studio
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Pattern CRUD standard. Gestisce due "tipi" tramite il campo `type`:
 *   - certification → certificato professionale (Epicode, Cisco, ecc.)
 *   - education     → titolo scolastico (diploma, licenza media)
 *
 * Il frontend filtra/raggruppa via query ?type=education.
 */

const Certification = require('../models/Certification');
const asyncHandler = require('../utils/asyncHandler');
const imageService = require('../services/imageService');

/**
 * @desc    Lista certificazioni (pubblico)
 * @route   GET /api/certifications
 * @access  Public
 * @query   ?type=certification|education
 */
const getCertifications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.type) filter.type = req.query.type;

  const certifications = await Certification.find(filter)
    .sort({ issueDate: -1, order: 1 })
    .lean();

  res.status(200).json({
    success: true,
    count: certifications.length,
    data: certifications,
  });
});

const getCertificationById = asyncHandler(async (req, res) => {
  const cert = await Certification.findById(req.params.id);
  if (!cert) {
    res.status(404);
    throw new Error('Certificazione non trovata');
  }
  res.status(200).json({ success: true, data: cert });
});

const createCertification = asyncHandler(async (req, res) => {
  const allowed = [
    'title', 'issuer', 'type', 'issueDate', 'expiryDate', 'startDate',
    'credentialId', 'credentialUrl', 'image', 'skills',
    'grade', 'eqfLevel', 'location', 'order',
  ];
  const data = {};
  for (const k of allowed) if (req.body[k] !== undefined) data[k] = req.body[k];

  const cert = await Certification.create(data);
  res.status(201).json({ success: true, message: 'Certificazione creata', data: cert });
});

const updateCertification = asyncHandler(async (req, res) => {
  const cert = await Certification.findById(req.params.id);
  if (!cert) {
    res.status(404);
    throw new Error('Certificazione non trovata');
  }

  const oldImagePublicId = cert.image?.publicId;

  const allowed = [
    'title', 'issuer', 'type', 'issueDate', 'expiryDate', 'startDate',
    'credentialId', 'credentialUrl', 'image', 'skills',
    'grade', 'eqfLevel', 'location', 'order',
  ];
  for (const k of allowed) if (req.body[k] !== undefined) cert[k] = req.body[k];

  await cert.save();

  const newImagePublicId = cert.image?.publicId;
  if (oldImagePublicId && oldImagePublicId !== newImagePublicId) {
    await imageService.deleteFromCloudinary(oldImagePublicId);
  }

  res.status(200).json({ success: true, message: 'Certificazione aggiornata', data: cert });
});

const deleteCertification = asyncHandler(async (req, res) => {
  const cert = await Certification.findById(req.params.id);
  if (!cert) {
    res.status(404);
    throw new Error('Certificazione non trovata');
  }

  if (cert.image?.publicId) {
    await imageService.deleteFromCloudinary(cert.image.publicId);
  }

  await cert.deleteOne();
  res.status(200).json({ success: true, message: 'Certificazione eliminata' });
});

module.exports = {
  getCertifications,
  getCertificationById,
  createCertification,
  updateCertification,
  deleteCertification,
};
