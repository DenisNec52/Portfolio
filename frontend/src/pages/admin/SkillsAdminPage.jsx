/**
 * PAGES/ADMIN/SKILLSADMINPAGE.JSX — CRUD competenze
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Lista skill raggruppate per categoria + modal per create/edit.
 * Usa useAdminCrud per la logica condivisa, DataTable per la lista, Modal+SkillForm per l'editor.
 */

import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { Badge } from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import skillsApi from '../../api/skillsApi';
import useAdminCrud from '../../hooks/useAdminCrud';
import { SKILL_CATEGORIES } from '../../utils/constants';

const SkillsAdminPage = () => {
  const crud = useAdminCrud(skillsApi, 'getAll');

  // Raggruppiamo per categoria per visualizzazione più chiara
  const grouped = useMemo(() => {
    const map = {};
    crud.items.forEach((s) => {
      if (!map[s.category]) map[s.category] = [];
      map[s.category].push(s);
    });
    return map;
  }, [crud.items]);

  return (
    <AdminLayout
      title="Competenze"
      actions={
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary">
          <i className="fas fa-plus"></i> Nuova competenza
        </button>
      }
    >
      <Notification notification={crud.notification} />

      {crud.loading && (
        <div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 64, marginBottom: 8 }}></div>
          ))}
        </div>
      )}

      {!crud.loading && crud.items.length === 0 && (
        <EmptyState onCreate={crud.startCreate} />
      )}

      {!crud.loading && crud.items.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {Object.entries(SKILL_CATEGORIES).map(([key, meta]) => {
            const items = grouped[key];
            if (!items?.length) return null;
            return (
              <section key={key}>
                <h3 style={{
                  fontSize: 'var(--text-base)',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: 'var(--tracking-wide)',
                  marginBottom: 'var(--space-4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                }}>
                  <i className={meta.icon} style={{ color: meta.color }}></i>
                  {meta.label}
                  <span style={{
                    padding: '2px 10px',
                    background: 'var(--color-bg-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                  }}>{items.length}</span>
                </h3>

                <DataTable
                  items={items}
                  loading={false}
                  columns={[
                    {
                      key: 'name',
                      label: 'Nome',
                      primary: true,
                      render: (item) => (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <i className={item.icon} style={{ color: item.color || 'var(--color-primary)', width: 20 }}></i>
                          {item.name}
                        </span>
                      ),
                    },
                    {
                      key: 'level',
                      label: 'Livello',
                      render: (item) => (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
                          <div style={{
                            flex: 1,
                            height: 6,
                            background: 'var(--color-bg)',
                            borderRadius: 'var(--radius-full)',
                            overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${item.level}%`,
                              height: '100%',
                              background: item.color || 'var(--gradient-primary)',
                            }}></div>
                          </div>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', minWidth: 35 }}>
                            {item.level}%
                          </span>
                        </div>
                      ),
                    },
                    {
                      key: 'yearsOfExperience',
                      label: 'Anni',
                      render: (item) =>
                        item.yearsOfExperience > 0
                          ? <Badge>{item.yearsOfExperience} {item.yearsOfExperience === 1 ? 'anno' : 'anni'}</Badge>
                          : '—',
                    },
                  ]}
                  onEdit={crud.startEdit}
                  onDelete={crud.remove}
                />
              </section>
            );
          })}
        </div>
      )}

      {/* Modal create/edit */}
      <Modal
        isOpen={crud.editing !== null || crud.isCreating}
        onClose={crud.closeForm}
        title={crud.editing ? 'Modifica competenza' : 'Nuova competenza'}
        size="md"
      >
        <SkillForm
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
// FORM SKILL
// ─────────────────────────────────────────────────────────────────────────────

const SkillForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: initial?.name || '',
      category: initial?.category || 'webdev',
      level: initial?.level ?? 50,
      icon: initial?.icon || 'fas fa-code',
      color: initial?.color || '#6366F1',
      yearsOfExperience: initial?.yearsOfExperience || 0,
      order: initial?.order || 0,
    },
  });

  return (
    <form className="admin-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="admin-form-row admin-form-row-2">
        <div className="admin-form-field">
          <label htmlFor="skill-name">Nome <span className="required">*</span></label>
          <input
            id="skill-name"
            placeholder="es. React"
            className={errors.name ? 'input-error' : ''}
            disabled={submitting}
            {...register('name', { required: 'Obbligatorio' })}
          />
          {errors.name && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.name.message}</span>}
        </div>

        <div className="admin-form-field">
          <label htmlFor="skill-category">Categoria</label>
          <select id="skill-category" disabled={submitting} {...register('category')}>
            {Object.entries(SKILL_CATEGORIES).map(([key, meta]) => (
              <option key={key} value={key}>{meta.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-form-field">
        <label htmlFor="skill-level">Livello: 0-100 <span className="required">*</span></label>
        <input
          id="skill-level"
          type="number"
          min="0"
          max="100"
          className={errors.level ? 'input-error' : ''}
          disabled={submitting}
          {...register('level', {
            required: 'Obbligatorio',
            valueAsNumber: true,
            min: { value: 0, message: 'Min 0' },
            max: { value: 100, message: 'Max 100' },
          })}
        />
        <span className="admin-form-hint">
          Determina la lunghezza della barra. 50 = intermedio, 80 = esperto, 100 = padronanza completa.
        </span>
        {errors.level && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.level.message}</span>}
      </div>

      <div className="admin-form-row admin-form-row-2">
        <div className="admin-form-field">
          <label htmlFor="skill-icon">Icona Font Awesome</label>
          <input
            id="skill-icon"
            placeholder="es. fab fa-react"
            disabled={submitting}
            {...register('icon')}
          />
          <span className="admin-form-hint">
            Cerca su <a href="https://fontawesome.com/icons" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)' }}>fontawesome.com/icons</a> e copia la classe.
          </span>
        </div>

        <div className="admin-form-field">
          <label htmlFor="skill-color">Colore (hex)</label>
          <input
            id="skill-color"
            type="text"
            placeholder="#6366F1"
            disabled={submitting}
            {...register('color')}
          />
          <span className="admin-form-hint">Solo hex completo (es. #61DAFB).</span>
        </div>
      </div>

      <div className="admin-form-row admin-form-row-2">
        <div className="admin-form-field">
          <label htmlFor="skill-years">Anni di esperienza</label>
          <input
            id="skill-years"
            type="number"
            min="0"
            disabled={submitting}
            {...register('yearsOfExperience', { valueAsNumber: true, min: 0 })}
          />
        </div>

        <div className="admin-form-field">
          <label htmlFor="skill-order">Ordine <span className="optional">(0 = primo)</span></label>
          <input
            id="skill-order"
            type="number"
            disabled={submitting}
            {...register('order', { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel} className="admin-btn admin-btn-ghost" disabled={submitting}>
          Annulla
        </button>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting ? (
            <><i className="fas fa-circle-notch fa-spin"></i> Salvataggio...</>
          ) : (
            <><i className="fas fa-floppy-disk"></i> Salva</>
          )}
        </button>
      </div>
    </form>
  );
};

// Componenti utility riutilizzati anche dalle altre pagine ─────────────────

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

const EmptyState = ({ onCreate }) => (
  <div className="data-table-empty">
    <i className="fas fa-code"></i>
    <p>Nessuna competenza ancora.</p>
    <button onClick={onCreate} className="admin-btn admin-btn-primary" style={{ marginTop: 12 }}>
      <i className="fas fa-plus"></i> Aggiungi la prima
    </button>
  </div>
);

export default SkillsAdminPage;
