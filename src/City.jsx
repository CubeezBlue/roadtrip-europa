import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { RECS, NORC } from './data.js';
import { fd, cityName, dayKeys, points, emptyPlace, gmSearch, gmQuery, gmDir } from './lib.js';
import { Row } from './ui.jsx';
import { routeLegs, nearby, NEAR, fmtD, fmtT, gmLeg, toKML, download } from './geo.js';

const icon = (cls, html = '') => L.divIcon({ className: '', html: '<div class="pin ' + cls + '">' + html + '</div>', iconSize: [28, 28], iconAnchor: [14, 14] });

function Fit({ bounds, k }) {
  const map = useMap();
  useEffect(() => { if (bounds.length) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 }); }, [k]); // eslint-disable-line
  return null;
}
function Picker({ on, pick }) {
  useMapEvents({ click: e => on && pick(e.latlng) });
  return null;
}
function Focus({ p }) {
  const map = useMap();
  useEffect(() => { if (p && p.lat != null) map.panTo([p.lat, p.lng]); }, [p?.id]); // eslint-disable-line
  return null;
}

export default function City({ S, st, update, edit, flash }) {
  const [day, setDay] = useState(0);
  const [sel, setSel] = useState(null);
  const [pickMode, setPickMode] = useState(false);
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const [rt, setRt] = useState(null);
  const [near, setNear] = useState(null);
  useEffect(() => { setDay(0); setSel(null); setFound(null); setQ(''); setNear(null); }, [st.id]);

  const p = S.places[st.id] || emptyPlace();
  const dks = dayKeys(st), dk = dks[Math.min(day, dks.length - 1)];
  const ids = p.days[dk] || [];
  const list = points(S, st, RECS);
  const byId = Object.fromEntries(list.map(x => [x.id, x]));
  const stops = ids.map(id => byId[id]).filter(Boolean);
  const geo = list.filter(x => x.lat != null);
  const bounds = useMemo(() => geo.map(x => [x.lat, x.lng]), [st.id, geo.length]); // eslint-disable-line
  const selP = sel && byId[sel];
  const city = cityName(st);
  const exs = S.extras.filter(e => e.city === st.id);

  const mut = fn => update(s => { const pl = (s.places[st.id] = s.places[st.id] || emptyPlace()); fn(pl, s); });
  const addTo = id => { mut(pl => { const a = (pl.days[dk] = pl.days[dk] || []); if (!a.includes(id)) a.push(id); }); setSel(id); };
  const rm = id => mut(pl => { pl.days[dk] = (pl.days[dk] || []).filter(x => x !== id); });
  const mv = (i, d) => mut(pl => { const a = pl.days[dk], j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; });
  const delOwn = id => { mut(pl => { pl.custom = pl.custom.filter(x => x.id !== id); for (const k in pl.days) pl.days[k] = pl.days[k].filter(x => x !== id); }); setSel(null); };

  const search = async e => {
    e.preventDefault(); if (!q.trim()) return;
    setBusy(true); setFound(null);
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=es&q=' + encodeURIComponent(q + ', ' + (st.norway ? 'Norway' : city)));
      const js = await r.json();
      setFound(js.map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lng: +x.lon })));
    } catch { flash('No se pudo buscar, probá de nuevo'); }
    setBusy(false);
  };
  const addFound = f => {
    mut(pl => { const id = 'o' + Date.now().toString(36); pl.custom.push({ id, name: f.name, lat: f.lat, lng: f.lng, note: f.addr.split(',').slice(1, 3).join(',').trim() }); (pl.days[dk] = pl.days[dk] || []).push(id); });
    setFound(null); setQ(''); flash('Agregado al ' + fd(dk));
  };

  const nightLine = st.norway ? S.norway.map(n => NORC[n.id]) : [];
  const geoStops = stops.filter(x => x.lat != null);
  const stopKey = geoStops.map(x => x.id + x.lat + x.lng).join('|');
  const profile = st.norway ? 'car' : 'foot';
  useEffect(() => {
    let live = true; setRt(null);
    if (geoStops.length > 1) routeLegs(geoStops, profile).then(r => live && setRt(r)).catch(() => live && setRt({ err: true }));
    return () => { live = false; };
  }, [stopKey, profile]); // eslint-disable-line
  const route = rt && rt.geom ? rt.geom : geoStops.map(x => [x.lat, x.lng]);
  const legAt = i => { // tramo entre stops[i] y stops[i+1] (solo si ambos tienen coordenadas)
    if (!rt || !rt.legs) return null;
    const a = rt.ids.indexOf(stops[i].id), b = stops[i + 1] && rt.ids.indexOf(stops[i + 1].id);
    return a >= 0 && b === a + 1 ? rt.legs[a] : null;
  };
  const tot = rt && rt.legs ? rt.legs.reduce((s, l) => ({ d: s.d + l.d, t: s.t + l.t }), { d: 0, t: 0 }) : null;
  const lookNear = async cat => {
    if (!selP || selP.lat == null) return;
    setNear({ cat, at: selP.name, items: null });
    try { const items = await nearby(selP.lat, selP.lng, cat); setNear({ cat, at: selP.name, items }); }
    catch { setNear(null); flash('No se pudo buscar cerca, probá de nuevo'); }
  };
  const addNear = f => {
    mut(pl => { const id = 'o' + Date.now().toString(36); pl.custom.push({ id, name: f.name, lat: f.lat, lng: f.lng, note: [NEAR[near.cat].label, f.tip].filter(Boolean).join(' · ') }); (pl.days[dk] = pl.days[dk] || []).push(id); });
    flash(f.name + ' agregado al ' + fd(dk));
  };
  const exportKML = () => download('europa-2027-' + city.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '.kml', toKML(st, list, p, dks));

  return (
    <section>
      <a className="back" href="#ciudades">← Ciudades</a>
      <h2>{city}</h2>
      <p className="note">{fd(st.start)} → {fd(st.end)} · {st.nights} noches</p>
      <div className="list" style={{ margin: '10px 0 0' }}>
        <Row d="Dormís" t={st.place || 'Sin alojamiento'} x={st.notes} price={st.cost} status={st.status} red={st.status === 'pendiente'} onClick={() => edit('stay', st.id)} />
      </div>

      <div className="days">
        {dks.map((d, i) => <button key={d} type="button" className={d === dk ? 'on' : ''} onClick={() => { setDay(i); setSel(null); }}>{fd(d)}{(p.days[d] || []).length ? ' · ' + p.days[d].length : ''}</button>)}
      </div>

      <form className="search" onSubmit={search}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={'Buscar un lugar en ' + city} aria-label="Buscar lugar" />
        <button className="btn" type="submit" disabled={busy}>{busy ? '…' : 'Buscar'}</button>
      </form>
      {found && (
        <div className="list">
          {found.length ? found.map((f, i) => (
            <div className="it" key={i}><span className="n y">+</span><span><b>{f.name}</b><br /><span className="note">{f.addr}</span></span>
              <div className="acts"><button className="ib" type="button" onClick={() => addFound(f)}>Agregar al {fd(dk)}</button></div></div>
          )) : <p className="note">No encontré nada. Probá con otro nombre o marcalo en el mapa.</p>}
        </div>
      )}

      <div className={'map' + (pickMode ? ' picking' : '')}>
        <MapContainer center={bounds[0] || [48, 5]} zoom={13} scrollWheelZoom style={{ height: '100%' }}>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' maxZoom={19} className="tiles-dark" />
          <Fit bounds={bounds} k={st.id} />
          <Focus p={selP} />
          <Picker on={pickMode} pick={ll => { setPickMode(false); edit('own', null, { sid: st.id, day: dk, name: '', note: '', lat: ll.lat, lng: ll.lng }); }} />
          {nightLine.length > 1 && <Polyline positions={nightLine} pathOptions={{ color: '#6f84a6', weight: 3, dashArray: '8 8' }} />}
          {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#4f86d9', weight: 5 }} />}
          {near && near.items && near.items.map(f => <Marker key={f.id} position={[f.lat, f.lng]} icon={icon('near')} title={f.name} eventHandlers={{ click: () => addNear(f) }} />)}
          {geo.map(x => {
            const n = ids.indexOf(x.id);
            const cls = (x.kind === 'home' ? 'home' : n >= 0 ? 'day' : x.kind === 'own' ? 'own' : 'rec') + (sel === x.id ? ' sel' : '');
            return <Marker key={x.id} position={[x.lat, x.lng]} icon={icon(cls, n >= 0 ? String(n + 1) : '')} eventHandlers={{ click: () => setSel(x.id) }} title={x.name}>{(n >= 0 || x.kind === 'home' || sel === x.id) && <Tooltip permanent direction="right" offset={[12, 0]} className="lbl">{x.name}</Tooltip>}</Marker>;
          })}
        </MapContainer>
      </div>

      {selP ? (
        <div className="info">
          <div><b>{selP.name}</b>{selP.tip ? <><br /><span className="note">{selP.tip}</span></> : null}</div>
          <div className="acts">
            {selP.kind !== 'home' && (ids.includes(selP.id) ? <button className="btn g s" type="button" onClick={() => rm(selP.id)}>Quitar del día</button> : <button className="btn s" type="button" onClick={() => addTo(selP.id)}>Agregar al {fd(dk)}</button>)}
            <a className="btn g s" href={gmSearch(gmQuery(selP, st))} target="_blank" rel="noopener noreferrer">Ver en Google Maps</a>
            {selP.kind === 'own' && <button className="btn g s" type="button" onClick={() => delOwn(selP.id)}>Borrar lugar</button>}
          </div>
          {selP.lat != null && (
            <div>
              <span className="note">Cerca de acá:</span>
              <div className="chips">{Object.entries(NEAR).map(([k, v]) => <button key={k} type="button" className={near && near.cat === k && near.at === selP.name ? 'on' : ''} onClick={() => lookNear(k)}>{v.label}</button>)}</div>
            </div>
          )}
          {near && near.at === selP.name && (
            near.items == null ? <p className="note">Buscando…</p> : near.items.length ? (
              <div className="recs">
                {near.items.map(f => (
                  <div className="rec near" key={f.id}>
                    <a className="rt" href={gmSearch(f.lat + ',' + f.lng)} target="_blank" rel="noopener noreferrer"><b>{f.name}</b><span className="note">{fmtD(f.d)}{f.tip ? ' · ' + f.tip : ''}</span></a>
                    <button type="button" className="add" aria-label={'Agregar ' + f.name + ' al día'} onClick={() => addNear(f)}>+</button>
                  </div>
                ))}
              </div>
            ) : <p className="note">No encontré {NEAR[near.cat].label.toLowerCase()} con nombre a menos de 700 m.</p>
          )}
        </div>
      ) : <p className="note">{pickMode ? 'Tocá el mapa donde querés marcar el lugar.' : 'Azul: tu recorrido del día · celeste: recomendados · amarillo: tus lugares · naranja: donde dormís · violeta: lugares cercanos.'}</p>}

      <div className="acts">
        <button className={'btn ' + (pickMode ? '' : 'g')} type="button" onClick={() => setPickMode(!pickMode)}>{pickMode ? 'Cancelar marcado' : 'Marcar en el mapa'}</button>
        {!st.norway && <button className="btn g" type="button" onClick={() => edit('home', null, { sid: st.id, link: p.home ? p.home.join(', ') : '' })}>Ubicar alojamiento</button>}
      </div>

      <h3>Recorrido del {fd(dk)}</h3>
      <div className="list">
        {stops.length ? stops.map((x, i) => (
          <div key={x.id} className="stop">
          <div className="it"><span className="n">{i + 1}</span>
            <span><b>{x.name}</b>{x.tip ? <><br /><span className="note">{x.tip}</span></> : null}</span>
            <div className="acts">
              <button className="ib" type="button" aria-label="Subir" onClick={() => mv(i, -1)}>↑</button>
              <button className="ib" type="button" aria-label="Bajar" onClick={() => mv(i, 1)}>↓</button>
              <button className="ib" type="button" onClick={() => rm(x.id)}>Quitar</button>
              <a className="ib" href={gmSearch(gmQuery(x, st))} target="_blank" rel="noopener noreferrer">Maps</a>
            </div>
          </div>
          {stops[i + 1] && (() => { const l = legAt(i); return (
            <div className="leg">
              <span>↓ {l ? fmtD(l.d) + ' · ' + fmtT(l.t) + (st.norway ? ' en auto' : ' a pie') : rt && !rt.err && geoStops.length > 1 ? 'calculando…' : ''}</span>
              {!st.norway && <a href={gmLeg(x, stops[i + 1], 'transit')} target="_blank" rel="noopener noreferrer">En transporte</a>}
              <a href={gmLeg(x, stops[i + 1], st.norway ? 'driving' : 'walking')} target="_blank" rel="noopener noreferrer">{st.norway ? 'En auto' : 'Caminando'}</a>
            </div>
          ); })()}
          </div>
        )) : <p className="note">Todavía no hay lugares para este día. Buscalos, marcalos en el mapa o sumalos desde los recomendados.</p>}
      </div>
      {tot ? <p className="note">Total del día: <b>{fmtD(tot.d)}</b> · <b>{fmtT(tot.t)}</b> {st.norway ? 'de manejo' : 'caminando'} (sin contar paradas)</p> : null}
      {rt && rt.err ? <p className="note">No se pudieron calcular las distancias ahora; probá más tarde.</p> : null}
      <div className="acts">
        {stops.length ? <a className="btn" href={gmDir(stops, st)} target="_blank" rel="noopener noreferrer">Abrir el día en Google Maps</a> : null}
        <button className="btn g" type="button" onClick={exportKML}>Exportar a Google My Maps</button>
      </div>
      <details className="help"><summary>¿Cómo veo esto en Google Maps?</summary>
        <ol>
          <li>Tocá <b>Exportar a Google My Maps</b>: se descarga un archivo .kml con todos tus lugares de {city}, separados por día.</li>
          <li>Desde la compu entrá a <a href="https://www.google.com/mymaps" target="_blank" rel="noopener noreferrer">google.com/mymaps</a> → <b>Crear un mapa</b> → <b>Importar</b> y elegí el archivo.</li>
          <li>En el celular abrí Google Maps → <b>Guardados</b> → <b>Mapas</b>: ahí aparece, con indicaciones, transporte y lugares cercanos.</li>
        </ol>
      </details>

      <h3>Notas del {fd(dk)}</h3>
      <textarea key={'d' + st.id + dk} className="nt" defaultValue={p.dayNotes[dk] || ''} placeholder="Horarios, reservas, ideas para este día" onBlur={e => e.target.value !== (p.dayNotes[dk] || '') && mut(pl => { pl.dayNotes[dk] = e.target.value; })} />

      <h3>Recomendados</h3>
      <div className="recs">
        {list.filter(x => x.kind !== 'home').map(x => {
          const n = ids.indexOf(x.id);
          return (
            <div className={'rec' + (n >= 0 ? ' on' : '') + (x.kind === 'own' ? ' own' : '')} key={x.id}>
              <button type="button" className="rt" onClick={() => { if (x.lat == null) return; setSel(x.id); document.querySelector('.map')?.scrollIntoView({ block: 'center' }); }}>
                <b>{n >= 0 ? <span className="badge">{n + 1}</span> : null}{x.name}</b>
                {x.tip ? <span className="note">{x.tip}</span> : null}
              </button>
              <button type="button" className={'add' + (n >= 0 ? ' on' : '')} aria-label={n >= 0 ? 'Quitar del día' : 'Agregar al día'} onClick={() => (n >= 0 ? rm(x.id) : addTo(x.id))}>
                {n >= 0 ? '✓' : '+'}
              </button>
            </div>
          );
        })}
      </div>
      <p className="note">Tocá un lugar para verlo en el mapa · + lo suma al {fd(dk)}.</p>

      <h3>Notas de {city}</h3>
      <textarea key={'c' + st.id} className="nt" defaultValue={p.notes} placeholder="Lo que quieras recordar de esta ciudad" onBlur={e => e.target.value !== p.notes && mut(pl => { pl.notes = e.target.value; })} />

      <h3>Gastos en {city}</h3>
      <div className="list">
        {exs.length ? exs.map(e => <Row key={e.id} d={fd(e.date)} t={e.desc} x={e.cat} price={e.price} status={e.status} red onClick={() => edit('ext', e.id)} />) : <p className="note">Sin gastos cargados todavía.</p>}
      </div>
      <button className="btn" type="button" onClick={() => edit('ext', null, { city: st.id, date: dk })}>Sumar gasto en {city}</button>
    </section>
  );
}
