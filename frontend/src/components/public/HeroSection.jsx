/**
 * COMPONENTS/PUBLIC/HEROSECTION.JSX — Sezione hero (prima impressione)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA MOSTRA:
 * - "Eyebrow" (etichetta superiore con saluto e località)
 * - Nome principale grande, con effetto gradient sui caratteri
 * - Titolo professionale (full-stack & saldatore)
 * - Tagline (descrizione corta accattivante)
 * - Highlights (lista breve di punti salienti, anche dal CV)
 * - CTA: "Vedi i progetti" + "Scarica CV" (se cvFile presente)
 * - Foto profilo decorativa (se profileImage presente)
 * - Indicatore "scroll giù" animato
 *
 * PARALLAX:
 * Sfondo decorativo con orb (cerchi sfocati) animati in modo lento.
 * useScroll + useTransform di Framer Motion: lo sfondo si sposta più lento
 * del contenuto al scroll → effetto profondità.
 *
 * STATI:
 * - Loading → scheletro pulsante
 * - Error → fallback con dati hardcoded del CV (il sito non si rompe se il
 *   backend è down, mostra comunque qualcosa di credibile)
 * - Success → tutto come previsto
 *
 * Il componente legge personalInfo dal backend al mount. Lo passiamo anche
 * come prop opzionale così la HomePage può farsi UNA sola fetch e propagarla.
 */

import { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import personalInfoApi from '../../api/personalInfoApi';
import './HeroSection.css';

// Fallback data se il backend è offline (così la hero non sparisce)
const FALLBACK = {
  fullName: 'Denis Alexandru Necula',
  title: 'Full-Stack Web Developer & Saldatore Specializzato',
  tagline: 'Costruisco con il ferro e con il codice.',
  location: 'Moncalieri (TO), Italia',
  highlights: [],
};

const HeroSection = ({ data: dataProp = null }) => {
  const [data, setData] = useState(dataProp);
  const [loading, setLoading] = useState(!dataProp);

  // Parallax: useScroll dà la posizione di scroll. useTransform mappa il range.
  // Mentre l'utente scrolla i primi 600px, gli orb si muovono di 100px.
  const { scrollY } = useScroll();
  const orbY1 = useTransform(scrollY, [0, 600], [0, 100]);
  const orbY2 = useTransform(scrollY, [0, 600], [0, -80]);
  const contentY = useTransform(scrollY, [0, 400], [0, 60]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0.4]);

  // Carica i dati se non passati come prop
  useEffect(() => {
    if (dataProp) {
      setData(dataProp);
      setLoading(false);
      return;
    }
    personalInfoApi
      .get()
      .then((d) => setData(d || FALLBACK))
      .catch(() => setData(FALLBACK))
      .finally(() => setLoading(false));
  }, [dataProp]);

  // Trigger del download CV: traccia evento + apre URL Cloudinary in nuova tab
  const handleCVDownload = () => {
    if (!data?.cvFile?.url) return;
    if (window.__trackEvent) {
      window.__trackEvent('download', { target: 'cv' });
    }
    window.open(data.cvFile.url, '_blank', 'noopener,noreferrer');
  };

  // Scroll smooth alla sezione progetti
  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Skeleton durante load
  if (loading) {
    return (
      <section className="hero-section">
        <div className="container-app">
          <div className="hero-skeleton">
            <div className="skeleton" style={{ height: 30, width: 200, marginBottom: 24 }}></div>
            <div className="skeleton" style={{ height: 80, width: '80%', marginBottom: 16 }}></div>
            <div className="skeleton" style={{ height: 40, width: '60%' }}></div>
          </div>
        </div>
      </section>
    );
  }

  const info = data || FALLBACK;

  return (
    <section id="hero" className="hero-section">
      {/* ─── SFONDO ANIMATO (PARALLAX) ──────────────────────────────────── */}
      <div className="hero-bg">
        <motion.div
          className="hero-orb hero-orb-1"
          style={{ y: orbY1 }}
        />
        <motion.div
          className="hero-orb hero-orb-2"
          style={{ y: orbY2 }}
        />
        {/* Grid decorativa */}
        <div className="hero-grid"></div>
      </div>

      {/* ─── CONTENUTO ──────────────────────────────────────────────────── */}
      <motion.div
        className="container-app hero-content"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="hero-grid-layout">
          {/* Colonna testo */}
          <div className="hero-text">
            {/* Eyebrow: saluto */}
            <motion.div
              className="hero-eyebrow"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <span className="hero-wave">👋</span>
              Ciao, sono {info.location && (
                <span className="hero-location">
                  <i className="fas fa-location-dot"></i> {info.location}
                </span>
              )}
            </motion.div>

            {/* Nome principale */}
            <motion.h1
              className="hero-name"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <span className="hero-name-first">{info.fullName?.split(' ')[0] || 'Denis'}</span>
              <span className="hero-name-last">
                {info.fullName?.split(' ').slice(1).join(' ') || 'Necula'}
              </span>
            </motion.h1>

            {/* Titolo professionale: due ruoli con separatore animato */}
            <motion.div
              className="hero-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              {info.title?.split('&').map((part, idx, arr) => (
                <span key={idx} className="hero-title-part">
                  {part.trim()}
                  {idx < arr.length - 1 && (
                    <span className="hero-title-separator" aria-hidden>
                      <span className="hero-title-amp">&</span>
                    </span>
                  )}
                </span>
              )) || 'Full-Stack Developer'}
            </motion.div>

            {/* Tagline */}
            {info.tagline && (
              <motion.p
                className="hero-tagline"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
              >
                {info.tagline}
              </motion.p>
            )}

            {/* Highlights */}
            {info.highlights?.length > 0 && (
              <motion.ul
                className="hero-highlights"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.9 }}
              >
                {info.highlights.slice(0, 3).map((item, idx) => (
                  <motion.li
                    key={idx}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 1 + idx * 0.1 }}
                  >
                    <i className="fas fa-circle-check"></i>
                    {item}
                  </motion.li>
                ))}
              </motion.ul>
            )}

            {/* CTA */}
            <motion.div
              className="hero-cta"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.1 }}
            >
              <button onClick={scrollToProjects} className="btn-hero btn-hero-primary">
                <i className="fas fa-rocket"></i>
                Vedi i progetti
              </button>
              {info.cvFile?.url && (
                <button onClick={handleCVDownload} className="btn-hero btn-hero-secondary">
                  <i className="fas fa-file-arrow-down"></i>
                  Scarica CV
                </button>
              )}
              <a href="#contact" className="btn-hero btn-hero-ghost">
                <i className="fas fa-envelope"></i>
                Contattami
              </a>
            </motion.div>
          </div>

          {/* Colonna foto (visibile solo da tablet in su) */}
          <motion.div
            className="hero-image-wrap hide-mobile"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            {info.profileImage?.url ? (
              <div className="hero-image-frame">
                <img
                  src={info.profileImage.url}
                  alt={info.fullName}
                  className="hero-image"
                  loading="eager"
                />
                {/* Decorazioni angolari */}
                <span className="hero-image-corner corner-tl" aria-hidden></span>
                <span className="hero-image-corner corner-br" aria-hidden></span>
              </div>
            ) : (
              // Placeholder se la foto non è ancora stata caricata
              <div className="hero-image-frame hero-image-placeholder">
                <div className="hero-image-monogram">
                  {info.fullName?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'DN'}
                </div>
                <p className="hero-image-placeholder-text">
                  Carica la tua foto<br />dal pannello admin
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* ─── INDICATORE SCROLL ──────────────────────────────────────────── */}
      <motion.div
        className="hero-scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
      >
        <span className="hero-scroll-text">Scorri</span>
        <span className="hero-scroll-arrow">
          <i className="fas fa-chevron-down"></i>
        </span>
      </motion.div>
    </section>
  );
};

export default HeroSection;
