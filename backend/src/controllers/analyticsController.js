/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CONTROLLERS/ANALYTICSCONTROLLER.JS — Tracking visite + dashboard analytics
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA FA:
 * - trackEvent → POST pubblico, riceve evento (pageview/click/...) e salva in DB
 * - getSummary → GET admin, statistiche aggregate (totali, ultimi 7/30 gg, top pagine,
 *   breakdown device, ecc.)
 * - getTimeseries → GET admin, dati per grafico visite per giorno
 *
 * AGGREGATION FRAMEWORK MONGODB:
 * Per il summary usiamo .aggregate() che è il "SQL GROUP BY" di MongoDB.
 * È molto più veloce che caricare tutti i documenti e contare in JS.
 * Ogni stage della pipeline trasforma i dati: $match (where), $group (group by),
 * $sort (order), $project (select), $limit (limit).
 */

const Visit = require('../models/Visit');
const asyncHandler = require('../utils/asyncHandler');
const { buildVisitData } = require('../middleware/tracker');

// ────────────────────────────────────────────────────────────────────────────
// PUBBLICO — endpoint chiamato dal frontend
// ────────────────────────────────────────────────────────────────────────────

/**
 * @desc    Registra un evento di analytics
 * @route   POST /api/analytics/track
 * @access  Public
 * @body    { type, path, referrer?, sessionId?, metadata? }
 *
 * Il frontend chiama questo endpoint:
 *  - Automaticamente a ogni page navigation (type='pageview')
 *  - Su click tracciati (type='click', metadata.target='cv-download')
 *  - Su submit form (type='form_submit')
 *
 * BEST-EFFORT: anche se questo endpoint fallisce, il frontend NON deve
 * bloccare l'esperienza utente. Il tracker frontend usa fetch() in fire-and-forget.
 */
const trackEvent = asyncHandler(async (req, res) => {
  const visitData = buildVisitData(req, {
    type: req.body.type || 'pageview',
    path: req.body.path,
    referrer: req.body.referrer,
    sessionId: req.body.sessionId,
    metadata: req.body.metadata,
  });

  await Visit.create(visitData);

  // Risposta minima: il frontend non usa il dato, basta l'OK
  res.status(204).end();   // 204 No Content
});

// ────────────────────────────────────────────────────────────────────────────
// ADMIN — dashboard statistics
// ────────────────────────────────────────────────────────────────────────────

/**
 * @desc    Sommario analytics per la dashboard admin
 * @route   GET /api/analytics/summary
 * @access  Admin
 *
 * Ritorna molti dati in un colpo solo per popolare la dashboard:
 *   - Totali (all-time, oggi, ultimi 7gg, ultimi 30gg)
 *   - Top 5 pagine più viste
 *   - Top 5 referrer
 *   - Breakdown device
 *   - Conteggio visitatori unici (IP hashati distinti)
 */
const getSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Eseguo molteplici query in parallelo via Promise.all (~3x più veloce di
  // farle in serie). Ogni await sarebbe una round-trip a Mongo.
  const [
    totalAllTime,
    totalToday,
    totalLast7Days,
    totalLast30Days,
    pageviewsAllTime,
    uniqueVisitorsLast30Days,
    topPages,
    topReferrers,
    deviceBreakdown,
    browserBreakdown,
  ] = await Promise.all([
    // Totale documenti Visit
    Visit.countDocuments(),

    // Eventi oggi
    Visit.countDocuments({ createdAt: { $gte: startOfToday } }),

    // Eventi ultimi 7 giorni
    Visit.countDocuments({ createdAt: { $gte: last7Days } }),

    // Eventi ultimi 30 giorni
    Visit.countDocuments({ createdAt: { $gte: last30Days } }),

    // Solo pageviews (eventi escluso click/download/form)
    Visit.countDocuments({ type: 'pageview' }),

    // Visitatori unici ultimi 30 giorni (IP hashati distinti)
    Visit.distinct('ip', {
      createdAt: { $gte: last30Days },
      ip: { $ne: '' },
    }).then((arr) => arr.length),

    // Top 5 pagine più viste (aggregation)
    Visit.aggregate([
      { $match: { type: 'pageview' } },              // solo pageviews
      { $group: { _id: '$path', count: { $sum: 1 } } }, // raggruppa per path, conta
      { $sort: { count: -1 } },                      // ordina decrescente
      { $limit: 5 },                                 // top 5
      { $project: { _id: 0, path: '$_id', count: 1 } }, // rinomina _id in path
    ]),

    // Top 5 referrer (escludi referrer vuoti = traffico diretto)
    Visit.aggregate([
      { $match: { type: 'pageview', referrer: { $nin: ['', null] } } },
      { $group: { _id: '$referrer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, referrer: '$_id', count: 1 } },
    ]),

    // Breakdown device (desktop/mobile/tablet)
    Visit.aggregate([
      { $match: { type: 'pageview' } },
      { $group: { _id: '$device', count: { $sum: 1 } } },
      { $project: { _id: 0, device: '$_id', count: 1 } },
    ]),

    // Top 5 browser
    Visit.aggregate([
      { $match: { type: 'pageview', browser: { $ne: '' } } },
      { $group: { _id: '$browser', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, browser: '$_id', count: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totals: {
        allTime: totalAllTime,
        today: totalToday,
        last7Days: totalLast7Days,
        last30Days: totalLast30Days,
        pageviewsAllTime,
        uniqueVisitorsLast30Days,
      },
      topPages,
      topReferrers,
      deviceBreakdown,
      browserBreakdown,
    },
  });
});

/**
 * @desc    Visite raggruppate per giorno (per grafico timeseries)
 * @route   GET /api/analytics/timeseries
 * @access  Admin
 * @query   ?days=30
 *
 * Ritorna array di { date: 'YYYY-MM-DD', count: N } per gli ultimi N giorni.
 * Riempie con count=0 i giorni senza visite (così il grafico è continuo).
 */
const getTimeseries = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - days + 1);

  // Aggregation: raggruppa per giorno (formato YYYY-MM-DD)
  const result = await Visit.aggregate([
    {
      $match: {
        type: 'pageview',
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          // $dateToString formatta la data come stringa
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, date: '$_id', count: 1 } },
  ]);

  // Riempimento giorni mancanti con count=0.
  // Convertiamo l'array in mappa per lookup veloce.
  const map = new Map(result.map((r) => [r.date, r.count]));
  const filled = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);  // YYYY-MM-DD
    filled.push({ date: dateStr, count: map.get(dateStr) || 0 });
  }

  res.status(200).json({
    success: true,
    days,
    data: filled,
  });
});

module.exports = {
  trackEvent,
  getSummary,
  getTimeseries,
};
