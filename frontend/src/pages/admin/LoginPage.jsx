/**
 * PAGES/ADMIN/LOGINPAGE.JSX — Login admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Form con email + password che chiama authApi.login().
 * Al successo: redirect a /admin/dashboard (o alla pagina protetta originale,
 * se l'utente era atterrato qui via ProtectedRoute).
 *
 * VALIDAZIONE: react-hook-form (lo stesso del ContactForm).
 *
 * STATI:
 *   - Mentre verifichiamo la sessione esistente (AuthContext.isLoading): Loader.
 *   - Se siamo già loggati: redirect immediato a /admin/dashboard.
 *   - Form: stato "submitting" durante la chiamata API.
 *   - Errore credenziali: messaggio rosso, password svuotata, focus tornato sull'email.
 *
 * SICUREZZA:
 * - autocomplete="username" / "current-password" → password manager friendly
 * - rate limiting backend (5/15min), eventuale 429 mostrato come "troppi tentativi"
 *
 * NB: questa è una rotta pubblica (chiunque può aprirla), MA se sei già
 * loggato non ha senso mostrarla → redirect.
 */

import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import './LoginPage.css';

const LoginPage = () => {
  const { isAuthenticated, isLoading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef(null);

  // Determina dove tornare dopo il login: se l'utente è stato dirottato qui da
  // ProtectedRoute, useremo location.state.from per riportarlo dove voleva andare.
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
  });

  // Se già loggato → redirect immediato
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const onSubmit = async ({ email, password }) => {
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      // Successo: AuthContext aggiorna user → useEffect sopra fa il redirect.
    } catch (err) {
      // 429 = rate limit (troppi tentativi), 401 = credenziali errate
      if (err.status === 429) {
        setError('Troppi tentativi. Riprova tra qualche minuto.');
      } else if (err.status === 401) {
        setError('Email o password non valide.');
      } else {
        setError(err.message || 'Errore durante il login. Riprova.');
      }
      // Svuota la password ma lascia l'email (ricomincia a cliccare il submit)
      setValue('password', '');
      // Focus indietro al campo email
      emailRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  // Mentre AuthContext verifica la sessione iniziale, evitiamo di "flashare" il form
  if (authLoading) return <Loader fullScreen message="Verifica sessione..." />;

  return (
    <motion.div
      className="login-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Sfondo decorativo */}
      <div className="login-bg">
        <div className="login-orb login-orb-1"></div>
        <div className="login-orb login-orb-2"></div>
      </div>

      <div className="login-container">
        {/* Link torna home */}
        <Link to="/" className="login-back">
          <i className="fas fa-arrow-left"></i> Torna al sito
        </Link>

        <motion.div
          className="login-card"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* Logo */}
          <div className="login-logo">
            <span className="login-logo-mark">DN</span>
          </div>

          {/* Header */}
          <h1 className="login-title">Area amministrativa</h1>
          <p className="login-subtitle">
            Accedi per gestire i contenuti del portfolio.
          </p>

          {/* Form */}
          <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="login-field">
              <label htmlFor="email">Email</label>
              <div className="login-input-wrap">
                <i className="fas fa-envelope login-input-icon"></i>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="admin@example.com"
                  className={errors.email ? 'input-error' : ''}
                  disabled={submitting}
                  {...register('email', {
                    required: 'Email obbligatoria',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Email non valida',
                    },
                  })}
                  ref={(e) => {
                    register('email').ref(e);
                    emailRef.current = e;
                  }}
                />
              </div>
              {errors.email && (
                <span className="form-error">
                  <i className="fas fa-circle-exclamation"></i> {errors.email.message}
                </span>
              )}
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="login-input-wrap">
                <i className="fas fa-lock login-input-icon"></i>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={errors.password ? 'input-error' : ''}
                  disabled={submitting}
                  {...register('password', {
                    required: 'Password obbligatoria',
                    minLength: { value: 1, message: 'Password obbligatoria' },
                  })}
                />
              </div>
              {errors.password && (
                <span className="form-error">
                  <i className="fas fa-circle-exclamation"></i> {errors.password.message}
                </span>
              )}
            </div>

            {/* Errore generale */}
            {error && (
              <motion.div
                className="login-error"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <i className="fas fa-circle-xmark"></i>
                {error}
              </motion.div>
            )}

            <button type="submit" className="login-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i> Accesso in corso...
                </>
              ) : (
                <>
                  Accedi <i className="fas fa-arrow-right"></i>
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <i className="fas fa-shield-halved"></i>
            Connessione sicura. Cookie httpOnly + JWT.
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LoginPage;
