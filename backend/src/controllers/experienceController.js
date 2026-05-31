/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/EXPERIENCECONTROLLER.JS — Esperienze lavorative
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Pattern CRUD standard. Differenze rispetto a skill:
 * - Ha un sub-document immagine (companyLogo) → cancellazione Cloudinary su
 *   delete/update logo
 * - Ordinamento di default: per startDate discendente (più recente in alto)
 */

const Experience = require('../models/Experience');
const asyncHandler = require('../utils/asyncHandler');
const imageService = require('../services/imageService');

/**
 * @desc    Lista esperienze (pubblico)
 * @route   GET /api/experiences
 * @access  Public
 */
const getExperiences = asyncHandler(async (req, res) => {
  const experiences = await Experience.find()
    .sort({ current: -1, startDate: -1 })  // current prima, poi cronologico
    .lean();

  res.status(200).json({
    success: true,
    count: experiences.length,
    data: experiences,
  });
});

/**
 * @desc    Singola esperienza per ID (admin)
 * @route   GET /api/experiences/:id
 * @access  Admin
 */
const getExperienceById = asyncHandler(async (req, res) => {
  const experience = await Experience.findById(req.params.id);
  if (!experience) {
    res.status(404);
    throw new Error('Esperienza non trovata');
  }
  res.status(200).json({ success: true, data: experience });
});

const createExperience = asyncHandler(async (req, res) => {
  const allowed = [
    'role', 'company', 'companyLogo', 'location', 'type',
    'startDate', 'endDate', 'current', 'description',
    'responsibilities', 'technologies', 'order',
  ];
  const data = {};
  for (const k of allowed) if (req.body[k] !== undefined) data[k] = req.body[k];

  const experience = await Experience.create(data);
  res.status(201).json({ success: true, message: 'Esperienza creata', data: experience });
});

const updateExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.findById(req.params.id);
  if (!experience) {
    res.status(404);
    throw new Error('Esperienza non trovata');
  }

  const oldLogoPublicId = experience.companyLogo?.publicId;

  const allowed = [
    'role', 'company', 'companyLogo', 'location', 'type',
    'startDate', 'endDate', 'current', 'description',
    'responsibilities', 'technologies', 'order',
  ];
  for (const k of allowed) if (req.body[k] !== undefined) experience[k] = req.body[k];

  await experience.save();

  // Se logo cambiato, cancella vecchio
  const newLogoPublicId = experience.companyLogo?.publicId;
  if (oldLogoPublicId && oldLogoPublicId !== newLogoPublicId) {
    await imageService.deleteFromCloudinary(oldLogoPublicId);
  }

  res.status(200).json({ success: true, message: 'Esperienza aggiornata', data: experience });
});

const deleteExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.findById(req.params.id);
  if (!experience) {
    res.status(404);
    throw new Error('Esperienza non trovata');
  }

  if (experience.companyLogo?.publicId) {
    await imageService.deleteFromCloudinary(experience.companyLogo.publicId);
  }

  await experience.deleteOne();
  res.status(200).json({ success: true, message: 'Esperienza eliminata' });
});

module.exports = {
  getExperiences,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
};
