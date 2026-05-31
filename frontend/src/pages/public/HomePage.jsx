/**
 * PAGES/PUBLIC/HOMEPAGE.JSX — Homepage del sito (single-page)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA MOSTRA:
 * Tutte le 8 sezioni del portfolio in ordine:
 *   1. Hero
 *   2. About
 *   3. Skills
 *   4. Projects
 *   5. Experience timeline
 *   6. Certifications
 *   7. Blog list
 *   8. Contact form
 *
 * OTTIMIZZAZIONE FETCH:
 * Carichiamo i dati personali (PersonalInfo) UNA volta a livello HomePage e
 * li passiamo a Hero, About, Footer, ContactForm come prop. Le altre sezioni
 * (Skills, Projects, Experience, Certifications, Blog) fanno i loro fetch
 * indipendenti perché caricano dati propri.
 *
 * Risultato: 1 fetch personalInfo (vs 4 prima) + 5 altri = 6 chiamate API totali
 * al primo load (fattibili in parallelo grazie a HTTP/2 e al browser).
 */

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import personalInfoApi from '../../api/personalInfoApi';

import HeroSection from '../../components/public/HeroSection';
import AboutSection from '../../components/public/AboutSection';
import SkillsSection from '../../components/public/SkillsSection';
import ProjectsSection from '../../components/public/ProjectsSection';
import ExperienceTimeline from '../../components/public/ExperienceTimeline';
import CertificationsSection from '../../components/public/CertificationsSection';
import BlogList from '../../components/public/BlogList';
import ContactForm from '../../components/public/ContactForm';

const HomePage = () => {
  // Carichiamo i dati personali una sola volta e li passiamo come prop dove
  // serve (Hero, About, Contact). Le altre sezioni fanno fetch propri.
  const [personalInfo, setPersonalInfo] = useState(null);

  useEffect(() => {
    personalInfoApi
      .get()
      .then((data) => setPersonalInfo(data))
      .catch(() => setPersonalInfo(null)); // i componenti hanno fallback propri
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* La hero ha layout custom (non usa la classe .section) e padding-top suo */}
      <HeroSection data={personalInfo} />

      <AboutSection data={personalInfo} />

      <SkillsSection />

      <ProjectsSection />

      <ExperienceTimeline />

      <CertificationsSection />

      <BlogList />

      <ContactForm data={personalInfo} />
    </motion.div>
  );
};

export default HomePage;
