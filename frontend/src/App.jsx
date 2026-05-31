/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * APP.JSX — Routing principale
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * Definisce TUTTE le rotte dell'app, sia pubbliche sia admin.
 * Le pagine sono caricate in lazy loading per ottimizzare il bundle iniziale.
 *
 * STRUTTURA ROTTE:
 *   /                    → HomePage (single-page con tutte le sezioni)
 *   /projects/:slug      → ProjectDetailPage
 *   /blog                → BlogPage (lista)
 *   /blog/:slug          → BlogPostPage (singolo articolo)
 *   /admin/login         → LoginPage (pubblica, redirect se già loggato)
 *   /admin/*             → DashboardPage e sotto-rotte (PROTECTED)
 *   *                    → NotFoundPage (404)
 *
 * LAYOUT:
 * - Le pagine pubbliche hanno Navbar + Footer
 * - Le pagine admin (/admin/*) hanno il proprio layout (AdminLayout) senza
 *   Navbar pubblica
 *
 * LAZY LOADING:
 * React.lazy() dynamica importa le pagine. Viene caricato solo il bundle
 * della pagina visitata. Il code splitting è automatico via Vite.
 */

import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Componenti sempre caricati (sono leggeri)
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Loader from './components/common/Loader';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';

// Hook tracker (auto-traccia pageviews)
import useVisitTracker from './hooks/useVisitTracker';

// ─── PAGINE LAZY-LOADED ─────────────────────────────────────────────────────
// React.lazy carica il modulo solo quando serve, riducendo il bundle iniziale.
// Suspense fornisce un fallback mentre carica.
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage'));
const BlogPage = lazy(() => import('./pages/public/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/public/BlogPostPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const LoginPage = lazy(() => import('./pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const ProjectsAdminPage = lazy(() => import('./pages/admin/ProjectsAdminPage'));
const SkillsAdminPage = lazy(() => import('./pages/admin/SkillsAdminPage'));
const ExperiencesAdminPage = lazy(() => import('./pages/admin/ExperiencesAdminPage'));
const CertificationsAdminPage = lazy(() => import('./pages/admin/CertificationsAdminPage'));
const BlogAdminPage = lazy(() => import('./pages/admin/BlogAdminPage'));
const PersonalInfoAdminPage = lazy(() => import('./pages/admin/PersonalInfoAdminPage'));
const MessagesAdminPage = lazy(() => import('./pages/admin/MessagesAdminPage'));
const AnalyticsAdminPage = lazy(() => import('./pages/admin/AnalyticsAdminPage'));

/**
 * Layout pubblico: Navbar + contenuto + Footer
 */
const PublicLayout = ({ children }) => (
  <>
    <Navbar />
    <main className="public-main">{children}</main>
    <Footer />
  </>
);

const App = () => {
  const location = useLocation();

  // Tracking visite (UN sola call, hook globale)
  useVisitTracker();

  // Determiniamo se siamo in area admin per scegliere il layout
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {/* Scroll all'inizio a ogni cambio rotta */}
      <ScrollToTop />

      {/* Suspense fallback durante caricamento lazy chunks */}
      <Suspense fallback={<Loader fullScreen message="Caricamento pagina..." />}>
        {/*
          AnimatePresence permette page transitions tra rotte.
          mode="wait" → la pagina nuova entra solo dopo che la vecchia esce.
          key={location.pathname} → fa sì che ogni cambio rotta sia un "remount".
        */}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>

            {/* ─── ROTTE PUBBLICHE ─────────────────────────────────────── */}
            <Route
              path="/"
              element={<PublicLayout><HomePage /></PublicLayout>}
            />
            <Route
              path="/projects/:slug"
              element={<PublicLayout><ProjectDetailPage /></PublicLayout>}
            />
            <Route
              path="/blog"
              element={<PublicLayout><BlogPage /></PublicLayout>}
            />
            <Route
              path="/blog/:slug"
              element={<PublicLayout><BlogPostPage /></PublicLayout>}
            />

            {/* ─── ROTTE ADMIN ──────────────────────────────────────────── */}
            {/* Login: pubblico (chi non è loggato deve poterci accedere) */}
            <Route path="/admin/login" element={<LoginPage />} />

            {/* Tutte le altre admin sono protette */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/personal-info"
              element={
                <ProtectedRoute>
                  <PersonalInfoAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/projects"
              element={
                <ProtectedRoute>
                  <ProjectsAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/skills"
              element={
                <ProtectedRoute>
                  <SkillsAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/experiences"
              element={
                <ProtectedRoute>
                  <ExperiencesAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/certifications"
              element={
                <ProtectedRoute>
                  <CertificationsAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blog"
              element={
                <ProtectedRoute>
                  <BlogAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/messages"
              element={
                <ProtectedRoute>
                  <MessagesAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute>
                  <AnalyticsAdminPage />
                </ProtectedRoute>
              }
            />

            {/* ─── 404 CATCH-ALL ───────────────────────────────────────── */}
            <Route
              path="*"
              element={
                isAdminRoute
                  ? <NotFoundPage />
                  : <PublicLayout><NotFoundPage /></PublicLayout>
              }
            />
          </Routes>
        </AnimatePresence>
      </Suspense>
    </>
  );
};

export default App;
