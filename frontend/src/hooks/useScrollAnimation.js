/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * HOOKS/USESCROLLANIMATION.JS — Detect scroll into view
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Hook che usa IntersectionObserver per rilevare quando un elemento entra nel
 * viewport. Ritorna { ref, isVisible } da attaccare all'elemento.
 *
 * USO TIPICO:
 *   const MyComponent = () => {
 *     const { ref, isVisible } = useScrollAnimation();
 *     return <div ref={ref} className={isVisible ? 'visible' : ''}>...</div>;
 *   };
 *
 * NOTA:
 * In molti casi useremo direttamente Framer Motion (più potente per animazioni
 * complesse). Questo hook è utile per casi semplici (es. attivare una classe
 * CSS quando un elemento è visibile).
 */

import { useEffect, useRef, useState } from 'react';

/**
 * @param {Object} options
 * @param {number} options.threshold - quanto deve essere visibile (0 = appena visibile, 1 = tutto). Default 0.15.
 * @param {string} options.rootMargin - margine extra (es. "-100px 0px"). Default "0px".
 * @param {boolean} options.once - se true, smette di osservare dopo prima visibilità. Default true.
 */
export const useScrollAnimation = ({
  threshold = 0.15,
  rootMargin = '0px',
  once = true,
} = {}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Fallback per browser molto vecchi senza IntersectionObserver
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, isVisible };
};

export default useScrollAnimation;
