/**
 * COMPONENTS/COMMON/SCROLLTOTOP.JSX — Scroll all'inizio a ogni cambio rotta
 *
 * COSA FA:
 * Per default React Router NON ripristina lo scroll quando navighi a una nuova
 * pagina: se eri scrollato in fondo a /projects e clicchi un progetto, atterri
 * a /projects/xxx ancora scrollato in fondo. Brutto.
 *
 * Questo componente ascolta i cambi rotta e fa scroll(0, 0) automaticamente.
 *
 * USO: mettilo dentro <BrowserRouter>, sopra ai <Routes>:
 *   <BrowserRouter>
 *     <ScrollToTop />
 *     <Routes>...</Routes>
 *   </BrowserRouter>
 *
 * ECCEZIONE: se l'URL contiene un hash (#about), NON facciamo scroll-to-top:
 * il browser scrolla all'ancora, lasciamo che lo faccia.
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return; // l'URL ha un'ancora → lasciamo gestire al browser/CSS

    // Scroll smooth per visite umane, instant per navigazioni rapide
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return null; // questo componente non renderizza nulla
};

export default ScrollToTop;
