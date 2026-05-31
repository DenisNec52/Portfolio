/**
 * PAGES/PUBLIC/NOTFOUNDPAGE.JSX — 404 Not Found
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Pagina 404 con personalità:
 * - Numero "404" enorme con effetto glitch + gradient
 * - Messaggio amichevole
 * - Suggerimenti: torna alla home / vedi i progetti / blog
 * - Easter egg subtle: terminale finto con messaggio "developer humor"
 */

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './NotFoundPage.css';

const NotFoundPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="notfound-page"
    >
      <div className="container-app">
        {/* Number 404 con effetto glitch */}
        <motion.div
          className="notfound-number"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <span className="notfound-digit notfound-digit-1">4</span>
          <span className="notfound-digit notfound-digit-0">0</span>
          <span className="notfound-digit notfound-digit-1">4</span>
        </motion.div>

        <motion.h1
          className="notfound-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Pagina non trovata
        </motion.h1>

        <motion.p
          className="notfound-text"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          La pagina che cerchi non esiste o è stata spostata.
          Forse uno dei link qui sotto è quello che ti interessa.
        </motion.p>

        {/* Easter egg: terminale finto */}
        <motion.div
          className="notfound-terminal"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="notfound-terminal-bar">
            <span className="notfound-terminal-dot dot-red"></span>
            <span className="notfound-terminal-dot dot-yellow"></span>
            <span className="notfound-terminal-dot dot-green"></span>
            <span className="notfound-terminal-title">~/portfolio</span>
          </div>
          <div className="notfound-terminal-body">
            <div className="notfound-terminal-line">
              <span className="notfound-terminal-prompt">$</span>
              <span>find . -name "{window.location.pathname.slice(1) || 'lost-page'}"</span>
            </div>
            <div className="notfound-terminal-line notfound-terminal-output">
              find: no matches found
            </div>
            <div className="notfound-terminal-line">
              <span className="notfound-terminal-prompt">$</span>
              <span>cd ..</span>
              <span className="notfound-terminal-cursor"></span>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="notfound-actions"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Link to="/" className="btn-hero btn-hero-primary">
            <i className="fas fa-house"></i> Torna alla home
          </Link>
          <Link to="/#projects" className="btn-hero btn-hero-secondary">
            <i className="fas fa-folder-open"></i> Vedi i progetti
          </Link>
          <Link to="/blog" className="btn-hero btn-hero-ghost">
            <i className="fas fa-feather"></i> Leggi il blog
          </Link>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default NotFoundPage;
