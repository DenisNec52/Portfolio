/**
 * PAGES/ADMIN/DASHBOARDPAGE.JSX — Dashboard admin (homepage del pannello)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA MOSTRA:
 * - Saluto personalizzato + ora
 * - 4 stat cards principali (visite oggi, visite 7 giorni, messaggi non letti, progetti totali)
 * - Quick actions: bottoni grossi per le azioni più frequenti
 * - Recent messages: ultimi 3 messaggi non letti con preview
 * - Recent projects: ultimi 3 progetti modificati
 *
 * Tutte le sezioni hanno fallback graceful se le API falliscono.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuth from '../../hooks/useAuth';
import AdminLayout from '../../components/admin/AdminLayout';
import analyticsApi from '../../api/analyticsApi';
import contactApi from '../../api/contactApi';
import projectsApi from '../../api/projectsApi';
import { formatLongDate, truncate } from '../../utils/formatters';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carichiamo tutti i dati in parallelo
    Promise.allSettled([
      analyticsApi.getSummary(),
      contactApi.getAll({ read: false }),
      projectsApi.getAdminAll(),
    ]).then(([summaryRes, messagesRes, projectsRes]) => {
      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value);
      if (messagesRes.status === 'fulfilled') {
        setMessages(messagesRes.value.data?.slice(0, 3) || []);
        setUnreadCount(messagesRes.value.unreadCount || 0);
      }
      if (projectsRes.status === 'fulfilled') {
        setProjects(projectsRes.value?.slice(0, 3) || []);
      }
      setLoading(false);
    });
  }, []);

  // Saluto in base all'ora del giorno
  const hour = new Date().getHours();
  const greeting =
    hour < 6 ? 'Buona notte' :
    hour < 12 ? 'Buongiorno' :
    hour < 18 ? 'Buon pomeriggio' :
    'Buonasera';

  return (
    <AdminLayout title="Dashboard">
      {/* Saluto */}
      <motion.div
        className="dashboard-welcome"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h2 className="dashboard-welcome-title">
            {greeting}, <span className="dashboard-welcome-name">{user?.name?.split(' ')[0] || 'Admin'}</span> 👋
          </h2>
          <p className="dashboard-welcome-subtitle">
            Ecco una panoramica di cosa succede nel tuo portfolio.
          </p>
        </div>
        <Link to="/" className="admin-btn admin-btn-secondary" target="_blank" rel="noopener noreferrer">
          <i className="fas fa-arrow-up-right-from-square"></i> Visualizza sito
        </Link>
      </motion.div>

      {/* Stat cards */}
      <div className="dashboard-stats">
        <StatCard
          icon="fas fa-eye"
          label="Visite oggi"
          value={summary?.totals?.today ?? '—'}
          color="primary"
          loading={loading}
          delay={0}
        />
        <StatCard
          icon="fas fa-chart-line"
          label="Visite 7 giorni"
          value={summary?.totals?.last7Days ?? '—'}
          color="accent"
          loading={loading}
          delay={0.05}
        />
        <StatCard
          icon="fas fa-envelope"
          label="Messaggi non letti"
          value={unreadCount}
          color="warm"
          loading={loading}
          delay={0.1}
          badge={unreadCount > 0}
        />
        <StatCard
          icon="fas fa-folder-open"
          label="Progetti totali"
          value={projects?.length ? projects.length : '—'}
          color="success"
          loading={loading}
          delay={0.15}
        />
      </div>

      {/* Quick actions */}
      <section className="dashboard-section">
        <h3 className="dashboard-section-title">Azioni rapide</h3>
        <div className="dashboard-quick-actions">
          <QuickAction to="/admin/projects" icon="fas fa-plus" label="Nuovo progetto" desc="Aggiungi un caso studio" />
          <QuickAction to="/admin/blog" icon="fas fa-pen-to-square" label="Scrivi articolo" desc="Pubblica sul blog" />
          <QuickAction to="/admin/personal-info" icon="fas fa-user-pen" label="Modifica profilo" desc="Aggiorna i tuoi dati" />
          <QuickAction to="/admin/analytics" icon="fas fa-chart-line" label="Vedi statistiche" desc="Analizza il traffico" />
        </div>
      </section>

      <div className="dashboard-grid">
        {/* Messaggi recenti */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h3 className="dashboard-section-title">Messaggi recenti</h3>
            <Link to="/admin/messages" className="dashboard-section-link">
              Tutti <i className="fas fa-arrow-right"></i>
            </Link>
          </div>

          {loading && (
            <div className="dashboard-list">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 80 }}></div>
              ))}
            </div>
          )}

          {!loading && messages.length === 0 && (
            <div className="dashboard-empty">
              <i className="fas fa-envelope-open"></i>
              <p>Nessun messaggio non letto</p>
              <small>Quando qualcuno ti scrive dal contact form, lo vedrai qui.</small>
            </div>
          )}

          {!loading && messages.length > 0 && (
            <div className="dashboard-list">
              {messages.map((msg) => (
                <Link to="/admin/messages" key={msg._id} className="dashboard-message">
                  <div className="dashboard-message-avatar">
                    {msg.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="dashboard-message-body">
                    <div className="dashboard-message-header">
                      <strong>{msg.name}</strong>
                      <span className="dashboard-message-date">
                        {formatLongDate(msg.createdAt)}
                      </span>
                    </div>
                    <div className="dashboard-message-subject">{msg.subject || '(nessun oggetto)'}</div>
                    <div className="dashboard-message-preview">{truncate(msg.message, 100)}</div>
                  </div>
                  <span className="dashboard-message-dot"></span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Progetti recenti */}
        <section className="dashboard-section">
          <div className="dashboard-section-header">
            <h3 className="dashboard-section-title">Progetti recenti</h3>
            <Link to="/admin/projects" className="dashboard-section-link">
              Tutti <i className="fas fa-arrow-right"></i>
            </Link>
          </div>

          {loading && (
            <div className="dashboard-list">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 80 }}></div>
              ))}
            </div>
          )}

          {!loading && projects.length === 0 && (
            <div className="dashboard-empty">
              <i className="fas fa-folder-plus"></i>
              <p>Nessun progetto ancora</p>
              <Link to="/admin/projects" className="admin-btn admin-btn-primary" style={{ marginTop: 12 }}>
                <i className="fas fa-plus"></i> Crea il primo
              </Link>
            </div>
          )}

          {!loading && projects.length > 0 && (
            <div className="dashboard-list">
              {projects.map((p) => (
                <Link to="/admin/projects" key={p._id} className="dashboard-project">
                  {p.coverImage?.url ? (
                    <img src={p.coverImage.url} alt={p.title} className="dashboard-project-cover" />
                  ) : (
                    <div className="dashboard-project-cover dashboard-project-cover-placeholder">
                      <i className="fas fa-image"></i>
                    </div>
                  )}
                  <div className="dashboard-project-body">
                    <div className="dashboard-project-title">{p.title}</div>
                    <div className="dashboard-project-meta">
                      <span className={`dashboard-status dashboard-status-${p.status}`}>
                        <i className={p.status === 'published' ? 'fas fa-circle-check' : 'fas fa-circle-half-stroke'}></i>
                        {p.status === 'published' ? 'Pubblicato' : 'Bozza'}
                      </span>
                      {p.featured && (
                        <span className="dashboard-status dashboard-status-featured">
                          <i className="fas fa-star"></i> In evidenza
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Componenti locali alla dashboard
// ─────────────────────────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, color = 'primary', loading, delay = 0, badge = false }) => (
  <motion.div
    className={`dashboard-stat dashboard-stat-${color}`}
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    whileHover={{ y: -3 }}
  >
    <div className="dashboard-stat-icon">
      <i className={icon}></i>
      {badge && <span className="dashboard-stat-badge"></span>}
    </div>
    <div className="dashboard-stat-body">
      <div className="dashboard-stat-label">{label}</div>
      {loading ? (
        <div className="skeleton" style={{ width: 60, height: 28, marginTop: 4 }}></div>
      ) : (
        <div className="dashboard-stat-value">{value}</div>
      )}
    </div>
  </motion.div>
);

const QuickAction = ({ to, icon, label, desc }) => (
  <Link to={to} className="dashboard-quick-action">
    <div className="dashboard-quick-action-icon">
      <i className={icon}></i>
    </div>
    <div>
      <div className="dashboard-quick-action-label">{label}</div>
      <div className="dashboard-quick-action-desc">{desc}</div>
    </div>
    <i className="fas fa-arrow-right dashboard-quick-action-arrow"></i>
  </Link>
);

export default DashboardPage;
