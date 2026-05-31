/**
 * COMPONENTS/COMMON/LOADER.JSX — Loader per stati di caricamento
 *
 * Due varianti:
 * - <Loader fullScreen /> → loader iniziale che copre tutta la pagina
 * - <Loader /> → loader inline (es. dentro una card mentre carica dati)
 */

import './Loader.css';

const Loader = ({ fullScreen = false, message = 'Caricamento...' }) => {
  if (fullScreen) {
    return (
      <div className="loader-fullscreen" role="status" aria-label="Caricamento in corso">
        <div className="loader-content">
          {/* Spinner con doppio cerchio rotante */}
          <div className="loader-spinner">
            <div className="loader-ring loader-ring-1"></div>
            <div className="loader-ring loader-ring-2"></div>
            <div className="loader-ring loader-ring-3"></div>
          </div>
          <div className="loader-text">{message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="loader-inline" role="status" aria-label="Caricamento">
      <div className="loader-spinner-small">
        <div className="loader-ring loader-ring-1"></div>
        <div className="loader-ring loader-ring-2"></div>
      </div>
    </div>
  );
};

export default Loader;
