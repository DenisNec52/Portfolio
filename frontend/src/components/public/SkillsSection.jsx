/**
 * COMPONENTS/PUBLIC/SKILLSSECTION.JSX — Competenze
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Tabs per cambiare categoria (Web Dev / Industriale / Digitali / Lingue)
 * - Per ogni skill: card con icona Font Awesome + nome + barra livello animata
 *
 * Le barre si animano al rendering della categoria (slide da 0 al level%) per
 * dare un feedback visivo "sto leggendo".
 */

import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import skillsApi from '../../api/skillsApi';
import AnimatedSection from '../common/AnimatedSection';
import { SKILL_CATEGORIES } from '../../utils/constants';
import './SkillsSection.css';

const SkillsSection = () => {
  const [skills, setSkills] = useState([]);
  const [activeCategory, setActiveCategory] = useState('webdev');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    skillsApi
      .getAll()
      .then((data) => setSkills(data || []))
      .catch((err) => setError(err.message || 'Errore caricamento skill'))
      .finally(() => setLoading(false));
  }, []);

  // Raggruppiamo le skill per categoria una sola volta
  const skillsByCategory = useMemo(() => {
    const grouped = {};
    skills.forEach((skill) => {
      if (!grouped[skill.category]) grouped[skill.category] = [];
      grouped[skill.category].push(skill);
    });
    return grouped;
  }, [skills]);

  // Categorie effettivamente popolate (per non mostrare tab vuote)
  const availableCategories = useMemo(() => {
    return Object.keys(SKILL_CATEGORIES).filter((key) => skillsByCategory[key]?.length > 0);
  }, [skillsByCategory]);

  // Se la categoria attiva non ha skill, fallback a quella con più skill
  useEffect(() => {
    if (!loading && skills.length > 0 && !skillsByCategory[activeCategory]?.length) {
      const fallback = availableCategories[0];
      if (fallback) setActiveCategory(fallback);
    }
  }, [loading, skills, skillsByCategory, activeCategory, availableCategories]);

  const activeSkills = skillsByCategory[activeCategory] || [];

  return (
    <AnimatedSection id="skills" className="section skills-section">
      <div className="container-app">
        <span className="section-eyebrow">02 — Competenze</span>
        <h2 className="section-title">Stack tecnico</h2>
        <p className="section-subtitle">
          Competenze acquisite tra il mondo del codice e quello della carpenteria
          industriale. Cliccare le categorie per esplorare.
        </p>

        {/* Stati */}
        {loading && (
          <div className="skills-loading">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 80, borderRadius: 12 }}></div>
            ))}
          </div>
        )}

        {error && (
          <div className="skills-error">
            <i className="fas fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {!loading && !error && skills.length === 0 && (
          <div className="skills-empty">
            Nessuna skill ancora caricata. Aggiungile dal pannello admin.
          </div>
        )}

        {!loading && !error && availableCategories.length > 0 && (
          <>
            {/* Tabs */}
            <div className="skills-tabs" role="tablist">
              {availableCategories.map((key) => {
                const meta = SKILL_CATEGORIES[key];
                const count = skillsByCategory[key]?.length || 0;
                const isActive = key === activeCategory;
                return (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(key)}
                    className={`skill-tab ${isActive ? 'active' : ''}`}
                  >
                    <i className={meta.icon}></i>
                    <span className="skill-tab-label">{meta.label}</span>
                    <span className="skill-tab-count">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Grid skill */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                className="skills-grid"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                {activeSkills.map((skill, idx) => (
                  <SkillCard key={skill._id} skill={skill} delay={idx * 0.05} />
                ))}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </AnimatedSection>
  );
};

/**
 * Card singola skill con barra animata
 */
const SkillCard = ({ skill, delay = 0 }) => {
  return (
    <motion.div
      className="skill-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      <div className="skill-header">
        <div
          className="skill-icon"
          style={{ color: skill.color || 'var(--color-primary)' }}
        >
          <i className={skill.icon || 'fas fa-code'}></i>
        </div>
        <div className="skill-info">
          <h3 className="skill-name">{skill.name}</h3>
          {skill.yearsOfExperience > 0 && (
            <span className="skill-years">
              {skill.yearsOfExperience}{' '}
              {skill.yearsOfExperience === 1 ? 'anno' : 'anni'} di esperienza
            </span>
          )}
        </div>
        <div className="skill-level-text">{skill.level}%</div>
      </div>

      {/* Barra livello */}
      <div className="skill-bar">
        <motion.div
          className="skill-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${skill.level}%` }}
          transition={{ duration: 0.9, delay: delay + 0.1, ease: 'easeOut' }}
          style={{
            background: skill.color
              ? `linear-gradient(90deg, ${skill.color}, ${skill.color}aa)`
              : 'var(--gradient-primary)',
          }}
        />
      </div>
    </motion.div>
  );
};

export default SkillsSection;
