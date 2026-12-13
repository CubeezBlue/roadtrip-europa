import { useState } from 'react';
import { fd, iso, uid } from './lib.js';

export default function Checklist({ S, update }) {
  const [t, setT] = useState('');
  const [due, setDue] = useState('');
  const today = iso(new Date());
  const items = [...(S.checklist || [])].sort((a, b) => (a.done - b.done) || (a.due || '9999').localeCompare(b.due || '9999'));
  const left = items.filter(x => !x.done).length;
  const add = e => {
    e.preventDefault(); if (!t.trim()) return;
    update(s => { s.checklist.push({ id: uid('c'), text: t.trim(), due, done: false }); });
    setT(''); setDue('');
  };
  return (
    <section className="check">
      <h2>Antes de viajar <span className="note">({left} pendientes)</span></h2>
      <div className="list">
        {items.map(x => {
          const late = !x.done && x.due && x.due < today;
          return (
            <div className={'ck' + (x.done ? ' done' : '')} key={x.id}>
              <label>
                <input type="checkbox" checked={x.done} onChange={e => update(s => { s.checklist.find(y => y.id === x.id).done = e.target.checked; })} />
                <span>{x.text}{x.due ? <span className={'due' + (late ? ' late' : '')}>{late ? 'Vencido · ' : 'Hasta '}{fd(x.due)}</span> : null}</span>
              </label>
              <button type="button" className="ib" aria-label={'Borrar ' + x.text} onClick={() => update(s => { s.checklist = s.checklist.filter(y => y.id !== x.id); })}>✕</button>
            </div>
          );
        })}
      </div>
      <form className="search" onSubmit={add}>
        <input value={t} onChange={e => setT(e.target.value)} placeholder="Agregar algo para hacer" aria-label="Nueva tarea" />
        <input type="date" value={due} onChange={e => setDue(e.target.value)} aria-label="Fecha límite" style={{ flex: '0 0 150px' }} />
        <button className="btn" type="submit">+</button>
      </form>
    </section>
  );
}
