/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/PERSONALINFOCONTROLLER.JS — Dati Hero/About
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Due endpoint:
 *   - getPersonalInfo  → GET pubblico, restituisce il singolo documento
 *   - updatePersonalInfo → PUT admin, aggiorna o crea il documento (upsert)
 *
 * SINGLETON:
 * Esiste UN SOLO documento in collection. Quando il frontend chiede "dammi
 * i dati personali", non serve un :id, basta findOne(). Per l'update usiamo
 * "upsert": se non esiste lo creiamo, se esiste lo aggiorniamo.
 */

const PersonalInfo = require('../models/PersonalInfo');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Ottiene i dati personali (singleton)
 * @route   GET /api/personal-info
 * @access  Public
 */
const getPersonalInfo = asyncHandler(async (req, res) => {
  // Trova il singolo documento. Se non esiste ancora (DB vergine), ritorna null
  // e il frontend gestirà lo stato vuoto con valori default.
  const info = await PersonalInfo.findOne();

  res.status(200).json({
    success: true,
    data: info,    // può essere null se non c'è ancora nulla
  });
});

/**
 * @desc    Aggiorna o crea i dati personali
 * @route   PUT /api/personal-info
 * @access  Admin
 *
 * UPSERT: se non esiste un documento, lo crea. Se esiste, lo aggiorna.
 * Pattern singleton: trovo e aggiorno, oppure creo se manca.
 */
const updatePersonalInfo = asyncHandler(async (req, res) => {
  // Whitelist dei campi modificabili. NON usiamo direttamente req.body
  // per evitare mass-assignment (cliente che inietta campi inattesi).
  const allowedFields = [
    'fullName',
    'title',
    'tagline',
    'bio',
    'profileImage',
    'cvFile',
    'location',
    'email',
    'phone',
    'socials',
    'highlights',
  ];

  const updateData = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  }

  let info = await PersonalInfo.findOne();

  if (info) {
    // Aggiorna documento esistente
    Object.assign(info, updateData);
    await info.save();
  } else {
    // Crea documento (singolo, hook pre-save bloccherà eventuali doppioni)
    info = new PersonalInfo(updateData);
    await info.save();
  }

  res.status(200).json({
    success: true,
    message: 'Dati personali aggiornati',
    data: info,
  });
});

module.exports = {
  getPersonalInfo,
  updatePersonalInfo,
};
