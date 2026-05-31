/**
 * COMPONENTS/ADMIN/ADMINFORMARRAYFIELD.JSX — Campo array di stringhe
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Pattern ricorrente: campo che gestisce un array di stringhe come pillole.
 * Estratto in componente per riusabilità (lo si vede in PersonalInfo, Project,
 * Experience, Certification, Blog).
 *
 * Si integra con react-hook-form via Controller pattern: prop `value` e `onChange`.
 *
 * USO:
 *   <Controller
 *     control={control}
 *     name="technologies"
 *     render={({ field }) => (
 *       <AdminFormArrayField
 *         label="Tecnologie"
 *         placeholder="es. React, Node.js"
 *         value={field.value}
 *         onChange={field.onChange}
 *         disabled={saving}
 *       />
 *     )}
 *   />
 */

import { useState } from 'react';

const AdminFormArrayField = ({
  value = [],
  onChange,
  label,
  hint,
  placeholder = '',
  disabled = false,
}) => {
  const [input, setInput] = useState('');

  const addItem = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    // Evita duplicati (case-insensitive)
    if (value.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setInput('');
      return;
    }
    onChange?.([...value, trimmed]);
    setInput('');
  };

  const removeItem = (idx) => {
    onChange?.(value.filter((_, i) => i !== idx));
  };

  return (
    <div className="admin-form-field">
      {label && <label>{label}</label>}
      {hint && <span className="admin-form-hint">{hint}</span>}

      <div className="admin-form-array">
        <div className="admin-form-array-list">
          {value.length === 0 && (
            <p className="admin-form-hint" style={{ margin: 0 }}>
              Nessun elemento. Aggiungili qui sotto.
            </p>
          )}
          {value.map((item, idx) => (
            <div key={`${item}-${idx}`} className="admin-form-array-item">
              {item}
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="admin-form-array-remove"
                aria-label={`Rimuovi ${item}`}
                disabled={disabled}
              >
                <i className="fas fa-xmark"></i>
              </button>
            </div>
          ))}
        </div>

        <div className="admin-form-array-input">
          <input
            type="text"
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addItem();
              }
            }}
            disabled={disabled}
          />
          <button
            type="button"
            onClick={addItem}
            className="admin-form-array-add"
            disabled={disabled || !input.trim()}
          >
            <i className="fas fa-plus"></i> Aggiungi
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminFormArrayField;
