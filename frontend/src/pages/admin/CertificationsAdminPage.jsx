/**
 * PAGES/ADMIN/CERTIFICATIONSADMINPAGE.JSX — CRUD certificazioni e titoli di studio
 */

import { useForm, Controller } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { Badge } from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import ImageUploader from '../../components/admin/ImageUploader';
import AdminFormArrayField from '../../components/admin/AdminFormArrayField';
import certificationsApi from '../../api/certificationsApi';
import useAdminCrud from '../../hooks/useAdminCrud';
import { CERT_TYPES } from '../../utils/constants';
import { formatLongDate } from '../../utils/formatters';

const CertificationsAdminPage = () => {
  const crud = useAdminCrud(certificationsApi, 'getAll');

  return (
    <AdminLayout
      title="Certificazioni e istruzione"
      actions={
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary">
          <i className="fas fa-plus"></i> Nuovo titolo
        </button>
      }
    >
      <Notification notification={crud.notification} />

      <DataTable
        items={crud.items}
        loading={crud.loading}
        searchable
        searchKeys={['title', 'issuer']}
        columns={[
          { key: 'title', label: 'Titolo', primary: true },
          {
            key: 'issuer',
            label: 'Ente',
            render: (item) => <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{item.issuer}</span>,
          },
          {
            key: 'type',
            label: 'Tipo',
            render: (item) => (
              <Badge variant={item.type === 'certification' ? 'info' : 'accent'}>
                {CERT_TYPES[item.type]?.label || item.type}
              </Badge>
            ),
          },
          {
            key: 'issueDate',
            label: 'Rilasciato',
            render: (item) => (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                {item.issueDate ? formatLongDate(item.issueDate) : '—'}
              </span>
            ),
          },
          {
            key: 'grade',
            label: 'Voto',
            render: (item) => item.grade
              ? <Badge variant="warning">{item.grade}</Badge>
              : '—',
          },
        ]}
        onEdit={crud.startEdit}
        onDelete={crud.remove}
        emptyMessage="Nessuna certificazione ancora."
        emptyIcon="fas fa-certificate"
      />

      {!crud.loading && crud.items.length === 0 && (
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary" style={{ marginTop: 'var(--space-4)' }}>
          <i className="fas fa-plus"></i> Aggiungi la prima
        </button>
      )}

      <Modal
        isOpen={crud.editing !== null || crud.isCreating}
        onClose={crud.closeForm}
        title={crud.editing ? 'Modifica titolo' : 'Nuovo titolo'}
        size="lg"
      >
        <CertificationForm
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

const CertificationForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const toDateInput = (val) => val ? new Date(val).toISOString().slice(0, 10) : '';

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initial?.title || '',
      issuer: initial?.issuer || '',
      type: initial?.type || 'certification',
      issueDate: toDateInput(initial?.issueDate),
      startDate: toDateInput(initial?.startDate),
      credentialId: initial?.credentialId || '',
      credentialUrl: initial?.credentialUrl || '',
      grade: initial?.grade || '',
      eqfLevel: initial?.eqfLevel || '',
      location: initial?.location || '',
      skills: initial?.skills || [],
      image: initial?.image || null,
      order: initial?.order || 0,
    },
  });

  const submit = (data) => {
    return onSubmit({
      ...data,
      issueDate: data.issueDate ? new Date(data.issueDate).toISOString() : null,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : null,
      eqfLevel: data.eqfLevel ? parseInt(data.eqfLevel, 10) : undefined,
    });
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit(submit)}>
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Informazioni base</h3>

        <div className="admin-form-field">
          <label>Titolo <span className="required">*</span></label>
          <input
            placeholder="es. Web Developer Certificate"
            className={errors.title ? 'input-error' : ''}
            disabled={submitting}
            {...register('title', { required: 'Obbligatorio' })}
          />
          {errors.title && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.title.message}</span>}
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Ente / Istituto <span className="required">*</span></label>
            <input
              placeholder="es. Epicode"
              className={errors.issuer ? 'input-error' : ''}
              disabled={submitting}
              {...register('issuer', { required: 'Obbligatorio' })}
            />
            {errors.issuer && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.issuer.message}</span>}
          </div>

          <div className="admin-form-field">
            <label>Tipo</label>
            <select disabled={submitting} {...register('type')}>
              <option value="certification">Certificazione</option>
              <option value="education">Istruzione (titolo di studio)</option>
            </select>
          </div>
        </div>

        <div className="admin-form-field">
          <label>Località</label>
          <input
            placeholder="es. Torino, Italia"
            disabled={submitting}
            {...register('location')}
          />
        </div>
      </section>

      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Date e dettagli</h3>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Data inizio <span className="optional">(per istruzione)</span></label>
            <input type="date" disabled={submitting} {...register('startDate')} />
          </div>

          <div className="admin-form-field">
            <label>Data rilascio <span className="required">*</span></label>
            <input
              type="date"
              className={errors.issueDate ? 'input-error' : ''}
              disabled={submitting}
              {...register('issueDate', { required: 'Obbligatoria' })}
            />
            {errors.issueDate && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.issueDate.message}</span>}
          </div>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Voto (se applicabile)</label>
            <input
              placeholder="es. 86/100, A, ottimo"
              disabled={submitting}
              {...register('grade')}
            />
          </div>

          <div className="admin-form-field">
            <label>Livello EQF <span className="optional">(1-8, per istruzione)</span></label>
            <input
              type="number"
              min="1"
              max="8"
              placeholder="4"
              disabled={submitting}
              {...register('eqfLevel')}
            />
          </div>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>ID credenziale</label>
            <input
              placeholder="es. WDPT0523IT"
              disabled={submitting}
              {...register('credentialId')}
            />
          </div>

          <div className="admin-form-field">
            <label>URL verifica</label>
            <input
              type="url"
              placeholder="https://..."
              disabled={submitting}
              {...register('credentialUrl')}
            />
          </div>
        </div>
      </section>

      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Visuale</h3>

        <Controller
          control={control}
          name="image"
          render={({ field }) => (
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              resourceType="certifications"
              label="Immagine del certificato/diploma"
              aspectRatio="16/11"
              disabled={submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="skills"
          render={({ field }) => (
            <AdminFormArrayField
              label="Competenze acquisite"
              hint="Skill correlate, mostrate come tag sotto il titolo."
              placeholder="es. JavaScript"
              value={field.value}
              onChange={field.onChange}
              disabled={submitting}
            />
          )}
        />
      </section>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel} className="admin-btn admin-btn-ghost" disabled={submitting}>
          Annulla
        </button>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting ? <><i className="fas fa-circle-notch fa-spin"></i> Salvataggio...</> : <><i className="fas fa-floppy-disk"></i> Salva</>}
        </button>
      </div>
    </form>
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

export default CertificationsAdminPage;
