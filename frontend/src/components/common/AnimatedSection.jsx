/**
 * COMPONENTS/COMMON/ANIMATEDSECTION.JSX
 * ═══════════════════════════════════════════════════════════════════════════════
 * Wrapper riutilizzabile che applica un'animazione scroll-reveal a una sezione.
 *
 * Tutte le sezioni della homepage useranno questo per consistenza visiva.
 * Cambiando qui i parametri (durata, easing, transform), tutte le sezioni si
 * adattano simultaneamente.
 *
 * USO:
 *   <AnimatedSection id="about" className="section">
 *     <h2>Chi sono</h2>
 *     ...
 *   </AnimatedSection>
 *
 * Framer Motion `whileInView`:
 *   - viewport.once = true → l'animazione scatta UNA volta sola, non si ripete
 *   - viewport.amount = 0.2 → scatta quando il 20% dell'elemento è visibile
 *
 * Le sezioni della homepage hanno un id (per anchor link "/#about") e
 * `scroll-margin-top` lo gestisce automaticamente in global.css.
 */

import { motion } from 'framer-motion';

const AnimatedSection = ({
  children,
  id,
  className = 'section',
  delay = 0,
  ...rest
}) => {
  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94], // easeOutQuart, naturale
      }}
      {...rest}
    >
      {children}
    </motion.section>
  );
};

export default AnimatedSection;
