/**
 * COMPONENTS/ADMIN/DATATABLE.JSX — Tabella riutilizzabile per liste admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Componente generico che renderizza una lista di dati come tabella, con:
 * - Colonne configurabili (key, label, render custom)
 * - Azioni per riga (modifica, elimina, ecc.) tramite slot
 * - Loading skeleton
 * - Empty state
 * - Search/filter integrati (opzionali)
 * - Responsive: su mobile diventa lista di card
 *
 * USO:
 *   <DataTable
 *     items={projects}
 *     loading={loading}
 *     columns={[
 *       { key: 'title', label: 'Titolo', primary: true },
 *       { key: 'category', label: 'Categoria', render: (item) => <Badge>{item.category}</Badge> },
 *       { key: 'status', label: 'Stato' },
 *     ]}
 *     onEdit={(item) => navigate(`/admin/projects/${item._id}`)}
 *     onDelete={(item) => handleDelete(item)}
 *     searchable
 *     searchKeys={['title', 'shortDescription']}
 *     emptyMessage="Nessun progetto. Creane uno per iniziare."
 *   />
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './DataTable.css';

const DataTable = ({
  items = [],
  loading = false,
  columns = [],
  onEdit,
  onDelete,
  customActions = null,        // funzione (item) => ReactNode
  searchable = false,
  searchKeys = [],
  emptyMessage = 'Nessun elemento.',
  emptyIcon = 'fas fa-inbox',
  rowKey = '_id',              // proprietà da usare come React key
}) => {
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Filtraggio in base alla ricerca (case-insensitive)
  const filteredItems = useMemo(() => {
    if (!search.trim() || !searchKeys.length) return items;
    const lower = search.toLowerCase().trim();
    return items.filter((item) =>
      searchKeys.some((key) => {
        const value = key.split('.').reduce((acc, k) => acc?.[k], item);
        return String(value || '').toLowerCase().includes(lower);
      })
    );
  }, [items, search, searchKeys]);

  // Conferma eliminazione: 2-step (clicchi una volta, mostra "Sicuro?", confermi)
  const handleDeleteClick = (item) => {
    if (confirmDelete?.[rowKey] === item[rowKey]) {
      // Stessa riga, conferma → procedi
      onDelete?.(item);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(item);
      // Auto-cancella conferma dopo 4 secondi se non viene cliccata
      setTimeout(() => {
        setConfirmDelete((current) => (current?.[rowKey] === item[rowKey] ? null : current));
      }, 4000);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="data-table">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 64, marginBottom: 8 }}></div>
        ))}
      </div>
    );
  }

  return (
    <div className="data-table-wrapper">
      {/* Search */}
      {searchable && items.length > 0 && (
        <div className="data-table-search">
          <i className="fas fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Cerca..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="data-table-search-clear" aria-label="Pulisci">
              <i className="fas fa-xmark"></i>
            </button>
          )}
        </div>
      )}

      {/* Empty state */}
      {filteredItems.length === 0 && (
        <div className="data-table-empty">
          <i className={emptyIcon}></i>
          <p>{search ? `Nessun risultato per "${search}"` : emptyMessage}</p>
          {search && (
            <button onClick={() => setSearch('')} className="data-table-clear-search">
              Pulisci ricerca
            </button>
          )}
        </div>
      )}

      {/* Table */}
      {filteredItems.length > 0 && (
        <div className="data-table">
          <AnimatePresence>
            {filteredItems.map((item, idx) => (
              <motion.div
                key={item[rowKey]}
                className="data-table-row"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, delay: idx * 0.02 }}
                layout
              >
                {/* Celle */}
                <div className="data-table-cells">
                  {columns.map((col) => (
                    <div
                      key={col.key}
                      className={`data-table-cell ${col.primary ? 'primary' : ''}`}
                    >
                      <span className="data-table-label">{col.label}</span>
                      <span className="data-table-value">
                        {col.render ? col.render(item) : (item[col.key] ?? '—')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Azioni */}
                <div className="data-table-actions">
                  {customActions?.(item)}
                  {onEdit && (
                    <button
                      onClick={() => onEdit(item)}
                      className="data-table-btn data-table-btn-edit"
                      title="Modifica"
                      aria-label="Modifica"
                    >
                      <i className="fas fa-pen"></i>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => handleDeleteClick(item)}
                      className={`data-table-btn data-table-btn-delete ${
                        confirmDelete?.[rowKey] === item[rowKey] ? 'confirming' : ''
                      }`}
                      title={confirmDelete?.[rowKey] === item[rowKey] ? 'Clicca per confermare' : 'Elimina'}
                      aria-label="Elimina"
                    >
                      <i className={confirmDelete?.[rowKey] === item[rowKey] ? 'fas fa-check' : 'fas fa-trash'}></i>
                      {confirmDelete?.[rowKey] === item[rowKey] && (
                        <span className="data-table-btn-text">Conferma</span>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

/**
 * Componente Badge da usare nelle render custom delle colonne.
 * Esportato qui per comodità.
 */
export const Badge = ({ variant = 'default', children }) => (
  <span className={`data-table-badge data-table-badge-${variant}`}>{children}</span>
);

export default DataTable;
