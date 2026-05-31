/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/SKILLCONTROLLER.JS — Competenze
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Stesso pattern CRUD di projectController, semplificato:
 * - Le skill non hanno status draft/published (sono sempre visibili)
 * - Non hanno immagini Cloudinary, solo classi icona Font Awesome
 * - Niente slug
 *
 * GET pubblico: ritorna tutte le skill, raggruppabili lato frontend per categoria.
 */

const Skill = require('../models/Skill');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Lista skill (pubblico)
 * @route   GET /api/skills
 * @access  Public
 * @query   ?category=webdev
 */
const getSkills = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;

  const skills = await Skill.find(filter)
    .sort({ category: 1, order: 1, level: -1 })
    .lean();

  res.status(200).json({
    success: true,
    count: skills.length,
    data: skills,
  });
});

/**
 * @desc    Singola skill per ID (admin)
 * @route   GET /api/skills/:id
 * @access  Admin
 */
const getSkillById = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    res.status(404);
    throw new Error('Skill non trovata');
  }
  res.status(200).json({ success: true, data: skill });
});

/**
 * @desc    Crea skill
 * @route   POST /api/skills
 * @access  Admin
 */
const createSkill = asyncHandler(async (req, res) => {
  const allowed = ['name', 'category', 'level', 'icon', 'color', 'yearsOfExperience', 'order'];
  const data = {};
  for (const k of allowed) if (req.body[k] !== undefined) data[k] = req.body[k];

  const skill = await Skill.create(data);
  res.status(201).json({ success: true, message: 'Skill creata', data: skill });
});

/**
 * @desc    Aggiorna skill
 * @route   PUT /api/skills/:id
 * @access  Admin
 */
const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    res.status(404);
    throw new Error('Skill non trovata');
  }

  const allowed = ['name', 'category', 'level', 'icon', 'color', 'yearsOfExperience', 'order'];
  for (const k of allowed) if (req.body[k] !== undefined) skill[k] = req.body[k];

  await skill.save();
  res.status(200).json({ success: true, message: 'Skill aggiornata', data: skill });
});

/**
 * @desc    Elimina skill
 * @route   DELETE /api/skills/:id
 * @access  Admin
 */
const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) {
    res.status(404);
    throw new Error('Skill non trovata');
  }
  await skill.deleteOne();
  res.status(200).json({ success: true, message: 'Skill eliminata' });
});

module.exports = {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
};
