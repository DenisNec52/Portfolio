/**
 * PAGES/ADMIN/PERSONALINFOADMINPAGE.JSX — Modifica dati personali
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Form completo per modificare:
 *   - Dati base (nome, titolo, tagline)
 *   - Bio
 *   - Foto profilo (ImageUploader)
 *   - CV file (ImageUploader, accetta anche PDF)
 *   - Contatti (location, email, phone)
 *   - Social links
 *   - Highlights (array editabile)
 *
 * FLUSSO:
 *   1. Mount → fetch dati esistenti → popola form
 *   2. Submit → PUT /personal-info → mostra notifica
 *
 * GESTIONE HIGHLIGHTS (array di stringhe):
 * Pattern riutilizzabile per campi array (lo userai anche per technologies,
 * skills nei progetti, ecc.):
 * - Lista visiva di "pillole" con X per rimuovere
 * - Input + bottone "Aggiungi" per aggiungere nuova
 * - Enter nell'input = aggiungi
 *
 * IMMAGINE-COME-OGGETTO:
 * Sia profileImage che cvFile sono oggetti { url, publicId } | null.
 * L'ImageUploader gestisce l'upload e ci dà l'oggetto pronto.
 */

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import ImageUploader from '../../components/admin/ImageUploader';
import personalInfoApi from '../../api/personalInfoApi';

const PersonalInfoAdminPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null); // {type, message}
  const [highlightInput, setHighlightInput] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      fullName: '',
      title: '',
      tagline: '',
      bio: '',
      location: '',
      email: '',
      phone: '',
      profileImage: null,
      cvFile: null,
      socials: { github: '', linkedin: '', twitter: '', instagram: '' },
      highlights: [],
    },
  });

  const highlights = watch('highlights') || [];

  // Carica dati esistenti
  useEffect(() => {
    personalInfoApi
      .get()
      .then((data) => {
        if (data) {
          reset({
            fullName: data.fullName || '',
            title: data.title || '',
            tagline: data.tagline || '',
            bio: data.bio || '',
            location: data.location || '',
            email: data.email || '',
            phone: data.phone || '',
            profileImage: data.profileImage || null,
            cvFile: data.cvFile || null,
            socials: {
              github: data.socials?.github || '',
              linkedin: data.socials?.linkedin || '',
              twitter: data.socials?.twitter || '',
              instagram: data.socials?.instagram || '',
            },
            highlights: data.highlights || [],
          });
        }
      })
      .catch((err) => {
        setNotification({ type: 'error', message: err.message || 'Errore caricamento dati' });
      })
      .finally(() => setLoading(false));
  }, [reset]);

  // Auto-clear notification dopo 5 sec
  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(t);
  }, [notification]);

  // Submit form
  const onSubmit = async (formData) => {
    setSaving(true);
    setNotification(null);
    try {
      await personalInfoApi.update(formData);
      setNotification({ type: 'success', message: 'Dati salvati con successo!' });
      reset(formData); // azzera isDirty
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore salvataggio' });
    } finally {
      setSaving(false);
    }
  };

  // Helper per highlights array
  const addHighlight = () => {
    const trimmed = highlightInput.trim();
    if (!trimmed) return;
    setValue('highlights', [...highlights, trimmed], { shouldDirty: true });
    setHighlightInput('');
  };

  const removeHighlight = (idx) => {
    setValue('highlights', highlights.filter((_, i) => i !== idx), { shouldDirty: true });
  };

  // Loading skeleton
  if (loading) {
    return (
      <AdminLayout title="Dati personali">
        <div className="admin-form">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 60 }}></div>
          ))}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dati personali">
      <form className="admin-form" onSubmit={handleSubmit(onSubmit)}>
        {/* ─── NOTIFICA ──────────────────────────────────────────────────── */}
        <AnimatePresence>
          {notification && (
            <motion.div
              className={`admin-notification admin-notification-${notification.type}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <i className={notification.type === 'success' ? 'fas fa-circle-check' : 'fas fa-circle-exclamation'}></i>
              {notification.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── SEZIONE: IDENTITÀ ─────────────────────────────────────────── */}
        <section className="admin-form-section">
          <div>
            <h2 className="admin-form-section-title">Identità</h2>
            <p className="admin-form-section-desc">Informazioni base che appaiono nella Hero del sito.</p>
          </div>

          <div className="admin-form-row admin-form-row-2">
            <div className="admin-form-field">
              <label htmlFor="fullName">
                Nome completo <span className="required">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                placeholder="Mario Rossi"
                className={errors.fullName ? 'input-error' : ''}
                disabled={saving}
                {...register('fullName', { required: 'Campo obbligatorio' })}
              />
              {errors.fullName && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.fullName.message}</span>}
            </div>

            <div className="admin-form-field">
              <label htmlFor="title">
                Titolo professionale <span className="required">*</span>
              </label>
              <input
                id="title"
                type="text"
                placeholder="Full-Stack Web Developer"
                className={errors.title ? 'input-error' : ''}
                disabled={saving}
                {...register('title', { required: 'Campo obbligatorio' })}
              />
              {errors.title && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.title.message}</span>}
            </div>
          </div>

          <div className="admin-form-field">
            <label htmlFor="tagline">
              Tagline <span className="optional">(max 300 caratteri)</span>
            </label>
            <textarea
              id="tagline"
              rows="2"
              placeholder="Una frase breve ed efficace che ti descrive..."
              className={errors.tagline ? 'input-error' : ''}
              disabled={saving}
              {...register('tagline', { maxLength: { value: 300, message: 'Max 300 caratteri' } })}
            />
            {errors.tagline && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.tagline.message}</span>}
          </div>

          <div className="admin-form-field">
            <label htmlFor="bio">
              Bio <span className="optional">(max 2000 caratteri, supporta paragrafi)</span>
            </label>
            <textarea
              id="bio"
              rows="6"
              placeholder="La tua bio dettagliata. Usa righe vuote per separare paragrafi."
              className={errors.bio ? 'input-error' : ''}
              disabled={saving}
              {...register('bio', { maxLength: { value: 2000, message: 'Max 2000 caratteri' } })}
            />
            <span className="admin-form-hint">
              Apparirà nella sezione "Chi sono". I doppi a-capo creano paragrafi separati.
            </span>
            {errors.bio && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.bio.message}</span>}
          </div>
        </section>

        {/* ─── SEZIONE: HIGHLIGHTS ───────────────────────────────────────── */}
        <section className="admin-form-section">
          <div>
            <h2 className="admin-form-section-title">Highlights</h2>
            <p className="admin-form-section-desc">Punti salienti mostrati nella Hero (i primi 3 vengono renderizzati visualmente).</p>
          </div>

          <div className="admin-form-array">
            <div className="admin-form-array-list">
              {highlights.length === 0 && (
                <p className="admin-form-hint">Nessun highlight. Aggiungine almeno uno qui sotto.</p>
              )}
              {highlights.map((item, idx) => (
                <div key={idx} className="admin-form-array-item">
                  {item}
                  <button
                    type="button"
                    onClick={() => removeHighlight(idx)}
                    className="admin-form-array-remove"
                    aria-label="Rimuovi"
                  >
                    <i className="fas fa-xmark"></i>
                  </button>
                </div>
              ))}
            </div>

            <div className="admin-form-array-input">
              <input
                type="text"
                placeholder="es. 'Diplomato Epicode 2024'"
                value={highlightInput}
                onChange={(e) => setHighlightInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addHighlight();
                  }
                }}
                disabled={saving}
              />
              <button type="button" onClick={addHighlight} className="admin-form-array-add" disabled={saving}>
                <i className="fas fa-plus"></i> Aggiungi
              </button>
            </div>
          </div>
        </section>

        {/* ─── SEZIONE: IMMAGINI / CV ────────────────────────────────────── */}
        <section className="admin-form-section">
          <div>
            <h2 className="admin-form-section-title">Foto e CV</h2>
            <p className="admin-form-section-desc">Foto profilo (Hero) e file CV scaricabile dal sito.</p>
          </div>

          <div className="admin-form-row admin-form-row-2">
            {/* Foto profilo */}
            <Controller
              control={control}
              name="profileImage"
              render={({ field: { value, onChange } }) => (
                <ImageUploader
                  value={value}
                  onChange={onChange}
                  resourceType="profile"
                  label="Foto profilo"
                  aspectRatio="1/1"
                  disabled={saving}
                />
              )}
            />

            {/* CV file */}
            <Controller
              control={control}
              name="cvFile"
              render={({ field: { value, onChange } }) => (
                <ImageUploader
                  value={value}
                  onChange={onChange}
                  resourceType="cv"
                  label="File CV (PDF)"
                  aspectRatio="3/4"
                  disabled={saving}
                />
              )}
            />
          </div>
        </section>

        {/* ─── SEZIONE: CONTATTI ─────────────────────────────────────────── */}
        <section className="admin-form-section">
          <div>
            <h2 className="admin-form-section-title">Contatti</h2>
            <p className="admin-form-section-desc">Mostrati nella sezione contatti e nel footer.</p>
          </div>

          <div className="admin-form-row admin-form-row-2">
            <div className="admin-form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="tuo@email.com"
                className={errors.email ? 'input-error' : ''}
                disabled={saving}
                {...register('email', {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email non valida' },
                })}
              />
              {errors.email && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.email.message}</span>}
            </div>

            <div className="admin-form-field">
              <label htmlFor="phone">Telefono</label>
              <input
                id="phone"
                type="text"
                placeholder="+39 123 456 7890"
                disabled={saving}
                {...register('phone')}
              />
            </div>
          </div>

          <div className="admin-form-field">
            <label htmlFor="location">Località</label>
            <input
              id="location"
              type="text"
              placeholder="Torino, Italia"
              disabled={saving}
              {...register('location')}
            />
          </div>
        </section>

        {/* ─── SEZIONE: SOCIAL ───────────────────────────────────────────── */}
        <section className="admin-form-section">
          <div>
            <h2 className="admin-form-section-title">Social</h2>
            <p className="admin-form-section-desc">Lascia vuoti quelli che non hai. URL completo (es. https://github.com/tuo-user).</p>
          </div>

          <div className="admin-form-row admin-form-row-2">
            <div className="admin-form-field">
              <label htmlFor="github"><i className="fab fa-github"></i> GitHub</label>
              <input id="github" type="url" placeholder="https://github.com/..." disabled={saving} {...register('socials.github')} />
            </div>

            <div className="admin-form-field">
              <label htmlFor="linkedin"><i className="fab fa-linkedin"></i> LinkedIn</label>
              <input id="linkedin" type="url" placeholder="https://linkedin.com/in/..." disabled={saving} {...register('socials.linkedin')} />
            </div>

            <div className="admin-form-field">
              <label htmlFor="twitter"><i className="fab fa-x-twitter"></i> Twitter / X</label>
              <input id="twitter" type="url" placeholder="https://x.com/..." disabled={saving} {...register('socials.twitter')} />
            </div>

            <div className="admin-form-field">
              <label htmlFor="instagram"><i className="fab fa-instagram"></i> Instagram</label>
              <input id="instagram" type="url" placeholder="https://instagram.com/..." disabled={saving} {...register('socials.instagram')} />
            </div>
          </div>
        </section>

        {/* ─── ACTIONS ───────────────────────────────────────────────────── */}
        <div className="admin-form-actions">
          {isDirty && !saving && (
            <span className="admin-form-hint" style={{ marginRight: 'auto', alignSelf: 'center' }}>
              <i className="fas fa-circle-exclamation" style={{ color: 'var(--color-warm)' }}></i> Modifiche non salvate
            </span>
          )}
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving || !isDirty}>
            {saving ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i> Salvataggio...
              </>
            ) : (
              <>
                <i className="fas fa-floppy-disk"></i> Salva modifiche
              </>
            )}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
};

export default PersonalInfoAdminPage;
