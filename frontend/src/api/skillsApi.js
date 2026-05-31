/**
 * API/SKILLSAPI.JS — CRUD skills
 */
import api from './axiosInstance';

export const skillsApi = {
  /** Pubblico: tutte le skill (filtri opzionali via params). */
  getAll: async (params = {}) => {
    const { data } = await api.get('/skills', { params });
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/skills/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/skills', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/skills/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/skills/${id}`);
    return data;
  },
};

export default skillsApi;
