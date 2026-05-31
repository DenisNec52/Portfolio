/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * MIDDLEWARE/VALIDATE.JS — Helper per express-validator
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * express-validator usa un pattern in due step:
 *   1. Middleware di "checker" (es. body('email').isEmail()) attaccati alle rotte
 *   2. Un middleware finale che legge i risultati delle check e risponde con
 *      400 se ci sono errori
 *
 * Questo file fornisce quel "middleware finale" come funzione `runValidation`
 * che mettiamo in cima a ogni rotta con validazione attiva.
 *
 * USO IN UNA ROTTA:
 *   router.post('/login',
 *     body('email').isEmail().normalizeEmail(),
 *     body('password').isLength({ min: 8 }),
 *     runValidation,                          ← qui si ferma se ci sono errori
 *     authController.login
 *   );
 */

const { validationResult } = require('express-validator');

/**
 * Legge i risultati delle validazioni e risponde 400 se ci sono errori.
 * Se tutto ok, chiama next() per proseguire al controller.
 */
const runValidation = (req, res, next) => {
  // validationResult aggrega tutti gli errori dalle check precedenti
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Formattiamo gli errori in modo uniforme: { campo: "messaggio" }
    const formatted = errors.array().reduce((acc, err) => {
      // err.path è il nome del campo fallito
      acc[err.path] = err.msg;
      return acc;
    }, {});

    return res.status(400).json({
      success: false,
      message: 'Dati non validi',
      errors: formatted,
    });
  }

  next();
};

module.exports = { runValidation };
