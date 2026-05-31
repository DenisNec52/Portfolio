/**
 * PAGES/ADMIN/ANALYTICSADMINPAGE.JSX — Dashboard analytics
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * COSA MOSTRA:
 * - 4 stat cards (oggi, 7gg, 30gg, totale)
 * - Line chart: visite per giorno (selezionabile 7/30/90 giorni)
 * - Bar chart: top pagine
 * - Bar chart: top dispositivi (desktop/mobile/tablet)
 * - Bar chart: top browser
 * - Bar chart: top paesi
 * - Eventi (pageview, click, download, form_submit)
 *
 * CHART.JS:
 * Usa react-chartjs-2 (wrapper React per Chart.js). Per minimizzare il
 * bundle, importa SOLO i componenti Chart.js che usiamo (tree-shaking).
 *
 * STATI:
 * - loading: skeleton
 * - empty: messaggio "Nessuna visita registrata ancora"
 *
 * SICUREZZA PRIVACY:
 * Le visite mostrate sono già anonimizzate dal backend (IP hashati SHA-256).
 * Qui mostriamo solo aggregati.
 */

import { useEffect, useState, useMemo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
// Importiamo SOLO i pezzi di Chart.js necessari (tree-shaking aggressivo)
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import analyticsApi from '../../api/analyticsApi';
import { formatNumber } from '../../utils/formatters';
import './AnalyticsAdminPage.css';

// Registra i componenti Chart.js (necessario per usarli)
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Opzioni globali per tutti i grafici (tema scuro coerente con il sito)
const baseChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#B4B4C5',
        font: { family: 'Inter, sans-serif', size: 12 },
      },
    },
    tooltip: {
      backgroundColor: '#12121A',
      titleColor: '#F5F5FA',
      bodyColor: '#B4B4C5',
      borderColor: '#2A2A38',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      titleFont: { family: 'Inter, sans-serif', size: 13, weight: 'bold' },
      bodyFont: { family: 'JetBrains Mono, monospace', size: 12 },
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(58, 58, 72, 0.3)' },
      ticks: {
        color: '#7A7A8C',
        font: { family: 'JetBrains Mono, monospace', size: 11 },
      },
    },
    y: {
      grid: { color: 'rgba(58, 58, 72, 0.3)' },
      ticks: {
        color: '#7A7A8C',
        font: { family: 'JetBrains Mono, monospace', size: 11 },
        precision: 0, // numeri interi
      },
      beginAtZero: true,
    },
  },
};

const AnalyticsAdminPage = () => {
  const [summary, setSummary] = useState(null);
  const [timeseries, setTimeseries] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch summary una volta
  useEffect(() => {
    analyticsApi
      .getSummary()
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message || 'Errore caricamento dati'));
  }, []);

  // Fetch timeseries quando cambia il range
  useEffect(() => {
    setLoading(true);
    analyticsApi
      .getTimeseries(days)
      .then((data) => setTimeseries(data || []))
      .catch((err) => setError(err.message || 'Errore caricamento serie temporale'))
      .finally(() => setLoading(false));
  }, [days]);

  // ─── DATI GRAFICI ────────────────────────────────────────────────────────

  // Line chart: visite per giorno
  const lineData = useMemo(() => {
    // Etichette giorno breve (es. "06/05")
    const labels = timeseries.map((d) => {
      const date = new Date(d.date);
      return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Visite',
          data: timeseries.map((d) => d.count || 0),
          borderColor: '#6366F1',
          backgroundColor: 'rgba(99, 102, 241, 0.15)',
          borderWidth: 2,
          pointBackgroundColor: '#6366F1',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: true,
        },
      ],
    };
  }, [timeseries]);

  // Bar chart helper: trasforma {key, count}[] in dataset Chart.js
  const buildBarData = (items, label, color) => {
    const labels = items.map((i) => i.key || 'Sconosciuto');
    const data = items.map((i) => i.count || 0);
    return {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: color,
          borderColor: color,
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 36,
        },
      ],
    };
  };

  // Trasforma top pages: ridurre URL lunghi a leggibili
  const topPagesData = useMemo(() => {
    if (!summary?.topPages) return null;
    const items = summary.topPages.slice(0, 8).map((p) => ({
      key: p.path?.length > 30 ? p.path.slice(0, 30) + '…' : (p.path || '/'),
      count: p.count,
    }));
    return buildBarData(items, 'Visualizzazioni', '#6366F1');
  }, [summary]);

  const topDevicesData = useMemo(() => {
    if (!summary?.topDevices) return null;
    return buildBarData(
      summary.topDevices.slice(0, 6),
      'Sessioni',
      '#06B6D4'
    );
  }, [summary]);

  const topBrowsersData = useMemo(() => {
    if (!summary?.topBrowsers) return null;
    return buildBarData(
      summary.topBrowsers.slice(0, 6),
      'Sessioni',
      '#F59E0B'
    );
  }, [summary]);

  const topCountriesData = useMemo(() => {
    if (!summary?.topCountries) return null;
    return buildBarData(
      summary.topCountries.slice(0, 6),
      'Visite',
      '#10B981'
    );
  }, [summary]);

  // ─── RENDER ──────────────────────────────────────────────────────────────

  if (error && !summary) {
    return (
      <AdminLayout title="Analytics">
        <div className="admin-notification admin-notification-error">
          <i className="fas fa-circle-exclamation"></i>
          {error}
        </div>
      </AdminLayout>
    );
  }

  // Empty state: nessuna visita ancora
  const hasNoData = summary && summary.totals?.allTime === 0;

  if (hasNoData) {
    return (
      <AdminLayout title="Analytics">
        <div className="analytics-empty">
          <i className="fas fa-chart-line"></i>
          <h2>Nessuna visita registrata ancora</h2>
          <p>
            I dati di analytics appariranno qui non appena qualcuno visiterà il tuo
            portfolio. Pubblica il sito e condividilo!
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Analytics">
      {/* Stats */}
      <div className="analytics-stats">
        <StatCard
          icon="fas fa-eye"
          label="Visite oggi"
          value={summary?.totals?.today}
          loading={!summary}
          color="primary"
        />
        <StatCard
          icon="fas fa-calendar-week"
          label="Ultimi 7 giorni"
          value={summary?.totals?.last7Days}
          loading={!summary}
          color="accent"
        />
        <StatCard
          icon="fas fa-calendar-days"
          label="Ultimi 30 giorni"
          value={summary?.totals?.last30Days}
          loading={!summary}
          color="warm"
        />
        <StatCard
          icon="fas fa-infinity"
          label="Totale storico"
          value={summary?.totals?.allTime}
          loading={!summary}
          color="success"
        />
      </div>

      {/* Line chart: visite nel tempo */}
      <motion.section
        className="analytics-chart-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="analytics-chart-header">
          <div>
            <h3 className="analytics-chart-title">
              <i className="fas fa-chart-line"></i> Andamento visite
            </h3>
            <p className="analytics-chart-subtitle">
              Visite giornaliere negli ultimi {days} giorni
            </p>
          </div>
          <div className="analytics-range-tabs">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`analytics-range-tab ${days === d ? 'active' : ''}`}
              >
                {d}gg
              </button>
            ))}
          </div>
        </div>
        <div className="analytics-chart-body">
          {loading ? (
            <div className="skeleton" style={{ height: '100%', borderRadius: 12 }}></div>
          ) : timeseries.length === 0 ? (
            <div className="analytics-chart-empty">
              <i className="fas fa-chart-line"></i>
              <p>Nessun dato per il periodo selezionato</p>
            </div>
          ) : (
            <Line data={lineData} options={baseChartOptions} />
          )}
        </div>
      </motion.section>

      {/* Grid 2 colonne di bar charts */}
      <div className="analytics-grid">
        <BarChartCard
          icon="fas fa-fire"
          title="Pagine più viste"
          subtitle="Top 8 pagine per pageview"
          data={topPagesData}
          loading={!summary}
          delay={0.1}
        />
        <BarChartCard
          icon="fas fa-mobile-screen"
          title="Dispositivi"
          subtitle="Tipo di device dei visitatori"
          data={topDevicesData}
          loading={!summary}
          delay={0.15}
        />
        <BarChartCard
          icon="fas fa-globe"
          title="Browser"
          subtitle="Browser più utilizzati"
          data={topBrowsersData}
          loading={!summary}
          delay={0.2}
        />
        <BarChartCard
          icon="fas fa-flag"
          title="Paesi"
          subtitle="Provenienza geografica delle visite"
          data={topCountriesData}
          loading={!summary}
          delay={0.25}
        />
      </div>

      {/* Eventi tipo */}
      {summary?.topEvents?.length > 0 && (
        <motion.section
          className="analytics-chart-card"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <div className="analytics-chart-header">
            <div>
              <h3 className="analytics-chart-title">
                <i className="fas fa-hand-pointer"></i> Eventi tracciati
              </h3>
              <p className="analytics-chart-subtitle">
                Click, download, invii del contact form
              </p>
            </div>
          </div>
          <div className="analytics-events">
            {summary.topEvents.map((event) => (
              <div key={event.key} className="analytics-event-item">
                <div className="analytics-event-icon">
                  <i className={EVENT_ICONS[event.key] || 'fas fa-bolt'}></i>
                </div>
                <div className="analytics-event-body">
                  <div className="analytics-event-name">{EVENT_LABELS[event.key] || event.key}</div>
                  <div className="analytics-event-count">{formatNumber(event.count)}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      <p className="analytics-privacy-note">
        <i className="fas fa-shield-halved"></i>
        Tutti i dati sono anonimizzati: gli IP sono hashati con SHA-256 prima dello storage.
        Nessun cookie di tracking, nessun dato condiviso con terze parti.
      </p>
    </AdminLayout>
  );
};

// Mappe per tradurre eventi/icone
const EVENT_LABELS = {
  pageview: 'Visualizzazioni pagina',
  click: 'Click tracciati',
  download: 'Download CV',
  form_submit: 'Invii contact form',
};

const EVENT_ICONS = {
  pageview: 'fas fa-eye',
  click: 'fas fa-hand-pointer',
  download: 'fas fa-cloud-arrow-down',
  form_submit: 'fas fa-paper-plane',
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTI LOCALI
// ─────────────────────────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, loading, color }) => (
  <motion.div
    className={`analytics-stat analytics-stat-${color}`}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="analytics-stat-icon">
      <i className={icon}></i>
    </div>
    <div className="analytics-stat-body">
      <div className="analytics-stat-label">{label}</div>
      {loading ? (
        <div className="skeleton" style={{ width: 80, height: 32, marginTop: 4 }}></div>
      ) : (
        <div className="analytics-stat-value">{formatNumber(value || 0)}</div>
      )}
    </div>
  </motion.div>
);

const BarChartCard = ({ icon, title, subtitle, data, loading, delay = 0 }) => (
  <motion.section
    className="analytics-chart-card"
    initial={{ opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.4, delay }}
  >
    <div className="analytics-chart-header">
      <div>
        <h3 className="analytics-chart-title">
          <i className={icon}></i> {title}
        </h3>
        <p className="analytics-chart-subtitle">{subtitle}</p>
      </div>
    </div>
    <div className="analytics-chart-body" style={{ height: 280 }}>
      {loading ? (
        <div className="skeleton" style={{ height: '100%', borderRadius: 12 }}></div>
      ) : !data || data.labels.length === 0 ? (
        <div className="analytics-chart-empty">
          <i className="fas fa-chart-bar"></i>
          <p>Nessun dato disponibile</p>
        </div>
      ) : (
        <Bar
          data={data}
          options={{
            ...baseChartOptions,
            indexAxis: 'y',
            plugins: { ...baseChartOptions.plugins, legend: { display: false } },
          }}
        />
      )}
    </div>
  </motion.section>
);

export default AnalyticsAdminPage;
