/**
 * COMPONENTS/PUBLIC/CONTACTFORM.JSX — Form di contatto
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * Layout a 2 colonne:
 * - Sinistra: info contatti (email, telefono, location, social) — letti dal backend
 * - Destra: form con validazione react-hook-form
 *
 * VALIDAZIONE:
 * react-hook-form gestisce errori per campo (required, minLength, regex email).
 * Mostriamo messaggi inline e validation-on-blur (più UX-friendly di on-submit).
 *
 * STATI:
 * - idle: pronto per submit
 * - submitting: pulsante disabilitato + spinner
 * - success: feedback verde + form svuotato
 * - error: messaggio rosso, form mantenuto per ritentare
 *
 * Anti-spam:
 * Il backend rate-limita a 5 invii/ora per IP. Se superato, il backend ritorna
 * 429 e mostriamo il messaggio.
 */

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import contactApi from '../../api/contactApi';
import personalInfoApi from '../../api/personalInfoApi';
import AnimatedSection from '../common/AnimatedSection';
import './ContactForm.css';

const ContactForm = ({ data: dataProp = null }) => {
  const [info, setInfo] = useState(dataProp);
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',  // valida al blur del campo (più friendly di onChange)
  });

  // Carica info contatto se non passate come prop
  useEffect(() => {
    if (dataProp) {
      setInfo(dataProp);
      return;
    }
    personalInfoApi.get().then(setInfo).catch(() => {});
  }, [dataProp]);

  const onSubmit = async (formData) => {
    setStatus('submitting');
    setErrorMessage('');

    try {
      await contactApi.submit(formData);
      setStatus('success');
      reset();
      // Tracking
      if (window.__trackEvent) {
        window.__trackEvent('form_submit', { form: 'contact' });
      }
      // Ritorna a idle dopo 5 secondi così il form torna utilizzabile
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err.message ||
          'Errore invio messaggio. Riprova oppure scrivimi direttamente via email.'
      );
    }
  };

  return (
    <AnimatedSection id="contact" className="section contact-section">
      <div className="container-app">
        <span className="section-eyebrow">07 — Contatti</span>
        <h2 className="section-title">Lavoriamo insieme</h2>
        <p className="section-subtitle">
          Hai un progetto in mente, un'opportunità, o solo vuoi salutare?
          Scrivimi qui o usa i contatti diretti.
        </p>

        <div className="contact-grid">
          {/* Colonna info */}
          <div className="contact-info">
            <h3 className="contact-info-title">Resta in contatto</h3>
            <p className="contact-info-text">
              Rispondo solitamente entro 24-48 ore. Per opportunità professionali
              o collaborazioni tecniche, l'email è il canale preferito.
            </p>

            <div className="contact-channels">
              {info?.email && (
                <a
                  href={`mailto:${info.email}`}
                  className="contact-channel"
                  onClick={() => window.__trackEvent?.('click', { target: 'email-link' })}
                >
                  <div className="contact-channel-icon">
                    <i className="fas fa-envelope"></i>
                  </div>
                  <div>
                    <div className="contact-channel-label">Email</div>
                    <div className="contact-channel-value">{info.email}</div>
                  </div>
                </a>
              )}

              {info?.phone && (
                <a
                  href={`tel:${info.phone.replace(/\s/g, '')}`}
                  className="contact-channel"
                  onClick={() => window.__trackEvent?.('click', { target: 'phone-link' })}
                >
                  <div className="contact-channel-icon">
                    <i className="fas fa-phone"></i>
                  </div>
                  <div>
                    <div className="contact-channel-label">Telefono</div>
                    <div className="contact-channel-value">{info.phone}</div>
                  </div>
                </a>
              )}

              {info?.location && (
                <div className="contact-channel">
                  <div className="contact-channel-icon">
                    <i className="fas fa-location-dot"></i>
                  </div>
                  <div>
                    <div className="contact-channel-label">Località</div>
                    <div className="contact-channel-value">{info.location}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Social */}
            {info?.socials && (
              <div className="contact-socials">
                {info.socials.github && (
                  <a
                    href={info.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social"
                    aria-label="GitHub"
                  >
                    <i className="fab fa-github"></i>
                  </a>
                )}
                {info.socials.linkedin && (
                  <a
                    href={info.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social"
                    aria-label="LinkedIn"
                  >
                    <i className="fab fa-linkedin-in"></i>
                  </a>
                )}
                {info.socials.twitter && (
                  <a
                    href={info.socials.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social"
                    aria-label="Twitter"
                  >
                    <i className="fab fa-x-twitter"></i>
                  </a>
                )}
                {info.socials.instagram && (
                  <a
                    href={info.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social"
                    aria-label="Instagram"
                  >
                    <i className="fab fa-instagram"></i>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Colonna form */}
          <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="name">Nome *</label>
                <input
                  id="name"
                  type="text"
                  className={errors.name ? 'input-error' : ''}
                  placeholder="Mario Rossi"
                  disabled={status === 'submitting'}
                  {...register('name', {
                    required: 'Nome obbligatorio',
                    minLength: { value: 2, message: 'Minimo 2 caratteri' },
                    maxLength: { value: 100, message: 'Massimo 100 caratteri' },
                  })}
                />
                {errors.name && (
                  <span className="form-error">
                    <i className="fas fa-circle-exclamation"></i> {errors.name.message}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  className={errors.email ? 'input-error' : ''}
                  placeholder="mario@esempio.com"
                  disabled={status === 'submitting'}
                  {...register('email', {
                    required: 'Email obbligatoria',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Formato email non valido',
                    },
                  })}
                />
                {errors.email && (
                  <span className="form-error">
                    <i className="fas fa-circle-exclamation"></i> {errors.email.message}
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="subject">Oggetto</label>
              <input
                id="subject"
                type="text"
                className={errors.subject ? 'input-error' : ''}
                placeholder="Di cosa vorresti parlare?"
                disabled={status === 'submitting'}
                {...register('subject', {
                  maxLength: { value: 200, message: 'Massimo 200 caratteri' },
                })}
              />
              {errors.subject && (
                <span className="form-error">
                  <i className="fas fa-circle-exclamation"></i> {errors.subject.message}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="message">Messaggio *</label>
              <textarea
                id="message"
                rows="6"
                className={errors.message ? 'input-error' : ''}
                placeholder="Scrivi qui il tuo messaggio (minimo 10 caratteri)..."
                disabled={status === 'submitting'}
                {...register('message', {
                  required: 'Messaggio obbligatorio',
                  minLength: { value: 10, message: 'Minimo 10 caratteri' },
                  maxLength: { value: 5000, message: 'Massimo 5000 caratteri' },
                })}
              />
              {errors.message && (
                <span className="form-error">
                  <i className="fas fa-circle-exclamation"></i> {errors.message.message}
                </span>
              )}
            </div>

            {/* Privacy note */}
            <p className="form-note">
              <i className="fas fa-shield-halved"></i>
              I tuoi dati saranno usati solo per rispondere al tuo messaggio.
              Non condivido nulla con terzi.
            </p>

            {/* Submit + feedback */}
            <button
              type="submit"
              className="form-submit"
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? (
                <>
                  <i className="fas fa-circle-notch fa-spin"></i> Invio in corso...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i> Invia messaggio
                </>
              )}
            </button>

            {/* Feedback messaggi */}
            <AnimatePresence>
              {status === 'success' && (
                <motion.div
                  className="form-feedback form-feedback-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <i className="fas fa-circle-check"></i>
                  Grazie! Il tuo messaggio è stato inviato. Ti risponderò appena possibile.
                </motion.div>
              )}
              {status === 'error' && (
                <motion.div
                  className="form-feedback form-feedback-error"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <i className="fas fa-circle-xmark"></i>
                  {errorMessage}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>
    </AnimatedSection>
  );
};

export default ContactForm;
