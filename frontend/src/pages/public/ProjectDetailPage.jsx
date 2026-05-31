/**
 * PAGES/PUBLIC/PROJECTDETAILPAGE.JSX — Dettaglio singolo progetto
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Hero "compatto": cover immagine + tag categoria + titolo + descrizione breve
 *   + bottoni live demo e repo
 * - Sidebar/info card: tecnologie, date, link rapidi
 * - Body: full description (paragrafi)
 * - Gallery: griglia di screenshot cliccabili (lightbox)
 * - Sezione "altri progetti" alla fine (3 random, esclude quello corrente)
 *
 * GESTIONE STATI:
 * - loading: skeleton hero + skeleton paragrafi
 * - error 404: messaggio "non trovato" con link torna alla home
 * - error generico: errore + bottone retry
 *
 * URL:
 * Il routing è /projects/:slug. Lo slug arriva da useParams().
 */

import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import projectsApi from '../../api/projectsApi';
import { formatLongDate } from '../../utils/formatters';
import { PROJECT_CATEGORIES } from '../../utils/constants';
import Loader from '../../components/common/Loader';
import ProjectCard from '../../components/public/ProjectCard';
import './ProjectDetailPage.css';

const ProjectDetailPage = () => {
  // useParams legge il segmento dinamico dall'URL (definito in App.jsx come :slug)
  const { slug } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null); // index dell'immagine aperta

  // Reset stato + fetch nuovo progetto ogni volta che cambia slug
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setProject(null);

    // Fetch progetto principale + lista pubblica per "related"
    Promise.all([
      projectsApi.getBySlug(slug),
      projectsApi.getPublic({ limit: 20 }), // ne prendiamo qualcuno extra per filtrare
    ])
      .then(([projectData, allProjects]) => {
        if (cancelled) return;
        setProject(projectData);
        // Related: stessi categoria, escludi quello corrente, max 3
        const filtered = (allProjects || [])
          .filter(p => p._id !== projectData._id)
          .filter(p => p.category === projectData.category || p.featured)
          .slice(0, 3);
        setRelated(filtered);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // Cleanup: se l'utente naviga via durante la fetch, ignora la response
    return () => { cancelled = true; };
  }, [slug]);

  // Lock body scroll quando lightbox aperto
  useEffect(() => {
    document.body.style.overflow = lightboxIdx !== null ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [lightboxIdx]);

  // Gestione tasti freccia per navigare la lightbox
  useEffect(() => {
    if (lightboxIdx === null || !project?.gallery?.length) return;
    const handler = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') setLightboxIdx(i => Math.max(0, i - 1));
      if (e.key === 'ArrowRight') setLightboxIdx(i => Math.min(project.gallery.length - 1, i + 1));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIdx, project?.gallery]);

  // ─── STATI ────────────────────────────────────────────────────────────────

  if (loading) return <Loader fullScreen message="Caricamento progetto..." />;

  // 404: progetto non esiste o è draft
  if (error?.status === 404 || (!loading && !project)) {
    return (
      <div className="project-not-found">
        <div className="container-app">
          <i className="fas fa-folder-open"></i>
          <h1>Progetto non trovato</h1>
          <p>Il progetto che cerchi non esiste o non è ancora stato pubblicato.</p>
          <Link to="/#projects" className="btn-hero btn-hero-primary">
            <i className="fas fa-arrow-left"></i> Torna ai progetti
          </Link>
        </div>
      </div>
    );
  }

  // Errore generico
  if (error) {
    return (
      <div className="project-not-found">
        <div className="container-app">
          <i className="fas fa-triangle-exclamation"></i>
          <h1>Errore caricamento</h1>
          <p>{error.message || 'Si è verificato un errore. Riprova tra poco.'}</p>
          <button onClick={() => navigate(0)} className="btn-hero btn-hero-primary">
            <i className="fas fa-rotate-right"></i> Ricarica
          </button>
        </div>
      </div>
    );
  }

  const categoryMeta = PROJECT_CATEGORIES[project.category] || PROJECT_CATEGORIES.web;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="project-detail-page"
    >
      {/* ─── BREADCRUMB ─────────────────────────────────────────────────────── */}
      <div className="container-app">
        <nav className="project-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">
            <i className="fas fa-home"></i> Home
          </Link>
          <i className="fas fa-chevron-right breadcrumb-sep"></i>
          <Link to="/#projects">Progetti</Link>
          <i className="fas fa-chevron-right breadcrumb-sep"></i>
          <span className="breadcrumb-current">{project.title}</span>
        </nav>
      </div>

      {/* ─── HERO COMPATTO ─────────────────────────────────────────────────── */}
      <div className="project-hero">
        <div className="container-app">
          {/* Badges */}
          <div className="project-hero-badges">
            <span className="project-hero-category">
              <i className={categoryMeta.icon}></i> {categoryMeta.label}
            </span>
            {project.featured && (
              <span className="project-hero-featured">
                <i className="fas fa-star"></i> In evidenza
              </span>
            )}
            {project.startDate && (
              <span className="project-hero-date">
                <i className="fas fa-calendar"></i> {formatLongDate(project.startDate)}
              </span>
            )}
          </div>

          {/* Titolo */}
          <motion.h1
            className="project-hero-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {project.title}
          </motion.h1>

          {/* Descrizione breve */}
          <motion.p
            className="project-hero-desc"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {project.shortDescription}
          </motion.p>

          {/* Tech tags */}
          {project.technologies?.length > 0 && (
            <motion.div
              className="project-hero-tech"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              {project.technologies.map((tech) => (
                <span key={tech} className="project-tech-tag">{tech}</span>
              ))}
            </motion.div>
          )}

          {/* Bottoni azione */}
          {(project.liveUrl || project.repoUrl) && (
            <motion.div
              className="project-hero-actions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
            >
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-hero btn-hero-primary"
                  onClick={() => window.__trackEvent?.('click', { target: 'project-live', slug: project.slug })}
                >
                  <i className="fas fa-arrow-up-right-from-square"></i>
                  Demo live
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-hero btn-hero-secondary"
                  onClick={() => window.__trackEvent?.('click', { target: 'project-repo', slug: project.slug })}
                >
                  <i className="fab fa-github"></i>
                  Codice sorgente
                </a>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* ─── COVER IMAGE ──────────────────────────────────────────────────── */}
      {project.coverImage?.url && (
        <motion.div
          className="container-app project-cover-wrap"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="project-cover">
            <img
              src={project.coverImage.url}
              alt={project.title}
              loading="eager"
            />
          </div>
        </motion.div>
      )}

      {/* ─── BODY ─────────────────────────────────────────────────────────── */}
      <div className="project-body container-app">
        {project.fullDescription && (
          <motion.section
            className="project-content"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="project-section-title">
              <span className="project-section-num">01</span>
              Descrizione
            </h2>
            <div className="project-prose">
              {project.fullDescription.split('\n\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.section>
        )}

        {/* Gallery */}
        {project.gallery?.length > 0 && (
          <motion.section
            className="project-content"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="project-section-title">
              <span className="project-section-num">02</span>
              Gallery
            </h2>
            <div className="project-gallery">
              {project.gallery.map((item, idx) => (
                <button
                  key={idx}
                  className="project-gallery-item"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Apri immagine ${idx + 1}`}
                >
                  <img src={item.url} alt={item.caption || `Screenshot ${idx + 1}`} loading="lazy" />
                  {item.caption && <span className="project-gallery-caption">{item.caption}</span>}
                  <div className="project-gallery-overlay">
                    <i className="fas fa-magnifying-glass-plus"></i>
                  </div>
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {/* ─── INFO META ────────────────────────────────────────────────── */}
        <motion.aside
          className="project-meta-card"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="project-meta-title">Dettagli progetto</h3>

          <div className="project-meta-grid">
            <div className="project-meta-row">
              <span className="project-meta-label">
                <i className={categoryMeta.icon}></i> Categoria
              </span>
              <span className="project-meta-value">{categoryMeta.label}</span>
            </div>

            {project.startDate && (
              <div className="project-meta-row">
                <span className="project-meta-label">
                  <i className="fas fa-calendar-day"></i> Inizio
                </span>
                <span className="project-meta-value">{formatLongDate(project.startDate)}</span>
              </div>
            )}

            {project.endDate && (
              <div className="project-meta-row">
                <span className="project-meta-label">
                  <i className="fas fa-flag-checkered"></i> Fine
                </span>
                <span className="project-meta-value">{formatLongDate(project.endDate)}</span>
              </div>
            )}

            {project.technologies?.length > 0 && (
              <div className="project-meta-row project-meta-row-stack">
                <span className="project-meta-label">
                  <i className="fas fa-layer-group"></i> Stack
                </span>
                <div className="project-meta-stack">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="project-meta-tech">{tech}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {(project.liveUrl || project.repoUrl) && (
            <div className="project-meta-actions">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-meta-link"
                >
                  <i className="fas fa-arrow-up-right-from-square"></i>
                  Visita demo live
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-meta-link"
                >
                  <i className="fab fa-github"></i>
                  Codice su GitHub
                </a>
              )}
            </div>
          )}
        </motion.aside>
      </div>

      {/* ─── PROGETTI CORRELATI ───────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="related-projects-section">
          <div className="container-app">
            <h2 className="project-section-title">
              <span className="project-section-num">03</span>
              Altri progetti
            </h2>
            <div className="related-grid">
              {related.map((p, idx) => (
                <ProjectCard key={p._id} project={p} delay={idx * 0.08} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA finale */}
      <div className="container-app project-back-cta">
        <Link to="/#projects" className="btn-hero btn-hero-ghost">
          <i className="fas fa-arrow-left"></i>
          Tutti i progetti
        </Link>
      </div>

      {/* ─── LIGHTBOX GALLERY ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxIdx !== null && project.gallery?.[lightboxIdx] && (
          <motion.div
            className="project-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
          >
            <button
              className="project-lightbox-close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Chiudi"
            >
              <i className="fas fa-xmark"></i>
            </button>

            {/* Frecce navigazione */}
            {lightboxIdx > 0 && (
              <button
                className="project-lightbox-nav project-lightbox-prev"
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i - 1); }}
                aria-label="Precedente"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
            )}
            {lightboxIdx < project.gallery.length - 1 && (
              <button
                className="project-lightbox-nav project-lightbox-next"
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i + 1); }}
                aria-label="Successiva"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            )}

            <motion.div
              className="project-lightbox-content"
              key={lightboxIdx}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={project.gallery[lightboxIdx].url}
                alt={project.gallery[lightboxIdx].caption || `Screenshot ${lightboxIdx + 1}`}
                className="project-lightbox-image"
              />
              {project.gallery[lightboxIdx].caption && (
                <div className="project-lightbox-caption">
                  {project.gallery[lightboxIdx].caption}
                </div>
              )}
              <div className="project-lightbox-counter">
                {lightboxIdx + 1} / {project.gallery.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProjectDetailPage;
