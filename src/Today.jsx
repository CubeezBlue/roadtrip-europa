import { useState } from 'react';
import { RECS, NORC } from './data.js';
import { fd, iso, addDays, stays, cityName, points, dayKeys, gmSearch, isOpen } from './lib.js';
import { Chip } from './ui.jsx';
import Weather, { cityCenter } from './Weather.jsx';
import Docs, { Booking } from './Docs.jsx';

const FIRST = '2027-05-11', LAST = '2027-06-11';
const allDays = () => { const a = []; for (let d = FIRST; d <= LAST; d = addDays(d, 1)) a.push(d); return a; };

export default function Today({ S, user, update, flash }) {
  const real = iso(new Date());
  const inTrip = real >= FIRST && real <= LAST;
  const [pick, setPick] = useState('2027-05-12');
  const d = inTrip ? real : pick;
  const st = stays(S).find(s => s.start <= d && d < s.end);
  const legs = S.legs.filter(l => l.date === d);
  const pl = st && S.places[st.id];
  const list = st ? points(S, st, RECS) : [];
  const byId = Object.fromEntries(list.map(x => [x.id, x]));
  const plan = st && pl ? (pl.days[d] || []).map(id => byId[id]).filter(Boolean) : [];
  const night = st && st.norway ? S.norway.find(n => n.date === d) : null;
  const c = st ? cityCenter(S, st, RECS, NORC, d) : null;
  const dayNote = pl && pl.dayNotes[d];

  return (
    <div className="today">
      <div className="th">
        <h2>{inTrip ? 'Hoy' : 'Así se va a ver cada día'}</h2>
        {!inTrip && (
          <select value={pick} onChange={e => setPick(e.target.value)} aria-label="Elegir día del viaje">
            {allDays().map(x => <option key={x} value={x}>{fd(x)}</option>)}
          </select>
        )}
      </div>
      <p className="where">{fd(d)} · {st ? <a href={'#c-' + st.id}>{cityName(st)}</a> : d === FIRST ? 'Vuelo a Madrid' : 'Vuelta a casa'}</p>

      {c && <Weather lat={c[0]} lng={c[1]} days={[d]} title="" strict />}

      {legs.length ? <>
        <h3>Traslados</h3>
        <div className="list">{legs.map(l => (
          <div className="tcard" key={l.id}>
            <div className="tl"><b>{l.route}</b><Chip s={l.status} /></div>
            <span className="note">{[l.mode, l.detail].filter(Boolean).join(' · ')}</span>
            <Booking item={l} gmLink={gmSearch(l.address || '')} />
            <Docs S={S} owner={'leg:' + l.id} user={user} update={update} flash={flash} compact />
            {isOpen(l.status) && <span className="warn">Todavía no está comprado</span>}
          </div>
        ))}</div>
      </> : null}

      <h3>Plan del día</h3>
      {plan.length ? <ol className="plan">{plan.map(x => <li key={x.id}>{x.name}</li>)}</ol> : <p className="note">{st ? 'Sin lugares planeados.' : ''} {st && <a href={'#c-' + st.id}>Armar el día</a>}</p>}
      {dayNote ? <p className="dnote">{dayNote}</p> : null}

      {st && (
        <>
          <h3>Esta noche dormís en</h3>
          <div className="tcard">
            <div className="tl"><b>{night ? night.place + ' · ' + night.via : st.place || 'Sin alojamiento'}</b><Chip s={night ? night.status : st.status} /></div>
            {!night && <Booking item={st} gmLink={gmSearch(st.address || '')} />}
            {!night && <Docs S={S} owner={'stay:' + st.id} user={user} update={update} flash={flash} compact />}
            {night && night.notes ? <span className="note">{night.notes}</span> : null}
          </div>
        </>
      )}
      {st && !dayKeys(st).includes(d) && <p className="note">Hoy dejás {cityName(st)}.</p>}
    </div>
  );
}
