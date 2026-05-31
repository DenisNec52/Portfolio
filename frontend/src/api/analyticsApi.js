/**
 * API/ANALYTICSAPI.JS — Tracking visite + dashboard stats
 */
import api from './axiosInstance';

export const analyticsApi = {
  /**
   * Traccia un evento (pageview, click, ecc.).
   *
   * NOTA: questa chiamata è "fire-and-forget":
   * - Errori non bloccano l'UX (gestiti silenziosamente nel hook useVisitTracker)
   * - Backend risponde 204 No Content (vuoto)
   *
   * @param {{type, path, referrer?, sessionId?, metadata?}} event
   */
  track: async (event) => {
    try {
      await api.post('/analytics/track', event);
    } catch {
      // Silenzioso: tracker NON deve mai disturbare l'utente
    }
  },

  /** Admin: summary completo per la dashboard. */
  getSummary: async () => {
    const { data } = await api.get('/analytics/summary');
    return data.data;
  },

  /** Admin: dati timeseries per grafico. */
  getTimeseries: async (days = 30) => {
    const { data } = await api.get('/analytics/timeseries', {
      params: { days },
    });
    return data.data;
  },
};

export default analyticsApi;
