/**
 * API/AUTHAPI.JS — Chiamate auth (login, logout, me, password)
 *
 * Ogni funzione è un thin wrapper attorno ad axios.
 * Ritornano direttamente .data per semplificare il caller.
 */
import api from './axiosInstance';

export const authApi = {
  /**
   * Login admin. Setta il cookie httpOnly automaticamente.
   * @param {{email: string, password: string}} credentials
   * @returns {Promise<{success, user}>}
   */
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  /**
   * Logout. Cancella il cookie.
   */
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },

  /**
   * Verifica sessione attiva. Ritorna i dati utente se loggato, lancia 401 altrimenti.
   * @returns {Promise<{success, user}>}
   */
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },

  /**
   * Cambia password admin.
   * @param {{currentPassword, newPassword}} payload
   */
  changePassword: async (payload) => {
    const { data } = await api.put('/auth/password', payload);
    return data;
  },
};

export default authApi;
