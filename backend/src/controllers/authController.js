/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/AUTHCONTROLLER.JS — Login, logout, profilo admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Quattro funzioni pubbliche:
 *   - login        → POST /api/auth/login  (pubblico)
 *   - logout       → POST /api/auth/logout (admin)
 *   - getMe        → GET  /api/auth/me     (admin) — verifica sessione attiva
 *   - changePassword → PUT /api/auth/password (admin)
 *
 * FLUSSO LOGIN:
 *   1. Trovo l'utente per email (con .select('+password'): bypass del select:false)
 *   2. Confronto la password con bcrypt.compare via metodo matchPassword del model
 *   3. Aggiorno lastLogin
 *   4. Genero JWT con userId nel payload
 *   5. Setto cookie httpOnly nella response
 *   6. Ritorno l'utente (senza password, grazie a toJSON transform)
 *
 * NOTA SICUREZZA — risposta in caso di credenziali errate:
 * Se l'email non esiste, rispondiamo "Credenziali non valide".
 * Se la password è errata, rispondiamo "Credenziali non valide" (uguale).
 * Stesso messaggio in entrambi i casi → un attaccante non può capire se l'email
 * esiste nel sistema (user enumeration prevention).
 */

const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateToken,
  sendTokenCookie,
  clearTokenCookie,
} = require('../utils/generateToken');

/**
 * @desc    Login admin
 * @route   POST /api/auth/login
 * @access  Public
 * @body    { email, password }
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

    // ─── DEBUG TEMPORANEO — rimuovere dopo aver risolto ───
  console.log('🔬 [LOGIN DEBUG]');
  console.log('   email ricevuta:', JSON.stringify(email));
  console.log('   password ricevuta:', JSON.stringify(password));
  console.log('   lunghezza password:', password?.length);
  // ─── FINE DEBUG ───

  // Trova l'utente per email.
  // .select('+password') include esplicitamente il campo password
  // (che ha select:false nello schema). Senza questo, user.password sarebbe undefined.
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Stesso messaggio per "email non esiste" e "password sbagliata"
  // → impedisce di capire se un'email è registrata
  if (!user) {
    res.status(401);
    throw new Error('Credenziali non valide');
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Credenziali non valide');
  }

  // Aggiorniamo lastLogin (non cambia la password → hook pre-save NON ri-hasha)
  user.lastLogin = new Date();
  await user.save();

  // Generiamo il JWT e lo mettiamo nel cookie httpOnly
  const token = generateToken(user._id);
  sendTokenCookie(res, token);

  // Risposta: dati utente (toJSON transform già rimuove password)
  res.status(200).json({
    success: true,
    message: 'Login effettuato con successo',
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      lastLogin: user.lastLogin,
    },
  });
});

/**
 * @desc    Logout admin
 * @route   POST /api/auth/logout
 * @access  Admin
 *
 * Cancella il cookie del JWT. Il token resta tecnicamente valido fino alla
 * scadenza (JWT è stateless, non revocabile dal server senza una blacklist),
 * ma senza il cookie il client non può più usarlo.
 */
const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logout effettuato',
  });
});

/**
 * @desc    Verifica sessione attiva e restituisce dati utente loggato
 * @route   GET /api/auth/me
 * @access  Admin
 *
 * Usato dal frontend al boot per chiedere "sono ancora loggato?".
 * Se il middleware protect è passato, req.user è valido.
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role,
      lastLogin: req.user.lastLogin,
    },
  });
});

/**
 * @desc    Cambia password admin
 * @route   PUT /api/auth/password
 * @access  Admin
 * @body    { currentPassword, newPassword }
 *
 * Richiede la password corrente per evitare che chi ha rubato il cookie
 * possa cambiare la password e bloccare il proprietario fuori.
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Ricarico l'utente con il campo password incluso
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    res.status(404);
    throw new Error('Utente non trovato');
  }

  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    res.status(401);
    throw new Error('Password corrente errata');
  }

  // Imposto la nuova password.
  // Il hook pre-save del model si occuperà di hasharla automaticamente.
  user.password = newPassword;
  await user.save();

  // Per sicurezza, generiamo anche un nuovo token e aggiorniamo il cookie:
  // così se la vecchia password era stata compromessa, la sessione viene rinnovata
  const token = generateToken(user._id);
  sendTokenCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Password aggiornata con successo',
  });
});

module.exports = {
  login,
  logout,
  getMe,
  changePassword,
};
