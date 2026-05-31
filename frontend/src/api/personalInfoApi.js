/**
 * API/PERSONALINFOAPI.JS — Hero/About data
 */
import api from './axiosInstance';

export const personalInfoApi = {
  /** Pubblico: legge i dati hero/about (singleton). */
  get: async () => {
    const { data } = await api.get('/personal-info');
    return data.data;   // unwrap del { success, data }
  },

  /** Admin: aggiorna i dati. */
  update: async (payload) => {
    const { data } = await api.put('/personal-info', payload);
    return data.data;
  },
};

export default personalInfoApi;
