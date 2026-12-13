// Clima con Open-Meteo (gratis, sin clave). Pronóstico de hasta 16 días.
const cache = new Map();

export async function forecast(lat, lng) {
  const k = lat.toFixed(2) + ',' + lng.toFixed(2);
  if (cache.has(k)) return cache.get(k);
  const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16');
  if (!r.ok) throw new Error('clima');
  const js = await r.json(), d = js.daily;
  const out = d.time.map((t, i) => ({ date: t, code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i], rain: d.precipitation_probability_max[i] }));
  cache.set(k, out);
  return out;
}

// Código WMO → [ícono, texto]
export function wxLabel(c) {
  if (c === 0) return ['☀', 'Despejado'];
  if (c <= 2) return ['⛅', 'Algo nublado'];
  if (c === 3) return ['☁', 'Nublado'];
  if (c <= 48) return ['🌫', 'Niebla'];
  if (c <= 57) return ['🌦', 'Llovizna'];
  if (c <= 67) return ['🌧', 'Lluvia'];
  if (c <= 77) return ['❄', 'Nieve'];
  if (c <= 82) return ['🌧', 'Chaparrones'];
  if (c <= 86) return ['❄', 'Nevadas'];
  return ['⛈', 'Tormenta'];
}
