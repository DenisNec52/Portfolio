/**
 * COMPONENTS/PUBLIC/CERTIFICATIONSSECTION.JSX — Certificazioni & Istruzione
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Tabs per filtrare: Tutto / Certificazioni / Istruzione
 * - Grid di card: ogni cert/titolo con badge image, info, skill tags
 * - Modal lightbox quando si clicca per vedere il certificato in grande
 *
 * Il filtro tipo è gestito client-side (i dati sono pochi, non serve refetch).
 */

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import certificationsApi from '../../api/certificationsApi';
import AnimatedSection from '../common/AnimatedSection';
import { formatLongDate } from '../../utils/formatters';
import './CertificationsSection.css';

const CertificationsSection = () => {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightbox, setLightbox] = useState(null); // url immagine aperta

  useEffect(() => {
    certificationsApi
      .getAll()
      .then((data) => setItems(data || []))
      .catch((err) => setError(err.message || 'Errore caricamento'))
      .finally(() => setLoading(false));
  }, []);

  // Filtraggio
  const filteredItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.type === filter);
  }, [items, filter]);

  // Conteggi per badge sulle tab
  const counts = useMemo(() => ({
    all: items.length,
    certification: items.filter((i) => i.type === 'certification').length,
    education: items.filter((i) => i.type === 'education').length,
  }), [items]);

  // Lock scroll body quando lightbox aperto
  useEffect(() => {
    document.body.style.overflow = lightbox ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  return (
    <AnimatedSection id="certifications" className="section certifications-section">
      <div className="container-app">
        <span className="section-eyebrow">05 — Certificazioni</span>
        <h2 className="section-title">Formazione certificata</h2>
        <p className="section-subtitle">
          Certificazioni professionali e titoli di studio che attestano il
          percorso formativo.
        </p>

        {/* Tabs filtro */}
        {!loading && items.length > 0 && (
          <div className="cert-tabs">
            <button
              onClick={() => setFilter('all')}
              className={`cert-tab ${filter === 'all' ? 'active' : ''}`}
            >
              <i className="fas fa-list"></i>
              Tutto
              <span className="cert-tab-count">{counts.all}</span>
            </button>
            <button
              onClick={() => setFilter('certification')}
              className={`cert-tab ${filter === 'certification' ? 'active' : ''}`}
            >
              <i className="fas fa-certificate"></i>
              Certificazioni
              <span className="cert-tab-count">{counts.certification}</span>
            </button>
            <button
              onClick={() => setFilter('education')}
              className={`cert-tab ${filter === 'education' ? 'active' : ''}`}
            >
              <i className="fas fa-graduation-cap"></i>
              Istruzione
              <span className="cert-tab-count">{counts.education}</span>
            </button>
          </div>
        )}

        {/* Stati */}
        {loading && (
          <div className="cert-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 280, borderRadius: 16 }}></div>
            ))}
          </div>
        )}

        {error && (
          <div className="cert-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="cert-empty">
            <i className="fas fa-certificate"></i>
            <p>Nessuna certificazione caricata.</p>
          </div>
        )}

        {/* Grid */}
        {!loading && filteredItems.length > 0 && (
          <AnimatePresence mode="popLayout">
            <motion.div className="cert-grid" layout>
              {filteredItems.map((item, idx) => (
                <CertCard
                  key={item._id}
                  item={item}
                  delay={idx * 0.08}
                  onImageClick={() => item.image?.url && setLightbox(item.image.url)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="cert-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <button
              className="cert-lightbox-close"
              onClick={() => setLightbox(null)}
              aria-label="Chiudi"
            >
              <i className="fas fa-xmark"></i>
            </button>
            <motion.img
              src={lightbox}
              alt="Certificato"
              className="cert-lightbox-image"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedSection>
  );
};

/**
 * Card singola certificazione/titolo
 */
const CertCard = ({ item, delay, onImageClick }) => {
  const isCert = item.type === 'certification';

  return (
    <motion.article
      className={`cert-card ${isCert ? 'cert-card-certification' : 'cert-card-education'}`}
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      layout
    >
      {/* Image (se disponibile, cliccabile per lightbox) */}
      {item.image?.url ? (
        <button
          className="cert-image-wrap"
          onClick={onImageClick}
          aria-label="Visualizza certificato"
        >
          <img
            src={item.image.url}
            alt={item.title}
            className="cert-image"
            loading="lazy"
          />
          <div className="cert-image-overlay">
            <i className="fas fa-magnifying-glass-plus"></i>
          </div>
        </button>
      ) : (
        // Placeholder con icona tematica
        <div className="cert-image-wrap cert-image-placeholder">
          <i className={isCert ? 'fas fa-certificate' : 'fas fa-graduation-cap'}></i>
        </div>
      )}

      <div className="cert-body">
        {/* Badge tipo */}
        <div className="cert-badge-row">
          <span className={`cert-type-badge cert-type-badge-${item.type}`}>
            <i className={isCert ? 'fas fa-certificate' : 'fas fa-graduation-cap'}></i>
            {isCert ? 'Certificazione' : 'Istruzione'}
          </span>
          {item.eqfLevel && (
            <span className="cert-eqf-badge">EQF {item.eqfLevel}</span>
          )}
        </div>

        <h3 className="cert-title">{item.title}</h3>
        <p className="cert-issuer">
          <i className="fas fa-building-columns"></i> {item.issuer}
        </p>

        {/* Date / location / voto */}
        <div className="cert-meta">
          {item.issueDate && (
            <span className="cert-meta-item">
              <i className="fas fa-calendar-check"></i>
              {formatLongDate(item.issueDate)}
            </span>
          )}
          {item.grade && (
            <span className="cert-meta-item cert-grade">
              <i className="fas fa-medal"></i> Voto: {item.grade}
            </span>
          )}
          {item.location && (
            <span className="cert-meta-item">
              <i className="fas fa-location-dot"></i>
              {item.location}
            </span>
          )}
          {item.credentialId && (
            <span className="cert-meta-item">
              <i className="fas fa-hashtag"></i>
              {item.credentialId}
            </span>
          )}
        </div>

        {/* Skills tag */}
        {item.skills?.length > 0 && (
          <div className="cert-skills">
            {item.skills.slice(0, 6).map((skill) => (
              <span key={skill} className="cert-skill-tag">{skill}</span>
            ))}
            {item.skills.length > 6 && (
              <span className="cert-skill-tag cert-skill-tag-more">
                +{item.skills.length - 6}
              </span>
            )}
          </div>
        )}

        {/* Link credenziale */}
        {item.credentialUrl && (
          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cert-link"
            onClick={() => window.__trackEvent?.('click', { target: 'cert-link', cert: item.title })}
          >
            Verifica credenziale <i className="fas fa-arrow-up-right-from-square"></i>
          </a>
        )}
      </div>
    </motion.article>
  );
};

export default CertificationsSection;
