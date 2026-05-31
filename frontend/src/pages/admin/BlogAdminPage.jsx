/**
 * PAGES/ADMIN/BLOGADMINPAGE.JSX — CRUD articoli blog
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Form articolo con:
 * - Editor markdown (textarea + preview live affianco)
 * - Cover image
 * - Tags
 * - Status (draft/published) con publishedAt automatico
 */

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { Badge } from '../../components/admin/DataTable';
import Modal from '../../components/admin/Modal';
import ImageUploader from '../../components/admin/ImageUploader';
import AdminFormArrayField from '../../components/admin/AdminFormArrayField';
import blogApi from '../../api/blogApi';
import useAdminCrud from '../../hooks/useAdminCrud';
import { formatLongDate } from '../../utils/formatters';

const BlogAdminPage = () => {
  const crud = useAdminCrud(blogApi, 'getAdminAll');

  return (
    <AdminLayout
      title="Blog"
      actions={
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary">
          <i className="fas fa-pen-to-square"></i> Nuovo articolo
        </button>
      }
    >
      <Notification notification={crud.notification} />

      <DataTable
        items={crud.items}
        loading={crud.loading}
        searchable
        searchKeys={['title', 'excerpt']}
        columns={[
          {
            key: 'title',
            label: 'Titolo',
            primary: true,
            render: (item) => (
              <div>
                <div style={{ fontWeight: 'var(--weight-semibold)' }}>{item.title}</div>
                <div style={{
                  fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)',
                  fontFamily: 'var(--font-mono)',
                }}>/{item.slug}</div>
              </div>
            ),
          },
          {
            key: 'status',
            label: 'Stato',
            render: (item) => (
              <Badge variant={item.status === 'published' ? 'success' : 'warning'}>
                {item.status === 'published' ? 'Pubblicato' : 'Bozza'}
              </Badge>
            ),
          },
          {
            key: 'publishedAt',
            label: 'Data',
            render: (item) => (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                {item.publishedAt
                  ? formatLongDate(item.publishedAt)
                  : <em style={{ color: 'var(--color-text-muted)' }}>(non pubblicato)</em>}
              </span>
            ),
          },
          {
            key: 'views',
            label: 'Views',
            render: (item) => <Badge>{item.views || 0}</Badge>,
          },
          {
            key: 'readTime',
            label: 'Lettura',
            render: (item) => (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                {item.readTime || 1} min
              </span>
            ),
          },
        ]}
        onEdit={crud.startEdit}
        onDelete={crud.remove}
        emptyMessage="Nessun articolo ancora."
        emptyIcon="fas fa-feather"
      />

      {!crud.loading && crud.items.length === 0 && (
        <button onClick={crud.startCreate} className="admin-btn admin-btn-primary" style={{ marginTop: 'var(--space-4)' }}>
          <i className="fas fa-pen-to-square"></i> Scrivi il primo
        </button>
      )}

      <Modal
        isOpen={crud.editing !== null || crud.isCreating}
        onClose={crud.closeForm}
        title={crud.editing ? 'Modifica articolo' : 'Nuovo articolo'}
        size="xl"
      >
        <BlogForm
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
// FORM BLOG con preview markdown
// ─────────────────────────────────────────────────────────────────────────────

const BlogForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [showPreview, setShowPreview] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initial?.title || '',
      excerpt: initial?.excerpt || '',
      content: initial?.content || '',
      tags: initial?.tags || [],
      status: initial?.status || 'draft',
      coverImage: initial?.coverImage || null,
    },
  });

  const content = watch('content');
  const title = watch('title');

  return (
    <form className="admin-form" onSubmit={handleSubmit(onSubmit)}>
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Articolo</h3>

        <div className="admin-form-field">
          <label>Titolo <span className="required">*</span></label>
          <input
            placeholder="Il titolo del tuo articolo"
            className={errors.title ? 'input-error' : ''}
            disabled={submitting}
            {...register('title', { required: 'Obbligatorio' })}
          />
          {errors.title && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.title.message}</span>}
        </div>

        <div className="admin-form-field">
          <label>Estratto <span className="optional">(max 300 caratteri, mostrato nelle anteprime)</span></label>
          <textarea
            rows="2"
            placeholder="Una sintesi accattivante in 1-2 frasi..."
            disabled={submitting}
            {...register('excerpt', { maxLength: { value: 300, message: 'Max 300 caratteri' } })}
          />
          {errors.excerpt && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.excerpt.message}</span>}
          <span className="admin-form-hint">
            Se lasciato vuoto, verrà generato automaticamente dalle prime righe del contenuto.
          </span>
        </div>

        <div className="admin-form-row admin-form-row-2">
          <div className="admin-form-field">
            <label>Stato</label>
            <select disabled={submitting} {...register('status')}>
              <option value="draft">Bozza (non visibile)</option>
              <option value="published">Pubblicato</option>
            </select>
            <span className="admin-form-hint">
              Se pubblichi ora, "publishedAt" sarà settato automaticamente al primo passaggio a "published".
            </span>
          </div>

          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <AdminFormArrayField
                label="Tag"
                hint="Categorizza l'articolo"
                placeholder="es. javascript"
                value={field.value}
                onChange={field.onChange}
                disabled={submitting}
              />
            )}
          />
        </div>
      </section>

      {/* Cover */}
      <section className="admin-form-section">
        <h3 className="admin-form-section-title">Cover image</h3>
        <Controller
          control={control}
          name="coverImage"
          render={({ field }) => (
            <ImageUploader
              value={field.value}
              onChange={field.onChange}
              resourceType="blog"
              label="Immagine di copertina"
              aspectRatio="16/9"
              disabled={submitting}
            />
          )}
        />
      </section>

      {/* Editor markdown con preview */}
      <section className="admin-form-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 className="admin-form-section-title" style={{ margin: 0 }}>Contenuto (Markdown)</h3>
            <p className="admin-form-section-desc" style={{ margin: 0 }}>
              Supporta <code>#</code> heading, <code>**bold**</code>, <code>`code`</code>, link <code>[testo](url)</code>, immagini, blockquote, liste.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="admin-btn admin-btn-ghost"
            disabled={submitting}
          >
            <i className={showPreview ? 'fas fa-pen' : 'fas fa-eye'}></i>
            {showPreview ? 'Editor' : 'Anteprima'}
          </button>
        </div>

        {!showPreview ? (
          <div className="admin-form-field">
            <textarea
              rows="20"
              className="code-textarea"
              placeholder={`# Titolo h1\n\nUn paragrafo di testo. Puoi usare **bold** e *italic*.\n\n## Sezione\n\n- Lista 1\n- Lista 2\n\n\`\`\`js\n// Code block\nconst x = 42;\n\`\`\``}
              disabled={submitting}
              {...register('content', {
                required: 'Il contenuto è obbligatorio',
                minLength: { value: 50, message: 'Minimo 50 caratteri' },
              })}
            />
            {errors.content && <span className="admin-form-error"><i className="fas fa-circle-exclamation"></i> {errors.content.message}</span>}
            <span className="admin-form-hint">
              {content?.length || 0} caratteri · stima lettura: ~{Math.max(1, Math.round((content || '').split(/\s+/).filter(Boolean).length / 200))} min
            </span>
          </div>
        ) : (
          <div style={{
            padding: 'var(--space-6)',
            background: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            minHeight: 400,
            maxHeight: 600,
            overflowY: 'auto',
          }}>
            {!content ? (
              <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                Nessun contenuto. Torna all'editor per scrivere.
              </p>
            ) : (
              <div className="blogpost-body" style={{ fontSize: 'var(--text-base)' }}>
                <h1>{title || '(titolo)'}</h1>
                <ReactMarkdown>{content}</ReactMarkdown>
              </div>
            )}
          </div>
        )}
      </section>

      <div className="admin-form-actions">
        <button type="button" onClick={onCancel} className="admin-btn admin-btn-ghost" disabled={submitting}>
          Annulla
        </button>
        <button type="submit" className="admin-btn admin-btn-primary" disabled={submitting}>
          {submitting
            ? <><i className="fas fa-circle-notch fa-spin"></i> Salvataggio...</>
            : <><i className="fas fa-floppy-disk"></i> Salva articolo</>}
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

export default BlogAdminPage;
