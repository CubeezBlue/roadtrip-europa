import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, cloud, load, saveNow, flushPending } from './store.js';
import { DEPART, pd, fd, money, totals, cityName, isOpen } from './lib.js';
import City from './City.jsx';
import Sheet from './Sheet.jsx';
import { Row } from './ui.jsx';
import Today from './Today.jsx';
import Checklist from './Checklist.jsx';
import { fmtCur } from './fx.js';
import { saveAllOffline } from './docs.js';

const IMG = { 'Madrid': 'madrid', 'Málaga': 'malaga', 'Florencia': 'florencia', 'Roma': 'roma', 'Noruega': 'noruega', 'Ámsterdam': 'amsterdam', 'París': 'paris', 'Manchester': 'manchester', 'Londres': 'londres' };
const TABS = [['resumen', 'Resumen'], ['ciudades', 'Ciudades'], ['traslados', 'Traslados'], ['noruega', 'Noruega'], ['plata', 'Plata']];

function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => { const f = () => { setH(location.hash.slice(1)); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return [h, v => { location.hash = v; }];
}

function Login() {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [mode, setMode] = useState('pass'); // pass | link
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const enter = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    setBusy(false);
    if (error) setErr(/invalid/i.test(error.message) ? 'Mail o contraseña incorrectos. Si todavía no creaste tu contraseña, entrá con link y creala en Plata → Seguridad.' : error.message);
  };
  const link = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: location.origin } });
    setBusy(false);
    if (error) setErr(error.message); else setSent(true);
  };
  return (
    <div className="login wrap">
      <h1>Europa 2027</h1>
      {mode === 'pass' ? (
        <form onSubmit={enter}>
          <label htmlFor="em">Tu mail</label>
          <input id="em" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" />
          <label htmlFor="pw">Contraseña</label>
          <input id="pw" type="password" required value={pass} onChange={e => setPass(e.target.value)} autoComplete="current-password" />
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
          {err && <p className="err">{err}</p>}
          <button className="linkb" type="button" onClick={() => { setMode('link'); setErr(''); }}>¿Primera vez o te olvidaste la contraseña? Entrar con link por mail</button>
        </form>
      ) : sent ? (
        <div>
          <p>Te mandamos un link a <b>{email}</b>. Abrilo en el navegador (Safari o Chrome). Una vez adentro, andá a <b>Plata → Seguridad</b> y creá tu contraseña.</p>
          <p className="note">En el iPhone, la app instalada en la pantalla de inicio no comparte la sesión con Safari: ahí entrá siempre con mail y contraseña.</p>
          <button className="linkb" type="button" onClick={() => { setMode('pass'); setSent(false); }}>Volver a entrar con contraseña</button>
        </div>
      ) : (
        <form onSubmit={link}>
          <label htmlFor="em2">Tu mail</label>
          <input id="em2" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Mandarme un link'}</button>
          {err && <p className="err">{err}</p>}
          <button className="linkb" type="button" onClick={() => { setMode('pass'); setErr(''); }}>Volver a entrar con contraseña</button>
        </form>
      )}
    </div>
  );
}

function Security({ user, flash }) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async e => {
    e.preventDefault();
    if (p1.length < 8) return flash('Usá al menos 8 caracteres');
    if (p1 !== p2) return flash('Las contraseñas no coinciden');
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) flash('No se pudo guardar: ' + error.message); else { setP1(''); setP2(''); flash('Contraseña guardada. Ya podés entrar con ella desde la app del celular.'); }
  };
  return (
    <form className="sec" onSubmit={save}>
      <h3>Seguridad</h3>
      <p className="note">Entrás como <b>{user.email}</b>. Creá o cambiá tu contraseña para entrar desde la app instalada en el celular.</p>
      <input type="email" value={user.email} autoComplete="username" readOnly hidden />
      <input type="password" placeholder="Nueva contraseña (mín. 8)" autoComplete="new-password" value={p1} onChange={e => setP1(e.target.value)} aria-label="Nueva contraseña" />
      <input type="password" placeholder="Repetila" autoComplete="new-password" value={p2} onChange={e => setP2(e.target.value)} aria-label="Repetir contraseña" />
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar contraseña'}</button>
    </form>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!cloud);
  const [S, setS] = useState(null);
  const [status, setStatus] = useState('');
  const [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState('');
  const [hash, go] = useHash();
  const timer = useRef(null);

  useEffect(() => {
    if (!cloud) return;
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user || null); setAuthReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user || null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || (cloud && !user)) return;
    load(user).then(({ data, offline }) => { setS(data); if (offline) setStatus('pending'); }).catch(e => { setStatus('error'); setToast('No se pudieron cargar los datos: ' + e.message); });
  }, [authReady, user]);

  const flash = useCallback(t => { setToast(t); clearTimeout(flash.h); flash.h = setTimeout(() => setToast(''), 2600); }, []);

  // Cambia el estado y lo guarda (agrupa cambios rápidos en un solo guardado).
  const update = useCallback(fn => {
    setS(prev => {
      const next = structuredClone(prev); fn(next);
      clearTimeout(timer.current); setStatus('saving');
      timer.current = setTimeout(() => saveNow(next, user).then(r => setStatus(r === 'pending' ? 'pending' : 'ok')).catch(e => { setStatus('error'); flash('No se pudo guardar: ' + e.message); }), 700);
      return next;
    });
  }, [user, flash]);

  useEffect(() => {
    const on = () => flushPending(user).then(r => { if (r === 'ok') { setStatus('ok'); flash('Cambios sincronizados'); } });
    addEventListener('online', on);
    const t = setInterval(() => navigator.onLine && on(), 60000);
    return () => { removeEventListener('online', on); clearInterval(t); };
  }, [user, flash]);

  if (!authReady) return <div className="wrap pad">Cargando…</div>;
  if (cloud && !user) return <Login />;
  if (!S) return (
    <div className="wrap pad">
      {status === 'error' ? <>
        <h2>No se pudo cargar el viaje</h2>
        <p className="note">{toast}</p>
        <div className="acts"><button className="btn" type="button" onClick={() => location.reload()}>Reintentar</button><button className="btn g" type="button" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button></div>
      </> : 'Cargando tu viaje…'}
    </div>
  );

  const T = totals(S);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.round((pd(DEPART) - today) / 864e5);
  const cm = hash.match(/^c-(s\d+)$/);
  const cityStay = cm && T.st.find(s => s.id === cm[1]);
  const tab = cityStay ? 'ciudades' : TABS.some(t => t[0] === hash) ? hash : 'resumen';
  const edit = (kind, id, preset) => setSheet({ kind, id, preset });
  const cn = id => { const s = T.st.find(x => x.id === id); return s ? cityName(s) : ''; };

  return (
    <>
      <header style={{ backgroundImage: 'linear-gradient(180deg, rgba(8,14,26,.55) 0%, rgba(8,14,26,.35) 40%, rgba(19,41,75,.92) 100%), url(/img/' + (cityStay ? IMG[cityName(cityStay)] : 'portada') + '.webp)' }} className={cityStay ? 'hc' : ''}>
        <div className="wrap">
          <small>Europa 2027 · Nico {status === 'saving' ? '· guardando…' : status === 'pending' ? '· sin conexión, se sincroniza después' : status === 'error' ? '· sin guardar' : ''}</small>
          <div className="count">{days > 0 ? days + ' días' : days === 0 ? '¡Hoy!' : 'En viaje'}</div>
          <div className="sub">11 may → 11 jun · {T.nights} noches · {T.st.length} paradas</div>
          <div className="strip">
            {T.st.map(s => <a key={s.id} href={'#c-' + s.id} className={s.status === 'pendiente' ? 'p' : ''} style={{ flexGrow: s.nights }}><b>{s.city}</b><span>{fd(s.start).replace(/^\S+ /, '')} · {s.nights} n.</span></a>)}
          </div>
        </div>
      </header>

      <main className="wrap">
        {cityStay ? <City S={S} st={cityStay} update={update} edit={edit} flash={flash} user={user} /> : null}

        {!cityStay && tab === 'resumen' && (
          <>
          <Today S={S} user={user} update={update} flash={flash} />
          <section>
            <h2>Presupuesto de transporte y hospedaje</h2>
            <div className="bar"><i style={{ width: Math.min(100, T.spent / T.fund * 100) + '%' }} /></div>
            <p className="note">{money(T.spent)} de {money(T.fund)} usados</p>
            <div className="kpis">
              <div className="kpi"><b>{money(Math.round(T.fund))}</b><span>Fondo</span></div>
              <div className="kpi g"><b>{money(Math.round(T.spent))}</b><span>Gastado</span></div>
              <div className={'kpi m' + (T.margin < 0 ? ' neg' : '')}><b>{money(Math.round(T.margin))}</b><span>Margen</span></div>
            </div>
            {T.pendLodg ? <p className="note">Alojamiento pendiente estimado: {money(T.pendLodg)} → te quedarían {money(Math.round(T.margin - T.pendLodg))} para lo que falta.</p> : null}
            <h2>Falta resolver</h2>
            <div className="list">
              {T.st.filter(s => s.status === 'pendiente').map(s => <Row key={s.id} d={fd(s.start)} t={'Alojamiento ' + s.city} x={s.nights + ' noches'} price={s.price} status={s.status} red onClick={() => edit('stay', s.id)} />)}
              {S.legs.filter(l => isOpen(l.status)).map(l => <Row key={l.id} d={fd(l.date)} t={l.route} x={[l.mode, l.detail].filter(Boolean).join(' · ')} price={l.price} status={l.status} red onClick={() => edit('leg', l.id)} />)}
            </div>
          </section>
          <Checklist S={S} update={update} />
          </>
        )}

        {!cityStay && tab === 'ciudades' && (
          <section>
            <h2>Ciudades</h2>
            <p className="note">Tocá una ciudad para ver su mapa, armar los días, anotar y sumar gastos.</p>
            <div className="list">
              {T.st.map(s => {
                const n = Object.values(S.places[s.id]?.days || {}).reduce((t, a) => t + a.length, 0);
                return <Row key={s.id} d={<>{fd(s.start)}<br />{s.nights} n.</>} t={s.city} x={[s.place || 'Falta alojamiento', n ? n + ' lugares planeados' : ''].filter(Boolean).join(' · ')} price={s.cost} status={s.status} red={s.status === 'pendiente'} onClick={() => go('c-' + s.id)} />;
              })}
            </div>
            <p className="note">Total alojamiento: <b>{money(Math.round(T.lodging * 100) / 100)}</b></p>
          </section>
        )}

        {!cityStay && tab === 'traslados' && (
          <section>
            <h2>Traslados</h2>
            <div className="list">
              {[...S.legs].sort((a, b) => a.date.localeCompare(b.date)).map(l => <Row key={l.id} d={fd(l.date)} t={l.route} x={[l.mode, l.detail, l.code && 'Código ' + l.code, l.notes].filter(Boolean).join(' · ')} price={l.price} status={l.status} red={isOpen(l.status)} onClick={() => edit('leg', l.id)} />)}
            </div>
          </section>
        )}

        {!cityStay && tab === 'noruega' && (
          <section>
            <h2>Roadtrip Noruega</h2>
            <p className="note">7 noches · {money(Math.round(S.norway.reduce((t, n) => t + (n.price || 0), 0) * 100) / 100)} de alojamiento · auto eléctrico Hertz</p>
            <p><a className="btn" href="#c-s5">Mapa y recorridos del roadtrip</a></p>
            <div className="list">
              {S.norway.map(n => <Row key={n.id} d={fd(n.date)} t={<>{n.place} <span className="note">{n.via}</span></>} x={[n.route, n.drive, n.notes].filter(Boolean).join(' · ')} price={n.price} status={n.status} onClick={() => edit('nor', n.id)} />)}
            </div>
          </section>
        )}

        {!cityStay && tab === 'plata' && (
          <section>
            <h2>Plata</h2>
            <div className="kpis">
              <div className="kpi"><b>{money(S.alla)}</b><span>Para gastar allá</span></div>
              <div className="kpi g"><b>{money(Math.round(T.extra))}</b><span>Gastado allá</span></div>
              <div className={'kpi m' + (S.alla - T.extra < 0 ? ' neg' : '')}><b>{money(Math.round((S.alla - T.extra) / T.nights))}</b><span>Por día que queda</span></div>
            </div>
            <div className="acts"><button className="btn" type="button" onClick={() => edit('ext')}>Sumar gasto</button><button className="btn g" type="button" onClick={() => edit('cfg')}>Ajustes</button></div>
            <h3>Gastos del viaje</h3>
            <div className="list">
              {S.extras.length ? [...S.extras].sort((a, b) => b.date.localeCompare(a.date)).map(e => <Row key={e.id} d={fd(e.date)} t={e.desc} x={[e.cur && e.cur !== 'USD' ? fmtCur(e.amt, e.cur) : '', e.cat, cn(e.city)].filter(Boolean).join(' · ')} price={e.price} status={e.status} red onClick={() => edit('ext', e.id)} />) : <p className="note">Todavía no cargaste gastos de allá.</p>}
            </div>
            <h3>Ahorros</h3>
            <div className="list">{S.savings.map(m => <Row key={m.id} d="" t={m.m} price={m.a} onClick={() => edit('sav', m.id)} />)}</div>
            <p className="note">Fondo: <b>{money(T.fund)}</b> · Alojamiento {money(Math.round(T.lodging))} · Traslados {money(Math.round(T.trans))}</p>
            <h3>Sin internet</h3>
            <p className="note">La app y tus datos ya funcionan sin conexión. Los mapas solo muestran las zonas que ya abriste. Para tener todos los archivos de reservas en este dispositivo:</p>
            <p><button className="btn g" type="button" onClick={() => { flash('Bajando archivos…'); saveAllOffline(S.docs || []).then(n => flash(n + ' de ' + (S.docs || []).length + ' archivos guardados en este dispositivo')); }}>Guardar documentos para usar sin internet</button></p>
            {cloud && user ? <Security user={user} flash={flash} /> : null}
            {cloud ? <p><button className="btn g" type="button" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button></p> : <p className="note">Modo local: los datos se guardan solo en este navegador hasta conectar Supabase.</p>}
          </section>
        )}
      </main>

      <nav>
        <div className="wrap">
          {TABS.map(([k, l]) => <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => go(k)}>{l}</button>)}
        </div>
      </nav>

      {sheet && <Sheet S={S} {...sheet} update={update} close={() => setSheet(null)} flash={flash} user={user} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
