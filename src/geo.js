// Servicios gratuitos de OpenStreetMap: rutas (FOSSGIS / OSRM) y lugares cercanos (Overpass).
import { fd, cityName } from './lib.js';

const ROUTERS = { foot: 'https://routing.openstreetmap.de/routed-foot', car: 'https://routing.openstreetmap.de/routed-car' };
const routeCache = new Map();

// Devuelve { legs: [{ d: metros, t: segundos }], geom: [[lat,lng], ...] } o null si falla.
export async function routeLegs(stops, profile) {
  const pts = stops.filter(s => s.lat != null);
  if (pts.length < 2) return null;
  const coords = pts.map(s => s.lng.toFixed(5) + ',' + s.lat.toFixed(5)).join(';');
  const key = profile + ':' + coords;
  if (routeCache.has(key)) return routeCache.get(key);
  const r = await fetch(ROUTERS[profile] + '/route/v1/driving/' + coords + '?overview=full&geometries=geojson&steps=false');
  if (!r.ok) throw new Error('ruta ' + r.status);
  const js = await r.json();
  const rt = js.routes && js.routes[0];
  if (!rt) return null;
  const out = { legs: rt.legs.map(l => ({ d: l.distance, t: l.duration })), geom: rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]), ids: pts.map(s => s.id) };
  routeCache.set(key, out);
  return out;
}

export const NEAR = {
  cafe: { label: 'Cafés', q: 'node["amenity"="cafe"]' },
  comer: { label: 'Comer', q: 'node["amenity"~"^(restaurant|fast_food)$"]' },
  super: { label: 'Súper', q: 'node["shop"~"^(supermarket|convenience)$"]' },
  farmacia: { label: 'Farmacia', q: 'node["amenity"="pharmacy"]' },
  banos: { label: 'Baños', q: 'node["amenity"="toilets"]' },
};

export async function nearby(lat, lng, cat) {
  const q = '[out:json][timeout:20];' + NEAR[cat].q + '(around:700,' + lat + ',' + lng + ');out 40;';
  const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  if (!r.ok) throw new Error('overpass ' + r.status);
  const js = await r.json();
  return js.elements
    .filter(e => e.tags && e.tags.name)
    .map(e => ({ id: 'n' + e.id, name: e.tags.name, lat: e.lat, lng: e.lon, d: dist(lat, lng, e.lat, e.lon), tip: [e.tags.cuisine && e.tags.cuisine.replace(/;/g, ', ').replace(/_/g, ' '), e.tags.opening_hours].filter(Boolean).join(' · ') }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 12);
}

export function dist(a, b, c, d) {
  const R = 6371000, r = x => x * Math.PI / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const fmtD = m => (m < 1000 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km');
export const fmtT = s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };

const ll = x => (x.lat != null ? x.lat + ',' + x.lng : '');
export const gmLeg = (a, b, mode) => 'https://www.google.com/maps/dir/?api=1&travelmode=' + mode + '&origin=' + encodeURIComponent(ll(a) || a.name) + '&destination=' + encodeURIComponent(ll(b) || b.name);

// KML para importar en Google My Maps: una carpeta por día y otra con lo que no está asignado.
const xml = s => String(s ?? '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
export function toKML(st, list, place, days) {
  const byId = Object.fromEntries(list.map(x => [x.id, x]));
  const used = new Set();
  const pm = (x, pre) => x.lat == null ? '' : '<Placemark><name>' + xml((pre ? pre + '. ' : '') + x.name) + '</name><description>' + xml(x.tip) + '</description><Point><coordinates>' + x.lng + ',' + x.lat + ',0</coordinates></Point></Placemark>';
  let body = '';
  days.forEach(d => {
    const ids = (place.days[d] || []).filter(id => byId[id]);
    if (!ids.length) return;
    ids.forEach(id => used.add(id));
    const pts = ids.map(id => byId[id]).filter(x => x.lat != null);
    body += '<Folder><name>' + xml(fd(d)) + '</name>' + ids.map((id, i) => pm(byId[id], i + 1)).join('') +
      (pts.length > 1 ? '<Placemark><name>' + xml('Recorrido ' + fd(d)) + '</name><LineString><coordinates>' + pts.map(x => x.lng + ',' + x.lat + ',0').join(' ') + '</coordinates></LineString></Placemark>' : '') + '</Folder>';
  });
  const rest = list.filter(x => !used.has(x.id));
  if (rest.length) body += '<Folder><name>Otros lugares</name>' + rest.map(x => pm(x)).join('') + '</Folder>';
  return '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + xml('Europa 2027 – ' + cityName(st)) + '</name>' + body + '</Document></kml>';
}
export function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/vnd.google-earth.kml+xml' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
