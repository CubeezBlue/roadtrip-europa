import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { RECS, NORC } from './data.js';
import { fd, cityName, dayKeys, points, emptyPlace, gmSearch, gmQuery, gmDir, parseCoords } from './lib.js';
import { Row } from './ui.jsx';
import Weather, { cityCenter } from './Weather.jsx';
import Docs, { Booking } from './Docs.jsx';
import { CUR_BY_CITY, fmtCur } from './fx.js';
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

export default function City({ S, st, update, edit, flash, user }) {
  const [day, setDay] = useState(0);
  const [sel, setSel] = useState(null);
  const [pickMode, setPickMode] = useState(false);
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [busy, setBusy] = useState(false);
  const [rt, setRt] = useState(null);
  const [near, setNear] = useState(null);
  const [homeUI, setHomeUI] = useState(false);
  const [hq, setHq] = useState('');
  const [hFound, setHFound] = useState(null);
  const [hLink, setHLink] = useState('');
  useEffect(() => { setDay(0); setSel(null); setFound(null); setQ(''); setNear(null); setHomeUI(false); setHFound(null); setHq(''); setHLink(''); }, [st.id]);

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
  const H = (id, name, c, verb) => ({ id, name, lat: c[0], lng: c[1], kind: 'home', verb });
  let startH = null, endH = null;
  if (st.norway) {
    const idx = S.norway.findIndex(n => n.date === dk), prev = S.norway[idx - 1];
    startH = prev ? H('H:s', prev.place, NORC[prev.id], 'Salís de') : H('H:s', 'Aeropuerto de Bergen', [60.2934, 5.2181], 'Salís del');
    if (idx >= 0) endH = H('H:e', S.norway[idx].place, NORC[S.norway[idx].id], 'Dormís en');
  } else if (p.home && stops.length) {
    const nm = st.place || 'tu alojamiento';
    if (p.fromHome !== false) startH = H('H:s', nm, p.home, 'Salís de');
    if (p.toHome !== false) endH = H('H:e', nm, p.home, 'Volvés a');
  }
  const path = [startH, ...stops, endH].filter(Boolean);
  const geoStops = path.filter(x => x.lat != null);
  const stopKey = geoStops.map(x => x.id + x.lat + x.lng).join('|');
  const profile = st.norway ? 'car' : 'foot';
  useEffect(() => {
    let live = true; setRt(null);
    if (geoStops.length > 1) routeLegs(geoStops, profile).then(r => live && setRt(r)).catch(() => live && setRt({ err: true }));
    return () => { live = false; };
  }, [stopKey, profile]); // eslint-disable-line
  const route = rt && rt.geom ? rt.geom : geoStops.map(x => [x.lat, x.lng]);
  const legAt = i => { // tramo entre path[i] y path[i+1] (solo si ambos tienen coordenadas)
    if (!rt || !rt.legs) return null;
    const a = rt.ids.indexOf(path[i].id), b = path[i + 1] && rt.ids.indexOf(path[i + 1].id);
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
  const setHome = (c, label) => { mut(pl => { pl.home = c; }); setHomeUI(false); setHFound(null); flash('Alojamiento ubicado' + (label ? ': ' + label : '')); };
  const searchHome = async e => {
    e.preventDefault(); if (!hq.trim()) return;
    setHFound([]); 
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=es&q=' + encodeURIComponent(hq + ', ' + city));
      const js = await r.json();
      setHFound(js.map(x => ({ name: x.name || x.display_name.split(',')[0], addr: x.display_name, lat: +x.lat, lng: +x.lon })));
      if (!js.length) flash('No lo encontré. Probá con la dirección (calle y número).');
    } catch { setHFound(null); flash('No se pudo buscar, probá de nuevo'); }
  };
  const exportKML = () => download('europa-2027-' + city.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '.kml', toKML(st, list, p, dks));

  return (
    <section>
      <a className="back" href="#ciudades">← Ciudades</a>
      <h2>{city}</h2>
      <p className="note">{fd(st.start)} → {fd(st.end)} · {st.nights} noches</p>
      <div className="list" style={{ margin: '10px 0 0' }}>
        <Row d="Dormís" t={st.place || 'Sin alojamiento'} x={st.notes} price={st.cost} status={st.status} red={st.status === 'pendiente'} onClick={() => edit(st.norway ? 'stay' : 'stay', st.id)} />
      </div>
      {!st.norway && (
        <div className="bk">
          <Booking item={st} gmLink={p.home ? gmSearch(p.home.join(',')) : gmSearch((st.address || '') + ', ' + city)} />
          <Docs S={S} owner={'stay:' + st.id} user={user} update={update} flash={flash} compact />
          {!st.address && !st.code && !(S.docs || []).some(d => d.owner === 'stay:' + st.id) ? <button type="button" className="linkb" onClick={() => edit('stay', st.id)}>Cargar dirección, check-in, código y la reserva en PDF</button> : null}
        </div>
      )}
      {(() => { const c0 = cityCenter(S, st, RECS, NORC, dk); return c0 ? <Weather lat={c0[0]} lng={c0[1]} days={dks} /> : null; })()}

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
          <Picker on={!!pickMode} pick={ll => { const m = pickMode; setPickMode(false); if (m === 'home') setHome([+ll.lat.toFixed(6), +ll.lng.toFixed(6)]); else edit('own', null, { sid: st.id, day: dk, name: '', note: '', lat: ll.lat, lng: ll.lng }); }} />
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
      ) : <p className="note">{pickMode === 'home' ? 'Tocá el mapa justo donde está tu alojamiento.' : pickMode ? 'Tocá el mapa donde querés marcar el lugar.' : 'Azul: tu recorrido del día · celeste: recomendados · amarillo: tus lugares · naranja: donde dormís · violeta: lugares cercanos.'}</p>}

      <div className="acts">
        <button className={'btn ' + (pickMode === 'own' ? '' : 'g')} type="button" onClick={() => setPickMode(pickMode === 'own' ? false : 'own')}>{pickMode === 'own' ? 'Cancelar marcado' : 'Marcar lugar en el mapa'}</button>
        {!st.norway && <button className={'btn ' + (p.home ? 'g' : '')} type="button" onClick={() => { setHomeUI(!homeUI); if (!hq) setHq(/^(airbnb|booking|hostel)/i.test(st.place || '') ? '' : st.place || ''); }}>{p.home ? 'Cambiar ubicación del alojamiento' : 'Ubicar mi alojamiento'}</button>}
      </div>
      {homeUI && !st.norway && (
        <div className="info homep">
          <b>Ubicación de tu alojamiento en {city}</b>
          <form className="search" onSubmit={searchHome}>
            <input value={hq} onChange={e => setHq(e.target.value)} placeholder="Nombre o dirección (calle y número)" aria-label="Buscar alojamiento" />
            <button className="btn" type="submit">Buscar</button>
          </form>
          {hFound && hFound.length ? (
            <div className="recs">{hFound.map((f, i) => (
              <div className="rec" key={i}><button type="button" className="rt" onClick={() => setHome([f.lat, f.lng], f.name)}><b>{f.name}</b><span className="note">{f.addr}</span></button>
                <button type="button" className="add" aria-label={'Usar ' + f.name} onClick={() => setHome([f.lat, f.lng], f.name)}>✓</button></div>
            ))}</div>
          ) : null}
          <div className="acts">
            <button className={'btn s ' + (pickMode === 'home' ? '' : 'g')} type="button" onClick={() => { setPickMode(pickMode === 'home' ? false : 'home'); document.querySelector('.map')?.scrollIntoView({ block: 'center' }); }}>{pickMode === 'home' ? 'Cancelar' : 'Tocar en el mapa'}</button>
          </div>
          <form className="search" onSubmit={e => { e.preventDefault(); const c2 = parseCoords(hLink); if (!c2) return flash('No encontré coordenadas. Pegá algo como 41.89, 12.49'); setHome(c2); }}>
            <input value={hLink} onChange={e => setHLink(e.target.value)} placeholder="o pegá coordenadas / link de Google Maps" aria-label="Coordenadas del alojamiento" />
            <button className="btn g" type="submit">Usar</button>
          </form>
          <p className="note">Tip: en Airbnb y Booking la dirección exacta aparece en la reserva confirmada. En Google Maps mantené apretado el lugar para copiar sus coordenadas.</p>
        </div>
      )}

      <h3>Recorrido del {fd(dk)}</h3>
      {!st.norway && (p.home ? (
        <div className="toggles">
          <label><input type="checkbox" checked={p.fromHome !== false} onChange={e => mut(pl => { pl.fromHome = e.target.checked; })} /> Arrancar desde el alojamiento</label>
          <label><input type="checkbox" checked={p.toHome !== false} onChange={e => mut(pl => { pl.toHome = e.target.checked; })} /> Volver al alojamiento</label>
        </div>
      ) : <p className="note">Ubicá tu alojamiento para que cada día arranque y termine ahí.</p>)}
      <div className="list">
        {path.length ? path.map((x, i) => {
          const sn = stops.indexOf(x);
          const leg = path[i + 1] && (() => { const l = legAt(i); return (
            <div className="leg">
              <span>↓ {l ? fmtD(l.d) + ' · ' + fmtT(l.t) + (st.norway ? ' en auto' : ' a pie') : rt && !rt.err && geoStops.length > 1 ? 'calculando…' : ''}</span>
              {!st.norway && <a href={gmLeg(x, path[i + 1], 'transit')} target="_blank" rel="noopener noreferrer">En transporte</a>}
              <a href={gmLeg(x, path[i + 1], st.norway ? 'driving' : 'walking')} target="_blank" rel="noopener noreferrer">{st.norway ? 'En auto' : 'Caminando'}</a>
            </div>); })();
          if (x.kind === 'home') return (
            <div key={x.id} className="stop"><div className="hrow"><span className="hic" aria-hidden="true" /><span>{x.verb} <b>{x.name}</b></span></div>{leg}</div>
          );
          return (
            <div key={x.id} className="stop">
              <div className="it"><span className="n">{sn + 1}</span>
                <span><b>{x.name}</b>{x.tip ? <><br /><span className="note">{x.tip}</span></> : null}</span>
                <div className="acts">
                  <button className="ib" type="button" aria-label="Subir" onClick={() => mv(sn, -1)}>↑</button>
                  <button className="ib" type="button" aria-label="Bajar" onClick={() => mv(sn, 1)}>↓</button>
                  <button className="ib" type="button" onClick={() => rm(x.id)}>Quitar</button>
                  <a className="ib" href={gmSearch(gmQuery(x, st))} target="_blank" rel="noopener noreferrer">Maps</a>
                </div>
              </div>
              {leg}
            </div>
          );
        }) : <p className="note">Todavía no hay lugares para este día. Buscalos, marcalos en el mapa o sumalos desde los recomendados.</p>}
        {st.norway && !stops.length ? <p className="note">Sumá miradores o paradas del camino y te calculo el recorrido del día.</p> : null}
      </div>
      {tot ? <p className="note">Total del día: <b>{fmtD(tot.d)}</b> · <b>{fmtT(tot.t)}</b> {st.norway ? 'de manejo' : 'caminando'} (sin contar paradas)</p> : null}
      {rt && rt.err ? <p className="note">No se pudieron calcular las distancias ahora; probá más tarde.</p> : null}
      <div className="acts">
        {path.length > 1 ? <a className="btn" href={gmDir(path, st)} target="_blank" rel="noopener noreferrer">Abrir el día en Google Maps</a> : null}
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
        {exs.length ? exs.map(e => <Row key={e.id} d={fd(e.date)} t={e.desc} x={[e.cur && e.cur !== 'USD' ? fmtCur(e.amt, e.cur) : '', e.cat].filter(Boolean).join(' · ')} price={e.price} status={e.status} red onClick={() => edit('ext', e.id)} />) : <p className="note">Sin gastos cargados todavía.</p>}
      </div>
      <button className="btn" type="button" onClick={() => edit('ext', null, { city: st.id, date: dk, cur: CUR_BY_CITY[city] || 'USD' })}>Sumar gasto en {city}</button>
    </section>
  );
}
