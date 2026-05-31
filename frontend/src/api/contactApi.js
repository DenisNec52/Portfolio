/**
 * API/CONTACTAPI.JS — Contact form pubblico + gestione messaggi admin
 */
import api from './axiosInstance';

export const contactApi = {
  /** Pubblico: invia messaggio dal contact form. */
  submit: async (payload) => {
    const { data } = await api.post('/contact', payload);
    return data;
  },

  /**
   * Admin: lista messaggi.
   * Ritorna { data, unreadCount }
   */
  getAll: async (params = {}) => {
    const { data } = await api.get('/contact', { params });
    return {
      data: data.data,
      unreadCount: data.unreadCount,
    };
  },

  /** Admin: toggle letto/non letto. */
  toggleRead: async (id, read) => {
    const { data } = await api.patch(`/contact/${id}/read`, { read });
    return data.data;
  },

  /** Admin: toggle risposto/non risposto. */
  toggleReplied: async (id, replied) => {
    const { data } = await api.patch(`/contact/${id}/replied`, { replied });
    return data.data;
  },

  /** Admin: elimina messaggio. */
  remove: async (id) => {
    const { data } = await api.delete(`/contact/${id}`);
    return data;
  },
};

export default contactApi;
