/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/PROJECTCONTROLLER.JS — Progetti portfolio
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Sette endpoint per la gestione dei progetti:
 *   - getPublicProjects   → GET pubblico, solo published
 *   - getProjectBySlug    → GET pubblico, dettaglio per slug
 *   - getAdminProjects    → GET admin, tutti (inclusi draft)
 *   - getProjectById      → GET admin, singolo per ID
 *   - createProject       → POST admin
 *   - updateProject       → PUT admin
 *   - deleteProject       → DELETE admin (cancella anche immagini Cloudinary)
 *
 * PATTERN STANDARD CRUD:
 * Questo file è il "template" per gli altri model (Skill, Experience, ecc.).
 * Se capisci questo, gli altri sono variazioni minori.
 *
 * GESTIONE IMMAGINI:
 * Quando aggiorniamo o cancelliamo un progetto, dobbiamo cancellare anche le
 * immagini su Cloudinary (cover + gallery) per non riempire lo storage di
 * orfane. Lo facciamo via imageService.deleteFromCloudinary.
 */

const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const imageService = require('../services/imageService');

// ────────────────────────────────────────────────────────────────────────────
// ROTTE PUBBLICHE
// ────────────────────────────────────────────────────────────────────────────

/**
 * @desc    Lista progetti pubblicati (per il sito pubblico)
 * @route   GET /api/projects
 * @access  Public
 * @query   ?category=web&featured=true&limit=10
 */
const getPublicProjects = asyncHandler(async (req, res) => {
  // Costruzione filtro dinamico da query params
  const filter = { status: 'published' };

  // Filtra per categoria se specificata (?category=web)
  if (req.query.category) {
    filter.category = req.query.category;
  }

  // Filtra per featured (?featured=true)
  if (req.query.featured === 'true') {
    filter.featured = true;
  }

  // Limite paginazione (max 100 per evitare abuso)
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);

  // Query con ordinamento: prima i featured, poi per `order`, poi per data desc
  const projects = await Project.find(filter)
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .limit(limit)
    // .lean() ritorna oggetti JS puri invece di documenti Mongoose.
    // ~3-5x più veloce, perfetto per lista di sola lettura.
    .lean();

  res.status(200).json({
    success: true,
    count: projects.length,
    data: projects,
  });
});

/**
 * @desc    Dettaglio progetto per slug (pubblico)
 * @route   GET /api/projects/:slug
 * @access  Public
 */
const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({
    slug: req.params.slug,
    status: 'published',  // un draft non deve essere accessibile via URL pubblico
  }).lean();

  if (!project) {
    res.status(404);
    throw new Error('Progetto non trovato');
  }

  res.status(200).json({
    success: true,
    data: project,
  });
});

// ────────────────────────────────────────────────────────────────────────────
// ROTTE ADMIN
// ────────────────────────────────────────────────────────────────────────────

/**
 * @desc    Lista TUTTI i progetti (anche draft) per il pannello admin
 * @route   GET /api/projects/admin/all
 * @access  Admin
 */
const getAdminProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find()
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    count: projects.length,
    data: projects,
  });
});

/**
 * @desc    Dettaglio progetto per ID (admin, accede anche a draft)
 * @route   GET /api/projects/admin/:id
 * @access  Admin
 */
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Progetto non trovato');
  }

  res.status(200).json({
    success: true,
    data: project,
  });
});

/**
 * @desc    Crea un nuovo progetto
 * @route   POST /api/projects
 * @access  Admin
 *
 * Lo slug viene generato automaticamente dal hook pre-validate del model.
 */
const createProject = asyncHandler(async (req, res) => {
  // Whitelist dei campi accettati (anti mass-assignment)
  const allowed = [
    'title',
    'shortDescription',
    'fullDescription',
    'technologies',
    'category',
    'coverImage',
    'gallery',
    'liveUrl',
    'repoUrl',
    'featured',
    'order',
    'status',
    'startDate',
    'endDate',
  ];

  const data = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) data[key] = req.body[key];
  }

  const project = await Project.create(data);

  res.status(201).json({
    success: true,
    message: 'Progetto creato',
    data: project,
  });
});

/**
 * @desc    Aggiorna un progetto esistente
 * @route   PUT /api/projects/:id
 * @access  Admin
 *
 * Se cover o gallery cambiano, cancelliamo le vecchie immagini da Cloudinary.
 */
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Progetto non trovato');
  }

  const allowed = [
    'title',
    'shortDescription',
    'fullDescription',
    'technologies',
    'category',
    'coverImage',
    'gallery',
    'liveUrl',
    'repoUrl',
    'featured',
    'order',
    'status',
    'startDate',
    'endDate',
  ];

  // Snapshot delle immagini PRIMA dell'aggiornamento, per delete successivo
  const oldCoverPublicId = project.coverImage?.publicId;
  const oldGalleryPublicIds = (project.gallery || []).map((g) => g.publicId);

  for (const key of allowed) {
    if (req.body[key] !== undefined) project[key] = req.body[key];
  }

  await project.save();

  // Confronta vecchio vs nuovo: se cover cambiata, cancella vecchia
  const newCoverPublicId = project.coverImage?.publicId;
  if (oldCoverPublicId && oldCoverPublicId !== newCoverPublicId) {
    await imageService.deleteFromCloudinary(oldCoverPublicId);
  }

  // Stessa cosa per gallery: cancella tutte le vecchie che NON sono più nella nuova
  const newGalleryPublicIds = (project.gallery || []).map((g) => g.publicId);
  const removedGallery = oldGalleryPublicIds.filter(
    (id) => !newGalleryPublicIds.includes(id)
  );
  for (const id of removedGallery) {
    await imageService.deleteFromCloudinary(id);
  }

  res.status(200).json({
    success: true,
    message: 'Progetto aggiornato',
    data: project,
  });
});

/**
 * @desc    Elimina un progetto + tutte le sue immagini Cloudinary
 * @route   DELETE /api/projects/:id
 * @access  Admin
 */
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Progetto non trovato');
  }

  // Cancella immagini Cloudinary collegate (no orfane)
  if (project.coverImage?.publicId) {
    await imageService.deleteFromCloudinary(project.coverImage.publicId);
  }
  for (const item of project.gallery || []) {
    if (item.publicId) {
      await imageService.deleteFromCloudinary(item.publicId);
    }
  }

  await project.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Progetto eliminato',
  });
});

module.exports = {
  getPublicProjects,
  getProjectBySlug,
  getAdminProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
