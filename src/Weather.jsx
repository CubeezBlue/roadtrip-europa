import { useEffect, useState } from 'react';
import { forecast, wxLabel } from './wx.js';
import { fd } from './lib.js';

// Tira de pronóstico. Marca los días que estás en esa ciudad.
export default function Weather({ lat, lng, days, title, strict }) {
  const [f, setF] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (lat == null) return;
    let live = true; setF(null); setErr(false);
    forecast(lat, lng).then(x => live && setF(x)).catch(() => live && setErr(true));
    return () => { live = false; };
  }, [lat, lng]);
  if (lat == null || err) return null;
  if (!f) return <p className="note">Cargando clima…</p>;
  const mine = f.filter(d => days.includes(d.date));
  if (strict && !mine.length) return null;
  const show = mine.length ? mine : f.slice(0, 7);
  return (
    <div className="wx">
      {title === '' ? null : <p className="note">{title || (mine.length ? 'Pronóstico para tus días acá' : 'Clima de estos días (el pronóstico de tu visita aparece unas dos semanas antes)')}</p>}
      <div className="wxs">
        {show.map(d => { const [ic, tx] = wxLabel(d.code); return (
          <div className={'wd' + (days.includes(d.date) ? ' on' : '')} key={d.date} title={tx}>
            <span className="note">{fd(d.date)}</span><span className="ic" aria-label={tx}>{ic}</span>
            <b>{Math.round(d.max)}°</b><span className="note">{Math.round(d.min)}°{d.rain != null ? ' · ' + d.rain + '%' : ''}</span>
          </div>); })}
      </div>
    </div>
  );
}

export function cityCenter(S, st, RECS, NORC, date) {
  const p = S.places[st.id];
  if (st.norway) { const n = S.norway.find(x => x.date === date) || S.norway[0]; return NORC[n.id]; }
  if (p && p.home) return p.home;
  const r = RECS[st.city];
  if (!r || !r.length) return null;
  return [r.reduce((t, x) => t + x[1], 0) / r.length, r.reduce((t, x) => t + x[2], 0) / r.length];
}
