/**
 * COMPONENTS/ADMIN/IMAGEUPLOADER.JSX — Upload immagine con drag & drop
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Componente riutilizzabile per caricare UNA immagine su Cloudinary tramite il
 * backend. Mostra:
 * - Preview dell'immagine corrente (se value è valorizzato)
 * - Drop zone con drag & drop
 * - Progress bar durante upload
 * - Bottoni "Cambia" / "Rimuovi"
 *
 * USO (controlled):
 *   const [image, setImage] = useState(currentValue);
 *   <ImageUploader
 *     value={image}                    // { url, publicId } | null
 *     onChange={setImage}              // chiamato con nuovo {url, publicId} o null
 *     resourceType="projects"          // sottocartella Cloudinary
 *     label="Cover image"
 *     aspectRatio="16/9"
 *   />
 *
 * GESTIONE DELETE:
 * Quando l'utente sostituisce o rimuove un'immagine ESISTENTE, la cancellazione
 * Cloudinary avviene automaticamente lato BACKEND quando si salva il record
 * (vedi projectController.update — confronta old vs new publicId).
 * Qui ci limitiamo a rimuovere il riferimento dal form.
 *
 * Tuttavia, se l'utente RIMUOVE un'immagine appena caricata in QUESTA sessione
 * (non ancora salvata nel record), serve cancellarla subito da Cloudinary
 * altrimenti resta orfana. Lo facciamo se isJustUploaded===true.
 */

import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import uploadApi from '../../api/uploadApi';
import './ImageUploader.css';

const MAX_SIZE_MB = 10;
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

const ImageUploader = ({
  value = null,
  onChange,
  resourceType = 'misc',
  label = 'Immagine',
  aspectRatio = '16/9',
  disabled = false,
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  // Track delle immagini caricate in questa sessione (per cleanup automatico
  // se l'utente le rimuove prima di salvare).
  const [justUploadedIds, setJustUploadedIds] = useState(new Set());

  const handleFiles = async (files) => {
    const file = files?.[0];
    if (!file) return;

    setError('');

    // Validazione lato client
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(`Formato non supportato. Accettati: JPG, PNG, GIF, WebP.`);
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File troppo grande. Massimo ${MAX_SIZE_MB} MB.`);
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadApi.uploadImage(file, resourceType, setProgress);
      // result = { url, publicId, mimetype, size }

      // Se c'era un'immagine precedente CARICATA in questa sessione, cancellala
      // (si è dimenticata, l'utente non l'ha salvata).
      if (value?.publicId && justUploadedIds.has(value.publicId)) {
        try {
          await uploadApi.deleteImage(value.publicId);
        } catch {
          // ignora: best-effort cleanup
        }
      }

      // Aggiorna track
      setJustUploadedIds((prev) => new Set(prev).add(result.publicId));

      // Notifica al parent il nuovo valore
      onChange?.({ url: result.url, publicId: result.publicId });
    } catch (err) {
      setError(err.message || 'Errore upload immagine');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleRemove = async () => {
    if (!value) return;

    // Se l'immagine è stata caricata in questa sessione, cancellala anche da Cloudinary
    if (justUploadedIds.has(value.publicId)) {
      try {
        await uploadApi.deleteImage(value.publicId);
        setJustUploadedIds((prev) => {
          const next = new Set(prev);
          next.delete(value.publicId);
          return next;
        });
      } catch {
        // ignora: il backend cancellerà al save
      }
    }

    onChange?.(null);
    setError('');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className={`image-uploader ${disabled ? 'disabled' : ''}`}>
      {label && <label className="image-uploader-label">{label}</label>}

      <div
        className={`image-uploader-zone ${dragActive ? 'drag-active' : ''} ${value ? 'has-image' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{ aspectRatio }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={(e) => handleFiles(e.target.files)}
          disabled={disabled || uploading}
          className="image-uploader-input"
        />

        {/* Stato 1: ho un'immagine → preview */}
        {value && !uploading && (
          <div className="image-uploader-preview">
            <img src={value.url} alt="Preview" />
            <div className="image-uploader-overlay">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="image-uploader-action"
                disabled={disabled}
              >
                <i className="fas fa-arrows-rotate"></i> Cambia
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="image-uploader-action image-uploader-action-danger"
                disabled={disabled}
              >
                <i className="fas fa-trash"></i> Rimuovi
              </button>
            </div>
          </div>
        )}

        {/* Stato 2: upload in corso */}
        {uploading && (
          <div className="image-uploader-progress">
            <i className="fas fa-cloud-arrow-up image-uploader-progress-icon"></i>
            <div className="image-uploader-progress-bar">
              <motion.div
                className="image-uploader-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
            <span className="image-uploader-progress-text">{progress}%</span>
          </div>
        )}

        {/* Stato 3: vuoto → drop zone */}
        {!value && !uploading && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="image-uploader-empty"
            disabled={disabled}
          >
            <i className="fas fa-cloud-arrow-up image-uploader-empty-icon"></i>
            <p className="image-uploader-empty-title">
              Trascina un'immagine qui
            </p>
            <p className="image-uploader-empty-subtitle">
              oppure <span className="image-uploader-empty-link">clicca per selezionarla</span>
            </p>
            <p className="image-uploader-empty-hint">
              JPG, PNG, GIF, WebP · max {MAX_SIZE_MB} MB
            </p>
          </button>
        )}
      </div>

      {/* Errore */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="image-uploader-error"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <i className="fas fa-circle-exclamation"></i> {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImageUploader;
