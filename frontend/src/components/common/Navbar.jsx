/**
 * COMPONENTS/COMMON/NAVBAR.JSX — Navigazione principale (sito pubblico)
 *
 * Caratteristiche:
 *   - Sticky in alto, bordo sottile
 *   - Cambia stile dopo 50px di scroll (più opaca, glassy)
 *   - Su mobile collassa in hamburger menu
 *   - Link che vanno alle sezioni della homepage (anchor)
 *   - Icona "admin" defilata in fondo (no sbandieramento del pannello)
 */

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SECTIONS } from '../../utils/constants';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Effetto: cambia classe dopo 50px scroll
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Effetto: chiudi mobile menu a ogni cambio rotta
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Effetto: blocca scroll body quando mobile menu aperto
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  /**
   * Click su link sezione: se siamo già su "/", smooth scroll all'ancora.
   * Altrimenti naviga a "/" e poi il browser gestisce l'ancora.
   */
  const handleSectionClick = (id) => (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <motion.nav
      className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="navbar-inner container-app">
        {/* Logo / Nome */}
        <Link to="/" className="navbar-logo" aria-label="Home">
          <span className="navbar-logo-mark">DN</span>
          <span className="navbar-logo-text hide-mobile">Denis Necula</span>
        </Link>

        {/* Desktop links */}
        <ul className="navbar-links hide-mobile">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <Link
                to={`/#${section.id}`}
                onClick={handleSectionClick(section.id)}
                className="navbar-link"
              >
                {section.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop CTA */}
        <div className="navbar-actions hide-mobile">
          <Link to="/admin/login" className="navbar-admin-btn" title="Area admin">
            <i className="fas fa-lock"></i>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="navbar-hamburger hide-desktop"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
          aria-expanded={mobileOpen}
        >
          <span className={`hamburger-line ${mobileOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${mobileOpen ? 'open' : ''}`}></span>
          <span className={`hamburger-line ${mobileOpen ? 'open' : ''}`}></span>
        </button>
      </div>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="navbar-mobile-overlay"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <ul className="navbar-mobile-links">
              {SECTIONS.map((section, idx) => (
                <motion.li
                  key={section.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link
                    to={`/#${section.id}`}
                    onClick={handleSectionClick(section.id)}
                    className="navbar-mobile-link"
                  >
                    {section.label}
                  </Link>
                </motion.li>
              ))}
              <motion.li
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: SECTIONS.length * 0.05 }}
              >
                <Link to="/admin/login" className="navbar-mobile-link navbar-mobile-admin">
                  <i className="fas fa-lock"></i> Area admin
                </Link>
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
