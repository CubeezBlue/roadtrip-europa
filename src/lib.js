import { NORC } from './data.js';

export const ST = { pendiente: 'Pendiente', cotizado: 'Cotizado', reservado: 'Reservado', pagado: 'Pagado', alla: 'Se paga allá', estimado: 'Estimado' };
export const CATS = ['Comida', 'Transporte local', 'Entradas', 'Compras', 'Alojamiento', 'Vuelo', 'Tren', 'Auto', 'Otros'];
export const START = '2027-05-12';
export const DEPART = '2027-05-11';

export const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const addDays = (s, n) => { const d = pd(s); return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
export const fd = s => (s ? pd(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'numeric' }) : '');
export const money = n => (n == null || n === '' ? '—' : '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
export const num = v => (v == null || String(v).trim() === '' ? null : Number(String(v).replace(',', '.')));
export const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const cityName = st => (st.norway ? 'Noruega' : st.city);
export const isOpen = s => s === 'pendiente' || s === 'cotizado';

export function stays(S) {
  let c = START;
  return S.stays.map(s => {
    const start = c; c = addDays(c, s.nights);
    return { ...s, start, end: c, cost: s.norway ? S.norway.reduce((t, n) => t + (n.price || 0), 0) : s.price };
  });
}

export function totals(S) {
  const st = stays(S);
  const fund = S.savings.reduce((t, x) => t + (x.a || 0), 0);
  const lodging = st.reduce((t, s) => t + (s.cost || 0), 0);
  const trans = S.legs.reduce((t, l) => t + (l.price || 0), 0);
  const extra = S.extras.reduce((t, e) => t + (e.price || 0), 0);
  const spent = lodging + trans;
  const pendLodg = st.filter(s => s.status === 'pendiente').reduce((t, s) => t + s.nights * S.perNight, 0);
  return { st, fund, lodging, trans, extra, spent, margin: fund - spent, pendLodg, nights: st.reduce((t, s) => t + s.nights, 0) };
}

export const dayKeys = st => Array.from({ length: st.nights }, (_, i) => addDays(st.start, i));

export const emptyPlace = () => ({ notes: '', days: {}, dayNotes: {}, custom: [], home: null });

export function points(S, st, RECS) {
  const p = S.places[st.id] || emptyPlace();
  const list = [];
  (RECS[cityName(st)] || []).forEach(r => list.push({ id: 'r:' + r[0], name: r[0], lat: r[1], lng: r[2], tip: r[3], kind: 'rec' }));
  p.custom.forEach(c => list.push({ id: c.id, name: c.name, lat: c.lat, lng: c.lng, tip: c.note, kind: 'own' }));
  if (st.norway) S.norway.forEach(n => list.push({ id: 'h:' + n.id, name: n.place, lat: NORC[n.id][0], lng: NORC[n.id][1], tip: 'Dormís acá el ' + fd(n.date), kind: 'home' }));
  else if (p.home) list.push({ id: 'h:home', name: st.place || 'Alojamiento', lat: p.home[0], lng: p.home[1], tip: 'Tu alojamiento', kind: 'home' });
  return list;
}

export const gmSearch = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
export const gmQuery = (x, st) => (x.lat != null && x.kind !== 'rec' ? x.lat + ',' + x.lng : x.name + ', ' + (st.norway ? 'Norway' : cityName(st)));
export function gmDir(stops, st) {
  if (!stops.length) return '';
  if (stops.length === 1) return gmSearch(gmQuery(stops[0], st));
  const q = x => gmQuery(x, st);
  return 'https://www.google.com/maps/dir/?api=1&travelmode=' + (st.norway ? 'driving' : 'walking') +
    '&origin=' + encodeURIComponent(q(stops[0])) + '&destination=' + encodeURIComponent(q(stops[stops.length - 1])) +
    (stops.length > 2 ? '&waypoints=' + encodeURIComponent(stops.slice(1, -1).map(q).join('|')) : '');
}

export function parseCoords(t) {
  t = String(t || '');
  const m = t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/) ||
    t.match(/^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/) || t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
