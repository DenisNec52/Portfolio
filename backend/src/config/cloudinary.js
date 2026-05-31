/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONFIG/CLOUDINARY.JS — Configurazione SDK Cloudinary
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Configura l'SDK di Cloudinary con le credenziali dal .env e lo esporta pronto
 * all'uso. Esporta anche uno "storage" Multer già collegato a Cloudinary: i file
 * caricati nelle request multipart finiranno direttamente sul CDN.
 *
 * PERCHÉ ESISTE:
 * Cloudinary è il nostro "hosting immagini" con CDN globale, trasformazioni
 * automatiche (resize, webp, avif) e storage persistente. È la soluzione standard
 * per app senza server proprio di file.
 *
 * COME SI COLLEGA AL RESTO:
 * - services/imageService.js lo usa per delete/trasformazioni manuali
 * - middleware/upload.js lo usa tramite CloudinaryStorage per gli upload Multer
 */

// SDK ufficiale Cloudinary. La sintassi `.v2` è richiesta: la v1 è deprecata.
const { v2: cloudinary } = require('cloudinary');

// Storage Multer che invia i file direttamente a Cloudinary invece che su disco.
// Senza questo dovremmo: 1) ricevere file, 2) salvarlo temporaneo su disco,
// 3) uploadarlo con SDK Cloudinary, 4) cancellare il temp. Così fa tutto lui.
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configuriamo l'SDK con le credenziali lette dall'ambiente.
// Da fare UNA volta all'avvio (all'import del file): le successive `require()`
// riceveranno l'istanza già configurata grazie al caching dei moduli Node.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  // secure: true forza URL HTTPS invece di HTTP nelle risposte
  secure: true,
});

/**
 * Storage Cloudinary per Multer.
 *
 * Quando Multer riceve un file (da middleware/upload.js), invece di salvarlo su
 * disco locale lo passa a questo storage che lo carica su Cloudinary e popola
 * `req.file` con i metadati del risultato (url, public_id).
 *
 * `params` può essere una funzione (sync o async) che riceve la request e il file
 * e ritorna le opzioni di upload. Ci permette di personalizzare per ogni upload:
 * cartella, formato, trasformazioni.
 */
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Cartella base letta dall'ambiente (default "portfolio").
    // Al suo interno creiamo sottocartelle per tipo di risorsa, letto da req.body.resourceType
    // impostato dal frontend (es. "projects", "skills", "profile", "blog").
    const baseFolder = process.env.CLOUDINARY_FOLDER || 'portfolio';
    const subFolder = req.body?.resourceType || 'misc';

    return {
      folder: `${baseFolder}/${subFolder}`,
      // Formati permessi. Cloudinary rifiuta altro.
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'pdf'],
      // Trasformazioni applicate al momento dell'upload (non runtime):
      // - limit 2000px max (lato lungo), mantiene aspect ratio
      // - qualità auto (Cloudinary decide il bilanciamento qualità/peso)
      transformation: [
        { width: 2000, height: 2000, crop: 'limit', quality: 'auto' },
      ],
      // resource_type "auto" gestisce immagini, video, pdf, raw con unico endpoint.
      resource_type: 'auto',
    };
  },
});

// Esportiamo sia l'SDK (per operazioni manuali) sia lo storage (per Multer).
// Usando un oggetto singolo così importiamo ciò che serve:
// const { cloudinary, cloudinaryStorage } = require('./config/cloudinary');
module.exports = {
  cloudinary,
  cloudinaryStorage,
};
