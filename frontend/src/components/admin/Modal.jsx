/**
 * COMPONENTS/ADMIN/MODAL.JSX — Modal riutilizzabile per form di edit
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Modal a tutto schermo (su mobile) o centrato (su desktop) per ospitare i
 * form di create/edit. È utilizzato da TUTTI i CRUD admin (Projects, Skills,
 * Experiences, Certifications, Blog).
 *
 * COMPORTAMENTO:
 * - ESC chiude il modal
 * - Click sul backdrop chiude il modal
 * - Body scroll bloccato mentre aperto
 * - Focus trap basico (focus iniziale sul container)
 * - Scrollable internamente se il contenuto è lungo
 *
 * USO:
 *   <Modal isOpen={editing !== null} onClose={() => setEditing(null)} title="Modifica progetto" size="lg">
 *     <ProjectForm initial={editing} onSubmit={...} />
 *   </Modal>
 *
 * SIZE:
 *   - 'sm'  → 480px max
 *   - 'md'  → 640px max (default)
 *   - 'lg'  → 800px max (form complessi tipo project)
 *   - 'xl'  → 1000px max (form blog con preview)
 */

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Modal.css';

const Modal = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  children,
  footer = null,
}) => {
  const containerRef = useRef(null);

  // ESC per chiudere
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Lock scroll body
  useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      // Focus sul container per accessibilità
      setTimeout(() => containerRef.current?.focus(), 100);
      return () => { document.body.style.overflow = prev; };
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="admin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            ref={containerRef}
            className={`admin-modal admin-modal-${size}`}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={(e) => e.stopPropagation()}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
          >
            {/* Header */}
            <header className="admin-modal-header">
              <h2 id="admin-modal-title" className="admin-modal-title">{title}</h2>
              <button
                onClick={onClose}
                className="admin-modal-close"
                aria-label="Chiudi"
                type="button"
              >
                <i className="fas fa-xmark"></i>
              </button>
            </header>

            {/* Body scrollable */}
            <div className="admin-modal-body">
              {children}
            </div>

            {/* Footer opzionale */}
            {footer && (
              <footer className="admin-modal-footer">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
