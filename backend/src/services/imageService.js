/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SERVICES/IMAGESERVICE.JS — Operazioni Cloudinary (delete, info)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Wrappa le chiamate all'SDK Cloudinary per:
 *   - deleteFromCloudinary(publicId): cancella un asset
 *   - getResourceInfo(publicId): info su un asset (opzionale, utile per debug)
 *
 * PERCHÉ NON CHIAMARE DIRETTAMENTE l'SDK?
 * 1. Centralizziamo gestione errori: se Cloudinary è down, gestiamo qui senza
 *    far esplodere il controller.
 * 2. Possiamo aggiungere logging/retry/fallback in futuro modificando un solo file.
 * 3. Se cambi provider (es. AWS S3, Bunny CDN), modifichi solo questo file:
 *    i controllers continuano a chiamare deleteFromCloudinary() senza saperlo.
 *
 * NOTA SUGLI UPLOAD:
 * Gli upload NON passano da qui: vanno direttamente tramite Multer +
 * CloudinaryStorage (config/cloudinary.js + middleware/upload.js).
 * Qui gestiamo solo le operazioni post-upload.
 */

const { cloudinary } = require('../config/cloudinary');

/**
 * Cancella un asset da Cloudinary.
 *
 * Importante: se publicId non esiste, Cloudinary risponde { result: "not found" }
 * SENZA lanciare errore. Lo gestiamo con cautela: per il nostro flusso "ok se
 * non c'è" è equivalente a "cancellato". Il caller non deve gestire questo caso.
 *
 * @param {string} publicId - es. "portfolio/projects/abc123"
 * @returns {Promise<{success: boolean, result: string}>}
 */
const deleteFromCloudinary = async (publicId) => {
  // Edge case: publicId vuoto/null → niente da cancellare, ritorna successo
  if (!publicId) {
    return { success: true, result: 'no-publicId' };
  }

  try {
    // resource_type: 'auto' non funziona per delete: dobbiamo dichiarare il tipo.
    // Tentiamo prima 'image' (il caso più comune), poi 'raw' (per PDF), poi 'video'.
    // Cloudinary ritorna { result: 'not found' } se l'asset non c'è del tipo richiesto.
    const types = ['image', 'raw', 'video'];

    for (const resource_type of types) {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type,
        invalidate: true,   // invalida la cache CDN così l'asset sparisce subito
      });

      if (result.result === 'ok') {
        return { success: true, result: 'deleted', resourceType: resource_type };
      }
    }

    // Se nessun resource_type ha trovato l'asset, considera ok (era già assente)
    return { success: true, result: 'not-found' };
  } catch (error) {
    // Loghiamo l'errore ma NON propaghiamo: la cancellazione fallita non deve
    // bloccare il flusso del controller (es. l'utente sta cancellando un progetto
    // e l'immagine Cloudinary è già scomparsa per qualche motivo).
    console.error(`⚠️  Errore delete Cloudinary [${publicId}]:`, error.message);
    return { success: false, result: 'error', error: error.message };
  }
};

/**
 * (Opzionale) Recupera metadati di un asset Cloudinary.
 * Utile per debug o per verificare che un publicId esista davvero.
 *
 * @param {string} publicId
 * @returns {Promise<Object|null>}
 */
const getResourceInfo = async (publicId) => {
  if (!publicId) return null;
  try {
    const info = await cloudinary.api.resource(publicId);
    return info;
  } catch (error) {
    console.error(`⚠️  Errore info Cloudinary [${publicId}]:`, error.message);
    return null;
  }
};

module.exports = {
  deleteFromCloudinary,
  getResourceInfo,
};
