/**
 * HOOKS/USEADMINCRUD.JS — Hook generico per la logica CRUD admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Astrae il pattern ripetitivo di tutte le pagine admin con CRUD:
 *   - State per items, loading, notification
 *   - State per editing (item attualmente in modifica) e creating (boolean)
 *   - Funzioni handleSave, handleDelete, handleCreate, handleEdit, handleClose
 *   - Auto-clear notification dopo 5 secondi
 *
 * USO:
 *   const {
 *     items, loading, notification,
 *     editing, isCreating,
 *     startCreate, startEdit, closeForm,
 *     save, remove,
 *   } = useAdminCrud(projectsApi, 'getAdminAll');
 *
 *   // poi in JSX:
 *   <DataTable items={items} loading={loading} onEdit={startEdit} onDelete={remove} />
 *   <Modal isOpen={editing !== null || isCreating} onClose={closeForm} ... >
 *     <ProjectForm initial={editing} onSubmit={save} />
 *   </Modal>
 *
 * @param {Object} api - oggetto con i metodi CRUD (es. projectsApi)
 * @param {string} listMethod - nome del metodo per fetchare la lista (es. 'getAdminAll')
 */

import { useState, useEffect, useCallback } from 'react';

export const useAdminCrud = (api, listMethod = 'getAll') => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [editing, setEditing] = useState(null); // item in modifica o null
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Carica la lista
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api[listMethod]();
      // Se la lista è { data, pagination } estraiamo solo data
      setItems(Array.isArray(data) ? data : (data?.data || []));
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore caricamento' });
    } finally {
      setLoading(false);
    }
  }, [api, listMethod]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Auto-clear notification dopo 5s
  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(t);
  }, [notification]);

  // Apri form per nuova creazione
  const startCreate = useCallback(() => {
    setIsCreating(true);
    setEditing(null);
  }, []);

  // Apri form per modifica
  const startEdit = useCallback((item) => {
    setEditing(item);
    setIsCreating(false);
  }, []);

  // Chiudi form (annulla)
  const closeForm = useCallback(() => {
    setEditing(null);
    setIsCreating(false);
  }, []);

  // Salva (create o update in base allo stato)
  const save = useCallback(async (formData) => {
    setSubmitting(true);
    try {
      if (editing) {
        await api.update(editing._id, formData);
        setNotification({ type: 'success', message: 'Modifiche salvate.' });
      } else {
        await api.create(formData);
        setNotification({ type: 'success', message: 'Elemento creato.' });
      }
      closeForm();
      await reload();
      return true;
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore salvataggio' });
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [api, editing, closeForm, reload]);

  // Elimina
  const remove = useCallback(async (item) => {
    try {
      await api.remove(item._id);
      setNotification({ type: 'success', message: 'Elemento eliminato.' });
      await reload();
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore eliminazione' });
    }
  }, [api, reload]);

  return {
    items,
    loading,
    notification,
    setNotification,    // esposto nel caso le pagine vogliano forzare un messaggio
    editing,
    isCreating,
    submitting,
    startCreate,
    startEdit,
    closeForm,
    save,
    remove,
    reload,
  };
};

export default useAdminCrud;
