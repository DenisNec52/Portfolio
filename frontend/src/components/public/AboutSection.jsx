/**
 * COMPONENTS/PUBLIC/ABOUTSECTION.JSX — "Chi sono"
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Layout a due colonne (su desktop):
 * - Sinistra: testo bio dal backend + card stats con counter animati
 * - Destra: visualizzazione "duality" (Web Dev / Industriale) con icone
 *   tematiche per rafforzare il personaggio ibrido
 *
 * STATS animati: usano un piccolo hook locale che incrementa i numeri da 0
 * al valore finale quando entrano nel viewport, dando dinamismo alla sezione.
 */

import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import AnimatedSection from '../common/AnimatedSection';
import './AboutSection.css';

/**
 * Hook: counter che si anima da 0 al target quando entra in viewport.
 */
const useCounter = (target, duration = 1500) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic per curva naturale (rapido all'inizio, rallenta alla fine)
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(start + (target - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isInView, target, duration]);

  return { count, ref };
};

const AboutSection = ({ data }) => {
  // Stats hardcoded ma calcolabili — verranno aggiornati dinamicamente
  // basandosi sui dati seedati. Qui valori sensati per Denis.
  const yearsCoding = 1;       // anni come web dev (dal 2024)
  const yearsWelding = 6;      // anni in saldatura (dal 2017 con scuola)
  const certificationsCount = 3; // Epicode + 2 attestati professionali

  const yearsCoder = useCounter(yearsCoding);
  const yearsWelder = useCounter(yearsWelding);
  const certs = useCounter(certificationsCount);

  if (!data) {
    return (
      <AnimatedSection id="about" className="section about-section">
        <div className="container-app">
          <div className="skeleton" style={{ height: 30, width: 200, marginBottom: 24 }}></div>
          <div className="skeleton" style={{ height: 200 }}></div>
        </div>
      </AnimatedSection>
    );
  }

  // Splittiamo la bio in paragrafi (se contiene "\n\n" o ". ")
  const bioParagraphs = data.bio
    ? data.bio.split(/\n\n|\. (?=[A-Z])/).filter(Boolean).map(p => p.endsWith('.') ? p : `${p}.`)
    : [];

  return (
    <AnimatedSection id="about" className="section about-section">
      <div className="container-app">
        <span className="section-eyebrow">01 — Chi sono</span>
        <h2 className="section-title">Due anime, un percorso</h2>

        <div className="about-grid">
          {/* Colonna sinistra: bio + stats */}
          <div className="about-content">
            <div className="about-bio">
              {bioParagraphs.length > 0 ? (
                bioParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))
              ) : (
                <p>{data.bio || 'Bio non ancora disponibile.'}</p>
              )}
            </div>

            {/* Stats counter */}
            <div className="about-stats">
              <div className="stat-card" ref={yearsCoder.ref}>
                <div className="stat-icon stat-icon-accent">
                  <i className="fas fa-code"></i>
                </div>
                <div className="stat-value">{yearsCoder.count}+</div>
                <div className="stat-label">anni nel web dev</div>
              </div>

              <div className="stat-card" ref={yearsWelder.ref}>
                <div className="stat-icon stat-icon-warm">
                  <i className="fas fa-fire"></i>
                </div>
                <div className="stat-value">{yearsWelder.count}+</div>
                <div className="stat-label">anni in saldatura</div>
              </div>

              <div className="stat-card" ref={certs.ref}>
                <div className="stat-icon stat-icon-primary">
                  <i className="fas fa-certificate"></i>
                </div>
                <div className="stat-value">{certs.count}</div>
                <div className="stat-label">certificazioni</div>
              </div>
            </div>
          </div>

          {/* Colonna destra: visualizzazione duality */}
          <motion.div
            className="about-visual"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8 }}
          >
            <div className="duality-card duality-card-tech">
              <div className="duality-icon-stack">
                <i className="fab fa-react"></i>
                <i className="fab fa-node-js"></i>
                <i className="fas fa-database"></i>
              </div>
              <h3 className="duality-title">Codice</h3>
              <p className="duality-subtitle">Full-Stack Development</p>
              <div className="duality-tags">
                <span>React</span>
                <span>Node.js</span>
                <span>MongoDB</span>
              </div>
            </div>

            <div className="duality-divider">
              <div className="duality-divider-line"></div>
              <div className="duality-divider-symbol">
                <span>+</span>
              </div>
              <div className="duality-divider-line"></div>
            </div>

            <div className="duality-card duality-card-industrial">
              <div className="duality-icon-stack">
                <i className="fas fa-fire"></i>
                <i className="fas fa-bolt"></i>
                <i className="fas fa-cog"></i>
              </div>
              <h3 className="duality-title">Ferro</h3>
              <p className="duality-subtitle">Saldatura & Carpenteria</p>
              <div className="duality-tags">
                <span>MIG/MAG</span>
                <span>TIG</span>
                <span>Robot</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatedSection>
  );
};

export default AboutSection;
