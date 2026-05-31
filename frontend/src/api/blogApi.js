/**
 * API/BLOGAPI.JS — CRUD blog posts
 */
import api from './axiosInstance';

export const blogApi = {
  /**
   * Pubblico: lista paginata.
   * Ritorna { data, pagination: { count, total, page, pages } }
   */
  getPublic: async (params = {}) => {
    const { data } = await api.get('/blog', { params });
    return {
      data: data.data,
      pagination: {
        count: data.count,
        total: data.total,
        page: data.page,
        pages: data.pages,
      },
    };
  },

  /** Pubblico: dettaglio per slug + incrementa views. */
  getBySlug: async (slug) => {
    const { data } = await api.get(`/blog/${slug}`);
    return data.data;
  },

  getAdminAll: async () => {
    const { data } = await api.get('/blog/admin/all');
    return data.data;
  },

  getById: async (id) => {
    const { data } = await api.get(`/blog/admin/${id}`);
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post('/blog', payload);
    return data.data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/blog/${id}`, payload);
    return data.data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/blog/${id}`);
    return data;
  },
};

export default blogApi;
