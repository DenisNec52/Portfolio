/**
 * PAGES/ADMIN/EXPERIENCESADMINPAGE.JSX — CRUD esperienze lavorative
 */

import { useForm, Controller } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { Badge } from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import ImageUploader from '../../components/admin/ImageUploader';
import AdminFormArrayField from '../../components/admin/AdminFormArrayField';
import experienceApi from '../../api/experienceApi';
import useAdminCrud from '../../hooks/useAdminCrud';
import { EXPERIENCE_TYPES } from '../../utils/constants';
import { formatDateRange } from '../../utils/formatters';

const ExperiencesAdminPage = () => {
  const crud = useAdminCrud(experienceApi, 'getAll');

  return (
    <AdminLayout
      title="Esperienze lavorative"
      actions={
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary">
          <i className="fas fa-plus"></i> Nuova esperienza
        </button>
      }
    >
      <Notification notification={crud.notification} />

      <DataTable
        items={crud.items}
        loading={crud.loading}
        searchable
        searchKeys={['role', 'company', 'description']}
        columns={[
          {
            key: 'role',
            label: 'Ruolo',
            primary: true,
            render: (item) => (
              <div>
                <div>{item.role}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                  @ {item.company}
                </div>
              </div>
            ),
          },
          {
            key: 'period',
            label: 'Periodo',
            render: (item) => (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                {formatDateRange(item.startDate, item.endDate, item.current)}
              </span>
            ),
          },
          {
            key: 'type',
            label: 'Tipo',
            render: (item) => <Badge>{EXPERIENCE_TYPES[item.type] || item.type}</Badge>,
          },
          {
            key: 'current',
            label: 'Stato',
            render: (item) =>
              item.current
                ? <Badge variant="success">In corso</Badge>
                : <Badge>Conclusa</Badge>,
          },
        ]}
        onEdit={crud.startEdit}
        onDelete={crud.remove}
        emptyMessage="Nessuna esperienza ancora."
        emptyIcon="fas fa-briefcase"
      />

      {!crud.loading && crud.items.length === 0 && (
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary" style={{ marginTop: 'var(--space-4)' }}>
          <i className="fas fa-plus"></i> Aggiungi la prima
        </button>
      )}

      <Modal
        isOpen={crud.editing !== null || crud.isCreating}
        onClose={crud.closeForm}
        title={crud.editing ? 'Modifica esperienza' : 'Nuova esperienza'}
        size="lg"
      >
        <ExperienceForm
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
// FORM
// ─────────────────────────────────────────────────────────────────────────────

const ExperienceForm = ({ initial, onSubmit, onCancel, submitting }) => {
  // Convertiamo le date ISO in formato yyyy-mm-dd per <input type="date">
  const toDateInput = (val) => {
    if (!val) return '';
    return new Date(val).toISOString().slice(0, 10);
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: initial?.role || '',
      company: initial?.company || '',
      location: initial?.location || '',
      type: initial?.type || 'full-time',
      startDate: toDateInput(initial?.startDate),
      endDate: toDateInput(initial?.endDate),
      current: initial?.current || false,
      description: initial?.description || '',
      responsibilities: initial?.responsibilities || [],
      technologies: initial?.technologies || [],
      companyLogo: initial?.companyLogo || null,
      order: initial?.order || 0,
    },
  });

  const isCurrent = watch('current');

  // Quando attiviamo "current", svuotiamo endDate (evita inconsistenze)
  const handleCurrentChange = (e) => {
    const checked = e.target.checked;
    setValue('current', checked, { shouldDirty: true });
    if (checked) setValue('endDate', '', { shouldDirty: true });
  };

  // Wrapper submit per pulire i dati prima di inviarli
  const submit = (data) => {
    const payload = {
      ...data,
      startDate: data.startDate ? new Date(data.startDate).toISOString() : null,
      endDate: data.current ? null : (data.endDate ? new Date(data.endDate).toISOString() : null),
    };
    return onSubmit(payload);
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit(submit)}>
      {/* Sezione: ruolo e azienda */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Ruolo e azienda</h3>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Ruolo <span className="required">*</span></label>
            <input
              placeholder="es. Saldatore Carpentiere"
              className={errors.role ? 'input-error' : ''}
              disabled={submitting}
              {...register('role', { required: 'Obbligatorio' })}
            />
            {errors.role && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.role.message}</span>}
          </div>

          <div className="admin-form-field">
            <label>Azienda <span className="required">*</span></label>
            <input
              placeholder="es. MasterWatt S.r.l."
              className={errors.company ? 'input-error' : ''}
              disabled={submitting}
              {...register('company', { required: 'Obbligatorio' })}
            />
            {errors.company && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.company.message}</span>}
          </div>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Località</label>
            <input
              placeholder="es. Pianezza (TO), Italia"
              disabled={submitting}
              {...register('location')}
            />
          </div>

          <div className="admin-form-field">
            <label>Tipo di contratto</label>
            <select disabled={submitting} {...register('type')}>
              {Object.entries(EXPERIENCE_TYPES).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <Controller
          control={control}
          name="companyLogo"
          render={({ field }) => (
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              resourceType="experiences"
              label="Logo azienda (opzionale)"
              aspectRatio="1/1"
              disabled={submitting}
            />
          )}
        />
      </section>

      {/* Sezione: periodo */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Periodo</h3>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Data inizio <span className="required">*</span></label>
            <input
              type="date"
              className={errors.startDate ? 'input-error' : ''}
              disabled={submitting}
              {...register('startDate', { required: 'Obbligatoria' })}
            />
            {errors.startDate && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.startDate.message}</span>}
          </div>

          <div className="admin-form-field">
            <label>Data fine <span className="optional">(vuota se in corso)</span></label>
            <input
              type="date"
              disabled={submitting || isCurrent}
              {...register('endDate')}
            />
          </div>
        </div>

        <label className="admin-form-checkbox">
          <input
            type="checkbox"
            checked={isCurrent}
            onChange={handleCurrentChange}
            disabled={submitting}
          />
          Sono attualmente impiegato in questo ruolo
        </label>
      </section>

      {/* Sezione: descrizione */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Descrizione</h3>

        <div className="admin-form-field">
          <label>Descrizione del ruolo</label>
          <textarea
            rows="4"
            placeholder="Cosa hai fatto in questo ruolo, in quale settore, con quali responsabilità generali..."
            disabled={submitting}
            {...register('description')}
          />
        </div>

        <Controller
          control={control}
          name="responsibilities"
          render={({ field }) => (
            <AdminFormArrayField
              label="Responsabilità (lista bullet)"
              hint="Singole attività che svolgevi. Una per riga."
              placeholder="es. Saldatura di tubi per riscaldatori industriali"
              value={field.value}
              onChange={field.onChange}
              disabled={submitting}
            />
          )}
        />

        <Controller
          control={control}
          name="technologies"
          render={({ field }) => (
            <AdminFormArrayField
              label="Tecnologie / strumenti"
              hint="es. TIG, MIG/MAG, Disegno tecnico"
              placeholder="es. TIG"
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

export default ExperiencesAdminPage;
