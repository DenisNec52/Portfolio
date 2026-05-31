/**
 * COMPONENTS/COMMON/FOOTER.JSX — Footer del sito pubblico
 */

import { useEffect, useState } from 'react';
import personalInfoApi from '../../api/personalInfoApi';
import './Footer.css';

const Footer = () => {
  const [info, setInfo] = useState(null);

  // Carichiamo i dati personali per mostrare email/socials
  useEffect(() => {
    personalInfoApi.get().then(setInfo).catch(() => {});
  }, []);

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container-app">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <h3 className="footer-name">{info?.fullName || 'Denis Necula'}</h3>
            <p className="footer-tagline">
              {info?.title || 'Full-Stack Web Developer & Saldatore Specializzato'}
            </p>
            {info?.location && (
              <p className="footer-location">
                <i className="fas fa-location-dot"></i> {info.location}
              </p>
            )}
          </div>

          {/* Quick links */}
          <div className="footer-section">
            <h4 className="footer-heading">Naviga</h4>
            <ul className="footer-list">
              <li><a href="/#about">Chi sono</a></li>
              <li><a href="/#projects">Progetti</a></li>
              <li><a href="/#experience">Esperienza</a></li>
              <li><a href="/#contact">Contatti</a></li>
            </ul>
          </div>

          {/* Contatti */}
          <div className="footer-section">
            <h4 className="footer-heading">Contatti</h4>
            <ul className="footer-list">
              {info?.email && (
                <li>
                  <a href={`mailto:${info.email}`}>
                    <i className="fas fa-envelope"></i> {info.email}
                  </a>
                </li>
              )}
              {info?.phone && (
                <li>
                  <a href={`tel:${info.phone.replace(/\s/g, '')}`}>
                    <i className="fas fa-phone"></i> {info.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Social */}
          <div className="footer-section">
            <h4 className="footer-heading">Social</h4>
            <div className="footer-socials">
              {info?.socials?.github && (
                <a
                  href={info.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="footer-social"
                >
                  <i className="fab fa-github"></i>
                </a>
              )}
              {info?.socials?.linkedin && (
                <a
                  href={info.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="footer-social"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              )}
              {info?.socials?.twitter && (
                <a
                  href={info.socials.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter / X"
                  className="footer-social"
                >
                  <i className="fab fa-x-twitter"></i>
                </a>
              )}
              {info?.socials?.instagram && (
                <a
                  href={info.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="footer-social"
                >
                  <i className="fab fa-instagram"></i>
                </a>
              )}
              {!info?.socials?.github &&
                !info?.socials?.linkedin &&
                !info?.socials?.twitter &&
                !info?.socials?.instagram && (
                  <span className="footer-social-placeholder">In aggiornamento</span>
                )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p className="footer-copy">
            © {currentYear} {info?.fullName || 'Denis Alexandru Necula'}. Tutti i diritti riservati.
          </p>
          <p className="footer-credit">
            Costruito con <span className="footer-heart">♥</span> in React, Node.js e MongoDB.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
