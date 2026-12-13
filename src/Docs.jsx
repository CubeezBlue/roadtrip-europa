import { useRef, useState } from 'react';
import { upload, openDoc, removeDoc } from './docs.js';

const kb = n => (n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

// Lista de archivos de una reserva (owner = 'stay:s4' o 'leg:l3') con botón para adjuntar.
export default function Docs({ S, owner, user, update, flash, compact }) {
  const inp = useRef(null);
  const [busy, setBusy] = useState(false);
  const docs = (S.docs || []).filter(d => d.owner === owner);
  const add = async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const metas = [];
      for (const f of files) metas.push(await upload(f, owner, user));
      update(s => { s.docs = [...(s.docs || []), ...metas]; });
      flash(metas.length === 1 ? 'Archivo guardado' : metas.length + ' archivos guardados');
    } catch (err) { flash(err.message); }
    setBusy(false);
  };
  const open = d => openDoc(d).catch(err => flash(err.message));
  const del = async d => {
    try { await removeDoc(d); } catch { /* igual se quita de la lista */ }
    update(s => { s.docs = s.docs.filter(x => x.id !== d.id); });
  };
  if (compact && !docs.length) return null;
  return (
    <div className="docs">
      {docs.map(d => (
        <div className="doc" key={d.id}>
          <button type="button" className="dn" onClick={() => open(d)}><span className="ext">{(d.name.split('.').pop() || '').slice(0, 4).toUpperCase()}</span><span>{d.name}<br /><span className="note">{kb(d.size)}{d.path ? '' : ' · solo en este dispositivo'}</span></span></button>
          {!compact && <button type="button" className="ib" aria-label={'Borrar ' + d.name} onClick={() => del(d)}>Borrar</button>}
        </div>
      ))}
      {!compact && <>
        <input ref={inp} type="file" multiple accept="application/pdf,image/*" hidden onChange={add} />
        <button className="btn g s" type="button" disabled={busy} onClick={() => inp.current.click()}>{busy ? 'Subiendo…' : 'Adjuntar PDF o captura'}</button>
      </>}
    </div>
  );
}

// Datos de la reserva (dirección, horario, código, link) en modo lectura.
export function Booking({ item, gmLink }) {
  const bits = [
    item.address && <span key="a">📍 <a href={gmLink} target="_blank" rel="noopener noreferrer">{item.address}</a></span>,
    item.checkin && <span key="c">🕑 {item.checkin}</span>,
    item.code && <span key="k">Código <b className="code">{item.code}</b></span>,
    item.link && /^https:\/\//.test(item.link) && <span key="l"><a href={item.link} target="_blank" rel="noopener noreferrer">Ver reserva</a></span>,
  ].filter(Boolean);
  return bits.length ? <div className="booking">{bits}</div> : null;
}
