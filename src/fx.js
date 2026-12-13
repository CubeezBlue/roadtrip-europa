// Cotizaciones gratuitas (Frankfurter, datos del Banco Central Europeo). Se guardan para usarlas sin internet.
export const CURS = { USD: 'US$', EUR: '€', GBP: '£', NOK: 'kr' };
export const CUR_BY_CITY = { 'Madrid': 'EUR', 'Málaga': 'EUR', 'Florencia': 'EUR', 'Roma': 'EUR', 'Noruega': 'NOK', 'Ámsterdam': 'EUR', 'París': 'EUR', 'Manchester': 'GBP', 'Londres': 'GBP' };
const KEY = 'roadtrip-fx';

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* */ } };

// Devuelve { rate, date, cached } : cuántos USD vale 1 unidad de `cur`.
export async function usdRate(cur) {
  if (cur === 'USD') return { rate: 1, date: '', cached: false };
  const all = read(), today = new Date().toISOString().slice(0, 10), hit = all[cur];
  if (hit && hit.fetched === today) return { ...hit, cached: false };
  try {
    const r = await fetch('https://api.frankfurter.app/latest?from=' + cur + '&to=USD');
    if (!r.ok) throw new Error('fx');
    const js = await r.json();
    const v = { rate: js.rates.USD, date: js.date, fetched: today };
    all[cur] = v; write(all);
    return { ...v, cached: false };
  } catch {
    if (hit) return { ...hit, cached: true };
    throw new Error('Sin cotización: conectate una vez a internet para bajarla');
  }
}

export const fmtCur = (n, cur) => (n == null ? '' : (CURS[cur] || cur) + ' ' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
