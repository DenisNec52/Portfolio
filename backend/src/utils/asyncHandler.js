/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * UTILS/ASYNCHANDLER.JS — Wrapper per controller async
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * PROBLEMA CHE RISOLVE:
 * In Express 4, se un controller async lancia un errore (o una Promise rejecta),
 * Express NON lo intercetta automaticamente: la request resta appesa e il client
 * va in timeout. Per gestirlo dovresti scrivere try/catch in OGNI controller:
 *
 *   const getProjects = async (req, res) => {
 *     try {
 *       const list = await Project.find();
 *       res.json(list);
 *     } catch (err) {
 *       next(err);    // passa all'errorHandler
 *     }
 *   };
 *
 * Con asyncHandler, scrivi solo:
 *
 *   const getProjects = asyncHandler(async (req, res) => {
 *     const list = await Project.find();
 *     res.json(list);
 *   });
 *
 * L'asyncHandler wrappa la funzione in una Promise e usa .catch(next) per
 * passare qualsiasi errore al middleware errorHandler globale.
 *
 * NOTA: Express 5 risolverà questo nativamente. Per ora, pattern standard in Express 4.
 */

/**
 * Wrapper per controller async.
 *
 * @param {Function} fn - Controller async (req, res, next) => Promise
 * @returns {Function} Middleware Express che intercetta errori
 */
const asyncHandler = (fn) => (req, res, next) => {
  // Promise.resolve() gestisce sia funzioni async (ritornano Promise) sia
  // funzioni sync che ritornano valore: in entrambi i casi otteniamo una Promise.
  // .catch(next) manda l'errore all'errorHandler globale di app.js.
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
