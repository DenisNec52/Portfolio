/**
 * API/EXPERIENCEAPI.JS — CRUD esperienze lavorative
 */
import api from './axiosInstance';

export const experienceApi = {
  getAll: async () => {
    const { data } = await api.get('/experiences');
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/experiences/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/experiences', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/experiences/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/experiences/${id}`);
    return data;
  },
};

export default experienceApi;
