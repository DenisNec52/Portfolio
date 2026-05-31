/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTEXT/AUTHCONTEXT.JSX — Stato autenticazione globale
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * React Context API per condividere lo stato di autenticazione admin in tutta l'app.
 * Espone:
 *   - user: oggetto utente loggato (o null)
 *   - isAuthenticated: boolean comodo
 *   - isLoading: durante check sessione iniziale
 *   - login(email, password) → effettua login
 *   - logout() → effettua logout
 *
 * COME FUNZIONA:
 * Al mount, AuthProvider chiama GET /api/auth/me. Se ritorna 200 → user loggato.
 * Se 401 → non loggato (è ok, non blocca l'app).
 *
 * USO:
 *   1. Wrappa l'app:  <AuthProvider><App /></AuthProvider>
 *   2. In qualsiasi componente: const { user, login } = useAuth();
 */

import { createContext, useState, useEffect, useCallback } from 'react';
import authApi from '../api/authApi';

// Creiamo il Context con un valore di default (utile per tipizzazione e test)
export const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

/**
 * Provider: avvolge l'app fornendo lo stato auth.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Verifica se c'è una sessione attiva al boot dell'app.
   * Se l'admin è già loggato (cookie ancora valido), recuperiamo i suoi dati.
   * Se non lo è, isLoading va a false e user resta null.
   */
  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.getMe();
      setUser(response.user);
    } catch (err) {
      // 401 atteso quando non si è loggati. Non è un errore "vero".
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Al mount: check sessione iniziale
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  /**
   * Login: chiama API, salva user nello state.
   * Se fallisce, lancia un errore che il chiamante (LoginPage) gestisce.
   */
  const login = useCallback(async (email, password) => {
    const response = await authApi.login({ email, password });
    setUser(response.user);
    return response.user;
  }, []);

  /**
   * Logout: chiama API (cancella cookie lato server) e svuota state.
   */
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignora errori di logout (peggio che vada, il cookie scade da solo)
    } finally {
      setUser(null);
    }
  }, []);

  // Valore esposto a tutti i componenti consumatori
  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
