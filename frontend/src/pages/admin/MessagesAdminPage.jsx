/**
 * PAGES/ADMIN/MESSAGESADMINPAGE.JSX — Gestione messaggi contact form
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Lista dei messaggi ricevuti dal contact form pubblico.
 *
 * AZIONI DISPONIBILI:
 * - Toggle "letto / non letto" (icona busta)
 * - Toggle "risposto / non risposto" (icona check)
 * - Apri client email per rispondere (link mailto)
 * - Elimina messaggio
 *
 * FILTRO RAPIDO:
 * Tab "Tutti / Non letti / Da rispondere".
 *
 * Le righe non lette sono evidenziate (bordo primary + dot rosso).
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import contactApi from '../../api/contactApi';
import { formatLongDate, truncate } from '../../utils/formatters';
import './MessagesAdminPage.css';

const MessagesAdminPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'pending'
  const [expandedId, setExpandedId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Carica
  const reload = async () => {
    setLoading(true);
    try {
      const { data } = await contactApi.getAll();
      setMessages(data || []);
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore caricamento' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 5000);
    return () => clearTimeout(t);
  }, [notification]);

  // Filtri
  const filtered = useMemo(() => {
    if (filter === 'unread') return messages.filter((m) => !m.read);
    if (filter === 'pending') return messages.filter((m) => m.read && !m.replied);
    return messages;
  }, [messages, filter]);

  const counts = useMemo(() => ({
    all: messages.length,
    unread: messages.filter((m) => !m.read).length,
    pending: messages.filter((m) => m.read && !m.replied).length,
  }), [messages]);

  // Toggle letto. Se sto espandendo un messaggio non letto, lo segno automaticamente come letto.
  const toggleRead = async (msg, newValue) => {
    try {
      await contactApi.toggleRead(msg._id, newValue);
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? { ...m, read: newValue } : m)));
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore' });
    }
  };

  const toggleReplied = async (msg) => {
    try {
      const next = !msg.replied;
      await contactApi.toggleReplied(msg._id, next);
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? { ...m, replied: next } : m)));
      setNotification({ type: 'success', message: next ? 'Marcato come "risposto".' : 'Marcato come "da rispondere".' });
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Errore' });
    }
  };

  const handleDelete = async (msg) => {
    if (confirmDelete?._id === msg._id) {
      try {
        await contactApi.remove(msg._id);
        setMessages((prev) => prev.filter((m) => m._id !== msg._id));
        setNotification({ type: 'success', message: 'Messaggio eliminato.' });
      } catch (err) {
        setNotification({ type: 'error', message: err.message || 'Errore eliminazione' });
      }
      setConfirmDelete(null);
    } else {
      setConfirmDelete(msg);
      setTimeout(() => {
        setConfirmDelete((current) => (current?._id === msg._id ? null : current));
      }, 4000);
    }
  };

  // Espandi/collassa messaggio. Apre = segna come letto.
  const toggleExpand = (msg) => {
    if (expandedId === msg._id) {
      setExpandedId(null);
    } else {
      setExpandedId(msg._id);
      if (!msg.read) toggleRead(msg, true);
    }
  };

  return (
    <AdminLayout title="Messaggi ricevuti">
      {/* Notifica */}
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

      {/* Tabs filtro */}
      <div className="messages-tabs">
        <button onClick={() => setFilter('all')} className={`messages-tab ${filter === 'all' ? 'active' : ''}`}>
          <i className="fas fa-inbox"></i> Tutti
          <span className="messages-tab-count">{counts.all}</span>
        </button>
        <button onClick={() => setFilter('unread')} className={`messages-tab ${filter === 'unread' ? 'active' : ''}`}>
          <i className="fas fa-envelope"></i> Non letti
          <span className="messages-tab-count messages-tab-count-warning">{counts.unread}</span>
        </button>
        <button onClick={() => setFilter('pending')} className={`messages-tab ${filter === 'pending' ? 'active' : ''}`}>
          <i className="fas fa-reply"></i> Da rispondere
          <span className="messages-tab-count">{counts.pending}</span>
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 100, marginBottom: 12 }}></div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="data-table-empty">
          <i className="fas fa-envelope-open"></i>
          <p>
            {filter === 'unread' ? 'Nessun messaggio non letto'
              : filter === 'pending' ? 'Nessun messaggio in attesa di risposta'
              : 'Nessun messaggio ricevuto'}
          </p>
        </div>
      )}

      {/* Lista messaggi */}
      {!loading && filtered.length > 0 && (
        <div className="messages-list">
          <AnimatePresence>
            {filtered.map((msg) => (
              <motion.div
                key={msg._id}
                className={`message-card ${!msg.read ? 'unread' : ''}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                layout
              >
                <button
                  type="button"
                  className="message-card-summary"
                  onClick={() => toggleExpand(msg)}
                  aria-expanded={expandedId === msg._id}
                >
                  <div className="message-avatar">
                    {msg.name?.[0]?.toUpperCase() || '?'}
                    {!msg.read && <span className="message-avatar-dot"></span>}
                  </div>

                  <div className="message-info">
                    <div className="message-header">
                      <strong className="message-name">{msg.name}</strong>
                      <a
                        href={`mailto:${msg.email}`}
                        className="message-email"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {msg.email}
                      </a>
                    </div>
                    <div className="message-subject">
                      {msg.subject || <em style={{ color: 'var(--color-text-muted)' }}>(nessun oggetto)</em>}
                    </div>
                    <div className="message-preview">{truncate(msg.message, 120)}</div>
                  </div>

                  <div className="message-meta">
                    <span className="message-date">{formatLongDate(msg.createdAt)}</span>
                    <div className="message-badges">
                      {msg.replied && (
                        <span className="message-badge message-badge-replied">
                          <i className="fas fa-check-double"></i> Risposto
                        </span>
                      )}
                      {!msg.read && (
                        <span className="message-badge message-badge-unread">
                          <i className="fas fa-circle"></i> Nuovo
                        </span>
                      )}
                    </div>
                    <i className={`fas fa-chevron-${expandedId === msg._id ? 'up' : 'down'} message-toggle`}></i>
                  </div>
                </button>

                {/* Pannello espanso */}
                <AnimatePresence initial={false}>
                  {expandedId === msg._id && (
                    <motion.div
                      className="message-expanded"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="message-expanded-inner">
                        <div className="message-full-text">{msg.message}</div>

                        {/* Metadata tecnica */}
                        {(msg.userAgent || msg.ipHash) && (
                          <details className="message-tech">
                            <summary>Dettagli tecnici</summary>
                            {msg.userAgent && <p><strong>User Agent:</strong> {msg.userAgent}</p>}
                            {msg.ipHash && <p><strong>IP hash:</strong> <code>{msg.ipHash.slice(0, 16)}...</code></p>}
                          </details>
                        )}

                        {/* Azioni */}
                        <div className="message-actions">
                          <a
                            href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'tuo messaggio')}`}
                            className="admin-btn admin-btn-primary"
                          >
                            <i className="fas fa-reply"></i> Rispondi via email
                          </a>
                          <button
                            type="button"
                            onClick={() => toggleReplied(msg)}
                            className={`admin-btn ${msg.replied ? 'admin-btn-secondary' : 'admin-btn-secondary'}`}
                          >
                            <i className={msg.replied ? 'fas fa-rotate-left' : 'fas fa-check-double'}></i>
                            {msg.replied ? 'Marca come da rispondere' : 'Marca come risposto'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRead(msg, !msg.read)}
                            className="admin-btn admin-btn-ghost"
                          >
                            <i className={msg.read ? 'fas fa-envelope' : 'fas fa-envelope-open'}></i>
                            {msg.read ? 'Marca come non letto' : 'Marca come letto'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(msg)}
                            className={`admin-btn admin-btn-danger ${confirmDelete?._id === msg._id ? 'confirming' : ''}`}
                          >
                            <i className={confirmDelete?._id === msg._id ? 'fas fa-check' : 'fas fa-trash'}></i>
                            {confirmDelete?._id === msg._id ? 'Conferma eliminazione' : 'Elimina'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </AdminLayout>
  );
};

export default MessagesAdminPage;
