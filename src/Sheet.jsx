import { useEffect, useState } from 'react';
import { ST, CATS, iso, num, uid, parseCoords, emptyPlace } from './lib.js';

const FIELDS = {
  stay: [['city', 'Ciudad'], ['nights', 'Noches', 'number'], ['place', 'Alojamiento'], ['price', 'Precio (USD)', 'number'], ['status', 'Estado', 'status'], ['notes', 'Notas', 'area']],
  leg: [['date', 'Fecha', 'date'], ['route', 'Tramo'], ['mode', 'Medio'], ['detail', 'Compañía / horario'], ['price', 'Precio (USD)', 'number'], ['status', 'Estado', 'status'], ['code', 'Código de reserva'], ['notes', 'Notas', 'area']],
  nor: [['place', 'Duermo en'], ['via', 'Reservado por'], ['route', 'Tramo del día'], ['drive', 'Manejo'], ['price', 'Precio (USD)', 'number'], ['status', 'Estado', 'status'], ['notes', 'Notas', 'area']],
  ext: [['date', 'Fecha', 'date'], ['desc', 'Descripción'], ['cat', 'Categoría', 'cat'], ['price', 'Monto (USD)', 'number'], ['status', 'Estado', 'status']],
  sav: [['m', 'Mes'], ['a', 'Ahorro (USD)', 'number']],
  cfg: [['perNight', 'Presupuesto por noche (USD)', 'number'], ['alla', 'Plata para gastar allá (USD)', 'number']],
  own: [['name', 'Nombre del lugar'], ['link', 'Coordenadas o link de Google Maps (opcional)'], ['note', 'Nota', 'area']],
  home: [['link', 'Coordenadas o link de Google Maps del alojamiento']],
};
const LIST = { stay: 'stays', leg: 'legs', nor: 'norway', ext: 'extras', sav: 'savings' };
const TITLE = { own: 'Lugar propio', home: 'Ubicar alojamiento', cfg: 'Ajustes', sav: 'Ahorro' };
const HINT = {
  own: 'Si no lo encontrás con el buscador: en Google Maps mantené apretado el lugar, copiá las coordenadas (ej. 41.8986, 12.4769) y pegalas acá.',
  home: 'En Google Maps mantené apretado tu alojamiento, copiá las coordenadas y pegalas acá. También podés buscarlo con el buscador del mapa.',
};

export default function Sheet({ S, kind, id, preset, update, close, flash }) {
  const base = kind === 'cfg' ? S : id ? S[LIST[kind]].find(x => x.id === id) : kind === 'ext' ? { date: iso(new Date()), desc: '', cat: 'Comida', price: null, status: 'pagado', ...preset } : { ...preset };
  const [f, setF] = useState(() => ({ ...base }));
  useEffect(() => { const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  if (!base) return null;

  const submit = e => {
    e.preventDefault();
    if (kind === 'own') {
      if (!String(f.name || '').trim()) return flash('Poné un nombre');
      const c = f.lat != null ? [f.lat, f.lng] : parseCoords(f.link);
      if (!c && f.link) flash('No encontré coordenadas: el lugar queda sin punto en el mapa');
      update(s => {
        const pl = (s.places[preset.sid] = s.places[preset.sid] || emptyPlace());
        const o = { id: uid('o'), name: f.name.trim(), lat: c ? c[0] : null, lng: c ? c[1] : null, note: f.note || '' };
        pl.custom.push(o); (pl.days[preset.day] = pl.days[preset.day] || []).push(o.id);
      });
      return close();
    }
    if (kind === 'home') {
      const c = parseCoords(f.link); if (!c) return flash('No encontré coordenadas. Pegá algo como 41.89, 12.49');
      update(s => { (s.places[preset.sid] = s.places[preset.sid] || emptyPlace()).home = c; }); return close();
    }
    update(s => {
      const item = kind === 'cfg' ? s : id ? s[LIST[kind]].find(x => x.id === id) : { id: uid('e') };
      for (const [k, , t] of FIELDS[kind]) item[k] = t === 'number' ? num(f[k]) : String(f[k] ?? '').trim();
      if (kind === 'stay') item.nights = Math.max(1, Math.round(item.nights || 1));
      if (kind === 'ext') { item.city = f.city || item.city || ''; if (!id) s.extras.push(item); }
    });
    close();
  };
  const del = () => { update(s => { s.extras = s.extras.filter(x => x.id !== id); }); close(); };
  const set = k => e => setF({ ...f, [k]: e.target.value });

  return (
    <div className="ov" onClick={e => e.target === e.currentTarget && close()}>
      <form className="sheet" onSubmit={submit}>
        <h2>{TITLE[kind] || (kind === 'ext' ? (id ? 'Editar gasto' : 'Nuevo gasto') : 'Editar')}</h2>
        {HINT[kind] && !(kind === 'own' && f.lat != null) ? <p className="note">{HINT[kind]}</p> : null}
        {FIELDS[kind].filter(([k]) => !(kind === 'own' && k === 'link' && f.lat != null)).map(([k, l, t]) => (
          <div key={k}>
            <label htmlFor={'f_' + k}>{l}</label>
            {t === 'status' ? <select id={'f_' + k} value={f[k] || ''} onChange={set(k)}>{Object.entries(ST).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
              : t === 'cat' ? <select id={'f_' + k} value={f[k] || ''} onChange={set(k)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
              : t === 'area' ? <textarea id={'f_' + k} rows={2} value={f[k] || ''} onChange={set(k)} />
              : <input id={'f_' + k} type={t === 'date' ? 'date' : 'text'} inputMode={t === 'number' ? 'decimal' : undefined} value={f[k] ?? ''} onChange={set(k)} />}
          </div>
        ))}
        <div className="acts">
          <button className="btn" type="submit">Guardar</button>
          <button className="btn g" type="button" onClick={close}>Cancelar</button>
          {kind === 'ext' && id ? <button className="btn g" type="button" onClick={del}>Borrar</button> : null}
        </div>
      </form>
    </div>
  );
}
