/**
 * COMPONENTS/PUBLIC/PROJECTCARD.JSX — Card singolo progetto
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Card riutilizzabile usata nella ProjectsSection (homepage) e potenzialmente
 * in altre pagine future (related projects, ecc.).
 *
 * Cliccando va alla pagina di dettaglio /projects/:slug
 *
 * Hover: lift + glow + zoom leggero della cover image.
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { truncate } from '../../utils/formatters';
import { PROJECT_CATEGORIES } from '../../utils/constants';
import './ProjectCard.css';

const ProjectCard = ({ project, delay = 0 }) => {
  if (!project) return null;

  const handleClick = () => {
    // Tracking del click
    if (window.__trackEvent) {
      window.__trackEvent('click', { target: 'project-card', slug: project.slug });
    }
  };

  const categoryMeta = PROJECT_CATEGORIES[project.category] || PROJECT_CATEGORIES.web;

  return (
    <motion.article
      className="project-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      <Link
        to={`/projects/${project.slug}`}
        onClick={handleClick}
        className="project-card-link"
        aria-label={`Apri progetto ${project.title}`}
      >
        {/* Cover image */}
        <div className="project-card-cover">
          {project.coverImage?.url ? (
            <img
              src={project.coverImage.url}
              alt={project.title}
              loading="lazy"
              className="project-card-image"
            />
          ) : (
            <div className="project-card-placeholder">
              <i className={categoryMeta.icon}></i>
            </div>
          )}

          {/* Badge featured */}
          {project.featured && (
            <span className="project-card-badge project-card-badge-featured">
              <i className="fas fa-star"></i> In evidenza
            </span>
          )}

          {/* Badge categoria */}
          <span className="project-card-badge project-card-badge-category">
            <i className={categoryMeta.icon}></i> {categoryMeta.label}
          </span>

          {/* Overlay link icons (live + repo) */}
          <div className="project-card-overlay">
            {project.liveUrl && (
              <span className="project-card-overlay-icon" title="Demo live">
                <i className="fas fa-arrow-up-right-from-square"></i>
              </span>
            )}
            {project.repoUrl && (
              <span className="project-card-overlay-icon" title="Repository">
                <i className="fab fa-github"></i>
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="project-card-body">
          <h3 className="project-card-title">{project.title}</h3>
          <p className="project-card-desc">
            {truncate(project.shortDescription, 140)}
          </p>

          {/* Tech tags */}
          {project.technologies?.length > 0 && (
            <div className="project-card-tags">
              {project.technologies.slice(0, 5).map((tech) => (
                <span key={tech} className="project-card-tag">{tech}</span>
              ))}
              {project.technologies.length > 5 && (
                <span className="project-card-tag project-card-tag-more">
                  +{project.technologies.length - 5}
                </span>
              )}
            </div>
          )}

          {/* Footer link */}
          <div className="project-card-footer">
            <span className="project-card-cta">
              Scopri di più
              <i className="fas fa-arrow-right"></i>
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export default ProjectCard;
