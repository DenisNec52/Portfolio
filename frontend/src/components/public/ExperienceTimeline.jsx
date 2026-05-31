/**
 * COMPONENTS/PUBLIC/EXPERIENCETIMELINE.JSX — Timeline esperienze lavorative
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * Timeline verticale con linea centrale, ogni esperienza è un nodo lungo la linea.
 * - Nodo "current" lampeggia per indicarlo come in corso
 * - Date sopra il titolo, durata calcolata
 * - Tag delle tecnologie usate
 * - Lista responsabilità (bullet points)
 *
 * RESPONSIVE:
 * Su mobile la linea va a sinistra (più semplice da leggere).
 * Su desktop la linea è centrale e i nodi alternano sinistra/destra.
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import experienceApi from '../../api/experienceApi';
import AnimatedSection from '../common/AnimatedSection';
import { formatDateRange, calculateDuration } from '../../utils/formatters';
import { EXPERIENCE_TYPES } from '../../utils/constants';
import './ExperienceTimeline.css';

const ExperienceTimeline = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    experienceApi
      .getAll()
      .then((data) => setExperiences(data || []))
      .catch((err) => setError(err.message || 'Errore caricamento esperienze'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AnimatedSection id="experience" className="section experience-section">
      <div className="container-app">
        <span className="section-eyebrow">04 — Esperienza</span>
        <h2 className="section-title">Percorso professionale</h2>
        <p className="section-subtitle">
          Le esperienze lavorative che hanno forgiato il mio approccio:
          dalla saldatura di precisione alla scrittura di codice pulito.
        </p>

        {loading && (
          <div className="experience-loading">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16, marginTop: 24 }}></div>
            ))}
          </div>
        )}

        {error && (
          <div className="experience-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {!loading && !error && experiences.length === 0 && (
          <div className="experience-empty">
            <i className="fas fa-briefcase"></i>
            <p>Nessuna esperienza ancora caricata.</p>
          </div>
        )}

        {!loading && !error && experiences.length > 0 && (
          <div className="timeline">
            <div className="timeline-line"></div>
            {experiences.map((exp, idx) => (
              <TimelineItem key={exp._id} experience={exp} index={idx} />
            ))}
          </div>
        )}
      </div>
    </AnimatedSection>
  );
};

/**
 * Singolo nodo della timeline.
 * Su desktop alterna sinistra/destra (idx pari = sinistra, dispari = destra)
 */
const TimelineItem = ({ experience, index }) => {
  const side = index % 2 === 0 ? 'left' : 'right';

  return (
    <motion.div
      className={`timeline-item timeline-item-${side}`}
      initial={{ opacity: 0, x: side === 'left' ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
    >
      {/* Nodo della timeline (cerchio sulla linea) */}
      <div className={`timeline-dot ${experience.current ? 'timeline-dot-current' : ''}`}>
        {experience.current && <span className="timeline-dot-pulse"></span>}
      </div>

      {/* Card del contenuto */}
      <div className="timeline-card">
        {/* Header */}
        <div className="timeline-card-header">
          {experience.companyLogo?.url ? (
            <img
              src={experience.companyLogo.url}
              alt={experience.company}
              className="timeline-logo"
              loading="lazy"
            />
          ) : (
            <div className="timeline-logo timeline-logo-fallback">
              {experience.company?.[0] || '?'}
            </div>
          )}
          <div className="timeline-card-meta">
            <h3 className="timeline-role">{experience.role}</h3>
            <p className="timeline-company">
              <i className="fas fa-building"></i> {experience.company}
              {experience.location && (
                <>
                  <span className="timeline-meta-sep">·</span>
                  <i className="fas fa-location-dot"></i> {experience.location}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Date e durata */}
        <div className="timeline-dates">
          <span className="timeline-date">
            <i className="fas fa-calendar"></i>
            {formatDateRange(experience.startDate, experience.endDate, experience.current)}
          </span>
          <span className="timeline-duration">
            ({calculateDuration(experience.startDate, experience.endDate, experience.current)})
          </span>
          {experience.type && (
            <span className="timeline-type">
              {EXPERIENCE_TYPES[experience.type] || experience.type}
            </span>
          )}
          {experience.current && (
            <span className="timeline-current-badge">
              <span className="timeline-current-dot"></span> In corso
            </span>
          )}
        </div>

        {/* Descrizione */}
        {experience.description && (
          <p className="timeline-desc">{experience.description}</p>
        )}

        {/* Responsabilità */}
        {experience.responsibilities?.length > 0 && (
          <ul className="timeline-responsibilities">
            {experience.responsibilities.map((item, idx) => (
              <li key={idx}>
                <i className="fas fa-chevron-right"></i>
                {item}
              </li>
            ))}
          </ul>
        )}

        {/* Tech tags */}
        {experience.technologies?.length > 0 && (
          <div className="timeline-tags">
            {experience.technologies.map((tech) => (
              <span key={tech} className="timeline-tag">{tech}</span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ExperienceTimeline;
