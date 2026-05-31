/**
 * COMPONENTS/ADMIN/ADMINLAYOUT.JSX — Layout per tutte le pagine admin
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * STRUTTURA:
 * - Sidebar fissa a sinistra (desktop) / drawer (mobile)
 * - Topbar con: hamburger (mobile), nome utente, badge messaggi non letti, logout
 * - Main content area che renderizza il children
 *
 * Le pagine admin lo usano così:
 *   const ProjectsAdminPage = () => (
 *     <AdminLayout title="Progetti">
 *       ...contenuto...
 *     </AdminLayout>
 *   );
 *
 * BADGE MESSAGGI NON LETTI:
 * Carichiamo il count dei messaggi non letti al mount + ogni 30 secondi.
 * Mostrato nella sidebar accanto a "Messaggi" per tenere d'occhio nuove submission.
 */

import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuth from '../../hooks/useAuth';
import contactApi from '../../api/contactApi';
import './AdminLayout.css';

// Voci della sidebar — fonte di verità per la navigazione admin
const ADMIN_NAV = [
  { to: '/admin/dashboard', icon: 'fas fa-gauge', label: 'Dashboard' },
  { to: '/admin/personal-info', icon: 'fas fa-user', label: 'Dati personali' },
  { to: '/admin/projects', icon: 'fas fa-folder-open', label: 'Progetti' },
  { to: '/admin/skills', icon: 'fas fa-code', label: 'Competenze' },
  { to: '/admin/experiences', icon: 'fas fa-briefcase', label: 'Esperienze' },
  { to: '/admin/certifications', icon: 'fas fa-certificate', label: 'Certificazioni' },
  { to: '/admin/blog', icon: 'fas fa-feather', label: 'Blog' },
  { to: '/admin/messages', icon: 'fas fa-envelope', label: 'Messaggi', showBadge: true },
  { to: '/admin/analytics', icon: 'fas fa-chart-line', label: 'Analytics' },
];

const AdminLayout = ({ children, title, actions = null }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile drawer
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Carica count messaggi non letti
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { unreadCount } = await contactApi.getAll({ read: false });
        setUnreadMessages(unreadCount || 0);
      } catch {
        // ignora errori (es. logout in corso)
      }
    };
    fetchUnread();
    // Polling ogni 30 secondi
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [location.pathname]);

  // Chiudi drawer mobile a ogni cambio rotta
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Lock body scroll quando drawer aperto
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-layout">
      {/* ═══ SIDEBAR ═══ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="admin-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo / Brand */}
        <Link to="/admin/dashboard" className="admin-sidebar-brand">
          <span className="admin-sidebar-logo">DN</span>
          <div>
            <div className="admin-sidebar-brand-name">Admin</div>
            <div className="admin-sidebar-brand-subtitle">Portfolio Manager</div>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="admin-sidebar-nav">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              end={item.to === '/admin/dashboard'}
            >
              <i className={item.icon}></i>
              <span>{item.label}</span>
              {item.showBadge && unreadMessages > 0 && (
                <span className="admin-nav-badge">{unreadMessages}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Quick links inferiori */}
        <div className="admin-sidebar-bottom">
          <Link to="/" className="admin-sidebar-link" target="_blank" rel="noopener noreferrer">
            <i className="fas fa-arrow-up-right-from-square"></i>
            <span>Vai al sito</span>
          </Link>
        </div>
      </aside>

      {/* ═══ MAIN AREA ═══ */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          {/* Hamburger mobile */}
          <button
            className="admin-topbar-burger"
            onClick={() => setSidebarOpen(true)}
            aria-label="Apri menu"
          >
            <i className="fas fa-bars"></i>
          </button>

          {/* Titolo pagina */}
          <h1 className="admin-page-title">{title}</h1>

          {/* Actions slot (CTA tipo "Nuovo progetto") */}
          {actions && <div className="admin-topbar-actions">{actions}</div>}

          {/* User menu */}
          <div className="admin-topbar-user">
            <div className="admin-user-info hide-mobile">
              <span className="admin-user-name">{user?.name || 'Admin'}</span>
              <span className="admin-user-email">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="admin-logout-btn"
              title="Esci"
              aria-label="Esci"
            >
              <i className="fas fa-right-from-bracket"></i>
              <span className="hide-mobile">Esci</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
