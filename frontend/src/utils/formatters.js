/**
 * UTILS/FORMATTERS.JS — Funzioni di formattazione data/testo
 */

/**
 * Formatta una data ISO in stringa italiana "MMM YYYY" (es. "Mag 2025").
 *
 * @param {string|Date|null} dateInput
 * @returns {string}
 */
export const formatMonthYear = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('it-IT', {
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Formatta intervallo di date per esperienza/educazione.
 * Se endDate è null → "Mag 2025 — Presente"
 *
 * @param {string|Date} startDate
 * @param {string|Date|null} endDate
 * @param {boolean} current
 */
export const formatDateRange = (startDate, endDate, current = false) => {
  const start = formatMonthYear(startDate);
  if (current || !endDate) {
    return `${start} — Presente`;
  }
  const end = formatMonthYear(endDate);
  return `${start} — ${end}`;
};

/**
 * Formatta data lunga italiana (es. "17 giugno 2024")
 */
export const formatLongDate = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Calcola la durata in mesi/anni tra due date.
 * @returns {string} es. "2 anni e 3 mesi", "8 mesi"
 */
export const calculateDuration = (startDate, endDate, current = false) => {
  if (!startDate) return '';
  const start = new Date(startDate);
  const end = current || !endDate ? new Date() : new Date(endDate);

  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());

  if (months < 1) return 'Meno di un mese';
  if (months < 12) return `${months} ${months === 1 ? 'mese' : 'mesi'}`;

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (remainingMonths === 0) {
    return `${years} ${years === 1 ? 'anno' : 'anni'}`;
  }
  return `${years} ${years === 1 ? 'anno' : 'anni'} e ${remainingMonths} ${remainingMonths === 1 ? 'mese' : 'mesi'}`;
};

/**
 * Tronca un testo a maxChars caratteri aggiungendo "…".
 */
export const truncate = (str, maxChars = 100) => {
  if (!str || str.length <= maxChars) return str || '';
  return str.slice(0, maxChars).trim() + '…';
};

/**
 * Formatta un numero con separatori delle migliaia stile italiano.
 * 1234 → "1.234"
 */
export const formatNumber = (n) => {
  if (typeof n !== 'number') return '0';
  return n.toLocaleString('it-IT');
};
