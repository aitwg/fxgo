import { FALLBACK_RATES_USD } from './currencies.js';

const STORAGE_KEY = 'moneyswap.rates.v1';
const CUSTOM_RATES_KEY = 'moneyswap.customRates.v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const PRIMARY_API = 'https://open.er-api.com/v6/latest/USD';
const SECONDARY_API = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json';

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadCachedRates() {
  const cached = safeReadJson(STORAGE_KEY, null);
  if (cached && cached.rates && typeof cached.rates === 'object') {
    return {
      rates: { ...FALLBACK_RATES_USD, ...cached.rates },
      updatedAt: cached.updatedAt || null,
      source: cached.source || 'cache',
      isFresh: Boolean(cached.fetchedAt && Date.now() - cached.fetchedAt < CACHE_TTL_MS),
    };
  }
  return {
    rates: { ...FALLBACK_RATES_USD },
    updatedAt: null,
    source: 'fallback',
    isFresh: false,
  };
}

export function loadCustomRates() {
  return safeReadJson(CUSTOM_RATES_KEY, {});
}

export function saveCustomRate(fromCode, toCode, rate) {
  const custom = loadCustomRates();
  const key = `${fromCode}_${toCode}`;
  const reverseKey = `${toCode}_${fromCode}`;
  if (rate === null || rate === undefined || !Number.isFinite(rate) || rate <= 0) {
    delete custom[key];
    delete custom[reverseKey];
  } else {
    custom[key] = rate;
    delete custom[reverseKey];
  }
  safeWriteJson(CUSTOM_RATES_KEY, custom);
  return custom;
}

export async function fetchLiveRates() {
  // Primary: ExchangeRate-API Open Access (CORS enabled, supports TWD and 160+ currencies)
  try {
    const res = await fetch(PRIMARY_API, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.result === 'success' && data.rates) {
        const merged = { ...FALLBACK_RATES_USD, ...data.rates };
        const updatedAt = data.time_last_update_unix
          ? data.time_last_update_unix * 1000
          : Date.now();
        const payload = {
          rates: merged,
          updatedAt,
          fetchedAt: Date.now(),
          source: 'open.er-api.com',
        };
        safeWriteJson(STORAGE_KEY, payload);
        return payload;
      }
    }
  } catch {
    // Fall through to secondary API
  }

  // Secondary: jsDelivr currency-api mirror
  try {
    const res = await fetch(SECONDARY_API, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && data.usd) {
        const upperRates = {};
        for (const [k, v] of Object.entries(data.usd)) {
          if (typeof v === 'number' && Number.isFinite(v)) {
            upperRates[k.toUpperCase()] = v;
          }
        }
        const merged = { ...FALLBACK_RATES_USD, ...upperRates };
        const payload = {
          rates: merged,
          updatedAt: Date.now(),
          fetchedAt: Date.now(),
          source: 'currency-api (jsDelivr)',
        };
        safeWriteJson(STORAGE_KEY, payload);
        return payload;
      }
    }
  } catch {
    // Ignore and return null so caller keeps cached/fallback rates
  }

  return null;
}

export function getExchangeRate(fromCode, toCode, rates, customRates = {}) {
  if (fromCode === toCode) return { rate: 1, isCustom: false };

  const directKey = `${fromCode}_${toCode}`;
  if (customRates[directKey] && customRates[directKey] > 0) {
    return { rate: customRates[directKey], isCustom: true };
  }

  const reverseKey = `${toCode}_${fromCode}`;
  if (customRates[reverseKey] && customRates[reverseKey] > 0) {
    return { rate: 1 / customRates[reverseKey], isCustom: true };
  }

  const fromPerUsd = rates[fromCode];
  const toPerUsd = rates[toCode];
  if (!fromPerUsd || !toPerUsd) {
    return { rate: 1, isCustom: false };
  }
  return { rate: toPerUsd / fromPerUsd, isCustom: false };
}

export function formatRateDisplay(rate) {
  if (!Number.isFinite(rate)) return '—';
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(2);
  if (rate >= 0.01) return rate.toFixed(4);
  return rate.toFixed(6);
}
