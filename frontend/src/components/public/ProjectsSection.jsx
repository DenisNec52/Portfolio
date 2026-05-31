/**
 * COMPONENTS/PUBLIC/PROJECTSSECTION.JSX — Galleria progetti
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Filtri per categoria (Tutti / Web / Mobile / API / ...)
 * - Grid di ProjectCard
 * - "Mostra tutti" se ci sono più di N progetti (per ora cap a 6)
 *
 * I progetti featured appaiono prima (gestito dal backend già).
 */

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import projectsApi from '../../api/projectsApi';
import AnimatedSection from '../common/AnimatedSection';
import ProjectCard from './ProjectCard';
import { PROJECT_CATEGORIES } from '../../utils/constants';
import './ProjectsSection.css';

const ProjectsSection = () => {
  const [projects, setProjects] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    projectsApi
      .getPublic()
      .then((data) => setProjects(data || []))
      .catch((err) => setError(err.message || 'Errore caricamento progetti'))
      .finally(() => setLoading(false));
  }, []);

  // Categorie effettivamente presenti nei progetti
  const availableCategories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ['all', ...Array.from(set)];
  }, [projects]);

  // Progetti filtrati secondo il filtro attivo
  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  // Limitazione iniziale (mostra solo i primi 6 fino a click "show all")
  const VISIBLE_CAP = 6;
  const visibleProjects = showAll
    ? filteredProjects
    : filteredProjects.slice(0, VISIBLE_CAP);

  return (
    <AnimatedSection id="projects" className="section projects-section">
      <div className="container-app">
        <span className="section-eyebrow">03 — Progetti</span>
        <h2 className="section-title">Cose che ho costruito</h2>
        <p className="section-subtitle">
          Una selezione di progetti significativi, dal codice agli artefatti
          industriali. Cliccare per esplorare nei dettagli.
        </p>

        {/* Filtri categoria */}
        {!loading && projects.length > 0 && availableCategories.length > 2 && (
          <div className="project-filters">
            {availableCategories.map((cat) => {
              const isAll = cat === 'all';
              const meta = PROJECT_CATEGORIES[cat];
              const label = isAll ? 'Tutti' : meta?.label || cat;
              const icon = isAll ? 'fas fa-folder-open' : meta?.icon;
              const count = isAll
                ? projects.length
                : projects.filter((p) => p.category === cat).length;
              const isActive = activeFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveFilter(cat);
                    setShowAll(false);
                  }}
                  className={`project-filter ${isActive ? 'active' : ''}`}
                >
                  <i className={icon}></i>
                  {label}
                  <span className="project-filter-count">{count}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Stati */}
        {loading && (
          <div className="projects-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="skeleton" style={{ aspectRatio: '16/10', borderRadius: 16 }}></div>
            ))}
          </div>
        )}

        {error && (
          <div className="projects-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="projects-empty">
            <i className="fas fa-folder-open"></i>
            <p>Nessun progetto pubblicato ancora.</p>
            <small>Aggiungili dal pannello admin.</small>
          </div>
        )}

        {!loading && !error && filteredProjects.length === 0 && projects.length > 0 && (
          <div className="projects-empty">
            <p>Nessun progetto in questa categoria.</p>
          </div>
        )}

        {/* Grid */}
        <AnimatePresence mode="popLayout">
          <motion.div className="projects-grid" layout>
            {visibleProjects.map((project, idx) => (
              <ProjectCard
                key={project._id}
                project={project}
                delay={idx * 0.08}
              />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Bottone "Mostra tutti" */}
        {!showAll && filteredProjects.length > VISIBLE_CAP && (
          <div className="projects-show-more">
            <button onClick={() => setShowAll(true)} className="btn-show-more">
              Mostra tutti i progetti ({filteredProjects.length})
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>
        )}
      </div>
    </AnimatedSection>
  );
};

export default ProjectsSection;
