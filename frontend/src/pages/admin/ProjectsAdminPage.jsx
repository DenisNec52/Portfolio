/**
 * PAGES/ADMIN/PROJECTSADMINPAGE.JSX — CRUD progetti
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Form complesso: include cover image, gallery con caption per immagine, link
 * live e repo, tecnologie, status (draft/published/archived), featured.
 */

import { useState } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { Badge } from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import ImageUploader from '../../components/admin/ImageUploader';
import AdminFormArrayField from '../../components/admin/AdminFormArrayField';
import projectsApi from '../../api/projectsApi';
import uploadApi from '../../api/uploadApi';
import useAdminCrud from '../../hooks/useAdminCrud';
import { PROJECT_CATEGORIES } from '../../utils/constants';
import { formatLongDate } from '../../utils/formatters';

const ProjectsAdminPage = () => {
  const crud = useAdminCrud(projectsApi, 'getAdminAll');

  return (
    <AdminLayout
      title="Progetti"
      actions={
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary">
          <i className="fas fa-plus"></i> Nuovo progetto
        </button>
      }
    >
      <Notification notification={crud.notification} />

      <DataTable
        items={crud.items}
        loading={crud.loading}
        searchable
        searchKeys={['title', 'shortDescription']}
        columns={[
          {
            key: 'title',
            label: 'Titolo',
            primary: true,
            render: (item) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                {item.coverImage?.url ? (
                  <img src={item.coverImage.url} alt={item.title} style={{
                    width: 48, height: 48, borderRadius: 'var(--radius-md)', objectFit: 'cover', flexShrink: 0
                  }} />
                ) : (
                  <div style={{
                    width: 48, height: 48, borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg)', border: '1px solid var(--color-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--color-border-strong)', flexShrink: 0
                  }}>
                    <i className="fas fa-image"></i>
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 'var(--weight-semibold)' }}>{item.title}</div>
                  <div style={{
                    fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                  }}>/{item.slug}</div>
                </div>
              </div>
            ),
          },
          {
            key: 'category',
            label: 'Categoria',
            render: (item) => {
              const meta = PROJECT_CATEGORIES[item.category] || PROJECT_CATEGORIES.web;
              return (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <i className={meta.icon}></i> {meta.label}
                </span>
              );
            },
          },
          {
            key: 'status',
            label: 'Stato',
            render: (item) => (
              <Badge variant={
                item.status === 'published' ? 'success' :
                item.status === 'archived' ? 'default' : 'warning'
              }>
                {item.status === 'published' ? 'Pubblicato' :
                 item.status === 'archived' ? 'Archiviato' : 'Bozza'}
              </Badge>
            ),
          },
          {
            key: 'featured',
            label: 'Evidenza',
            render: (item) => item.featured
              ? <Badge variant="info"><i className="fas fa-star"></i> Sì</Badge>
              : '—',
          },
        ]}
        onEdit={crud.startEdit}
        onDelete={crud.remove}
        emptyMessage="Nessun progetto ancora."
        emptyIcon="fas fa-folder-open"
      />

      {!crud.loading && crud.items.length === 0 && (
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary" style={{ marginTop: 'var(--space-4)' }}>
          <i className="fas fa-plus"></i> Crea il primo
        </button>
      )}

      <Modal
        isOpen={crud.editing !== null || crud.isCreating}
        onClose={crud.closeForm}
        title={crud.editing ? 'Modifica progetto' : 'Nuovo progetto'}
        size="xl"
      >
        <ProjectForm
          initial={crud.editing}
          onSubmit={crud.save}
          onCancel={crud.closeForm}
          submitting={crud.submitting}
        />
      </Modal>
    </AdminLayout>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// FORM PROGETTO (con gallery dinamica)
// ─────────────────────────────────────────────────────────────────────────────

const ProjectForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const toDateInput = (val) => val ? new Date(val).toISOString().slice(0, 10) : '';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initial?.title || '',
      shortDescription: initial?.shortDescription || '',
      fullDescription: initial?.fullDescription || '',
      category: initial?.category || 'web',
      technologies: initial?.technologies || [],
      liveUrl: initial?.liveUrl || '',
      repoUrl: initial?.repoUrl || '',
      featured: initial?.featured || false,
      status: initial?.status || 'draft',
      startDate: toDateInput(initial?.startDate),
      endDate: toDateInput(initial?.endDate),
      coverImage: initial?.coverImage || null,
      gallery: initial?.gallery || [],
      order: initial?.order || 0,
    },
  });

  // useFieldArray gestisce la gallery (array di oggetti dinamico)
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'gallery',
  });

  const submit = (data) => {
    return onSubmit({
      ...data,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : null,
      endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
    });
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit(submit)}>
      {/* SEZIONE 1: Identificativo */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Informazioni base</h3>

        <div className="admin-form-field">
          <label>Titolo <span className="required">*</span></label>
          <input
            placeholder="es. Portfolio Full-Stack Personale"
            className={errors.title ? 'input-error' : ''}
            disabled={submitting}
            {...register('title', { required: 'Obbligatorio' })}
          />
          {errors.title && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.title.message}</span>}
          <span className="admin-form-hint">Lo slug URL verrà generato automaticamente.</span>
        </div>

        <div className="admin-form-field">
          <label>Descrizione breve <span className="required">*</span></label>
          <textarea
            rows="2"
            placeholder="Una frase di sintesi (max 300 caratteri)"
            className={errors.shortDescription ? 'input-error' : ''}
            disabled={submitting}
            {...register('shortDescription', {
              required: 'Obbligatoria',
              maxLength: { value: 300, message: 'Max 300 caratteri' },
            })}
          />
          {errors.shortDescription && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.shortDescription.message}</span>}
        </div>

        <div className="admin-form-field">
          <label>Descrizione completa</label>
          <textarea
            rows="6"
            placeholder="Descrizione dettagliata del progetto. Usa righe vuote per separare paragrafi."
            disabled={submitting}
            {...register('fullDescription')}
          />
          <span className="admin-form-hint">Apparirà nella pagina di dettaglio del progetto.</span>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Categoria</label>
            <select disabled={submitting} {...register('category')}>
              {Object.entries(PROJECT_CATEGORIES).map(([key, meta]) => (
                <option key={key} value={key}>{meta.label}</option>
              ))}
            </select>
          </div>

          <div className="admin-form-field">
            <label>Stato</label>
            <select disabled={submitting} {...register('status')}>
              <option value="draft">Bozza (non visibile sul sito)</option>
              <option value="published">Pubblicato</option>
              <option value="archived">Archiviato</option>
            </select>
          </div>
        </div>

        <label className="admin-form-checkbox">
          <input type="checkbox" disabled={submitting} {...register('featured')} />
          ⭐ Progetto in evidenza (mostrato per primo)
        </label>
      </section>

      {/* SEZIONE 2: Date */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Date</h3>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Data inizio</label>
            <input type="date" disabled={submitting} {...register('startDate')} />
          </div>

          <div className="admin-form-field">
            <label>Data fine</label>
            <input type="date" disabled={submitting} {...register('endDate')} />
          </div>
        </div>
      </section>

      {/* SEZIONE 3: Tecnologie e link */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Tecnologie e link</h3>

        <Controller
          control={control}
          name="technologies"
          render={({ field }) => (
            <AdminFormArrayField
              label="Stack tecnologico"
              hint="Tecnologie usate, mostrate come tag."
              placeholder="es. React"
              value={field.value}
              onChange={field.onChange}
              disabled={submitting}
            />
          )}
        />

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>URL demo live</label>
            <input
              type="url"
              placeholder="https://progetto.com"
              disabled={submitting}
              {...register('liveUrl')}
            />
          </div>

          <div className="admin-form-field">
            <label>URL repository</label>
            <input
              type="url"
              placeholder="https://github.com/user/repo"
              disabled={submitting}
              {...register('repoUrl')}
            />
          </div>
        </div>
      </section>

      {/* SEZIONE 4: Cover image */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Cover image</h3>

        <Controller
          control={control}
          name="coverImage"
          render={({ field }) => (
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              resourceType="projects"
              label="Immagine principale del progetto"
              aspectRatio="16/9"
              disabled={submitting}
            />
          )}
        />
      </section>

      {/* SEZIONE 5: Gallery */}
      <section className="admin-form-section">
        <div>
          <h3 className="admin-form-section-title">Gallery</h3>
          <p className="admin-form-section-desc">
            Screenshot e immagini aggiuntive mostrate nella pagina del progetto. Puoi aggiungere una caption per ogni immagine.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {fields.map((field, idx) => (
            <GalleryItem
              key={field.id}
              control={control}
              register={register}
              index={idx}
              onRemove={() => remove(idx)}
              disabled={submitting}
            />
          ))}

          <button
            type="button"
            onClick={() => append({ url: '', publicId: '', caption: '' })}
            className="admin-btn admin-btn-secondary"
            disabled={submitting}
          >
            <i className="fas fa-plus"></i> Aggiungi immagine alla gallery
          </button>
        </div>
      </section>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel} className="admin-btn admin-btn-ghost" disabled={submitting}>
          Annulla
        </button>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting
            ? <><i className="fas fa-circle-notch fa-spin"></i> Salvataggio...</>
            : <><i className="fas fa-floppy-disk"></i> Salva progetto</>}
        </button>
      </div>
    </form>
  );
};

/**
 * Singolo item della gallery: ImageUploader + caption + bottone rimuovi
 */
const GalleryItem = ({ control, register, index, onRemove, disabled }) => {
  return (
    <div style={{
      padding: 'var(--space-4)',
      background: 'var(--color-bg)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-lg)',
      position: 'relative',
    }}>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        style={{
          position: 'absolute',
          top: 'var(--space-3)',
          right: 'var(--space-3)',
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-danger)',
          cursor: 'pointer',
          fontSize: 'var(--text-sm)',
          zIndex: 2,
        }}
        title="Rimuovi immagine"
        aria-label="Rimuovi immagine"
      >
        <i className="fas fa-xmark"></i>
      </button>

      <Controller
        control={control}
        name={`gallery.${index}`}
        render={({ field }) => (
          <ImageUploader
            value={field.value?.url ? field.value : null}
            onChange={(val) => {
              if (val) {
                field.onChange({ ...field.value, url: val.url, publicId: val.publicId });
              } else {
                field.onChange({ ...field.value, url: '', publicId: '' });
              }
            }}
            resourceType="projects"
            label={`Immagine ${index + 1}`}
            aspectRatio="16/10"
            disabled={disabled}
          />
        )}
      />

      <div className="admin-form-field" style={{ marginTop: 'var(--space-3)' }}>
        <label>Didascalia (opzionale)</label>
        <input
          placeholder="es. 'Vista della dashboard admin'"
          disabled={disabled}
          {...register(`gallery.${index}.caption`)}
        />
      </div>
    </div>
  );
};

const Notification = ({ notification }) => (
  <AnimatePresence>
    {notification && (
      <motion.div
        className={`admin-notification admin-notification-${notification.type}`}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        style={{ marginBottom: 'var(--space-5)' }}
      >
        <i className={notification.type === 'success' ? 'fas fa-circle-check' : 'fas fa-circle-exclamation'}></i>
        {notification.message}
      </motion.div>
    )}
  </AnimatePresence>
);

export default ProjectsAdminPage;
