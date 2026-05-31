/**
 * API/CERTIFICATIONSAPI.JS — CRUD certificazioni e titoli di studio
 */
import api from './axiosInstance';

export const certificationsApi = {
  /** Pubblico. Param ?type=education filtra solo titoli scolastici. */
  getAll: async (params = {}) => {
    const { data } = await api.get('/certifications', { params });
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/certifications/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/certifications', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/certifications/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/certifications/${id}`);
    return data;
  },
};

export default certificationsApi;
