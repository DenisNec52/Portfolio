/**
 * COMPONENTS/COMMON/PROTECTEDROUTE.JSX — Wrapper per rotte admin
 *
 * COSA FA:
 * Avvolge un componente "rotta" e:
 *   - Mostra Loader mentre verifichiamo la sessione
 *   - Se non autenticato → redirect a /admin/login
 *   - Se autenticato → renderizza il children
 *
 * USO in App.jsx:
 *   <Route path="/admin/dashboard" element={
 *     <ProtectedRoute>
 *       <DashboardPage />
 *     </ProtectedRoute>
 *   } />
 *
 * Il redirect a /admin/login conserva la rotta originale come state, così dopo
 * il login l'utente atterra dove voleva andare (UX migliore).
 */

import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Loader from './Loader';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Stato 1: stiamo ancora verificando la sessione (boot iniziale)
  if (isLoading) {
    return <Loader fullScreen message="Verifica sessione..." />;
  }

  // Stato 2: non loggato → redirect a login.
  // `state={{ from: location }}` permette al login di sapere dove tornare.
  // `replace` sostituisce l'entry nella history (così "indietro" non ritorna qui).
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Stato 3: loggato → render del children
  return children;
};

export default ProtectedRoute;
