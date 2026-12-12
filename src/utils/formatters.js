import { STORE_CONFIG } from '../config/store.js';

const inrFormatter = new Intl.NumberFormat(STORE_CONFIG.locale, {
  maximumFractionDigits: 0,
});

/**
 * Formats an amount in INR with Indian digit grouping, e.g. "Rs 1,84,500".
 */
export function formatINR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${STORE_CONFIG.currencySymbol}0`;
  const rounded = Math.round(num);
  const absFormatted = inrFormatter.format(Math.abs(rounded));
  return rounded < 0
    ? `-${STORE_CONFIG.currencySymbol}${absFormatted}`
    : `${STORE_CONFIG.currencySymbol}${absFormatted}`;
}

/**
 * Formats an ISO timestamp or Date in Asia/Kolkata timezone.
 */
export function formatDateIN(value, options = {}) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: STORE_CONFIG.timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

/**
 * Formats date + time in Asia/Kolkata timezone.
 */
export function formatDateTimeIN(value) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: STORE_CONFIG.timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Returns YYYY-MM-DD in Asia/Kolkata for a given Date (defaults to now).
 */
export function getKolkataDateKey(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: STORE_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}
