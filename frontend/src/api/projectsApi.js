/**
 * API/PROJECTSAPI.JS — CRUD progetti portfolio
 */
import api from './axiosInstance';

export const projectsApi = {
  /** Pubblico: lista progetti pubblicati. */
  getPublic: async (params = {}) => {
    const { data } = await api.get('/projects', { params });
    return data.data;
  },

  /** Pubblico: dettaglio per slug. */
  getBySlug: async (slug) => {
    const { data } = await api.get(`/projects/${slug}`);
    return data.data;
  },

  /** Admin: lista TUTTI inclusi draft. */
  getAdminAll: async () => {
    const { data } = await api.get('/projects/admin/all');
    return data.data;
  },

  /** Admin: dettaglio per ID. */
  getById: async (id) => {
    const { data } = await api.get(`/projects/admin/${id}`);
    return data.data;
  },

  /** Admin: crea progetto. */
  create: async (payload) => {
    const { data } = await api.post('/projects', payload);
    return data.data;
  },

  /** Admin: aggiorna progetto. */
  update: async (id, payload) => {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data.data;
  },

  /** Admin: elimina progetto. */
  remove: async (id) => {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },
};

export default projectsApi;
