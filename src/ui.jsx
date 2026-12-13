import { ST, money } from './lib.js';

export const Chip = ({ s }) => <span className={'chip ' + s}>{ST[s] || s}</span>;
export function Row({ d, t, x, price, status, red, onClick }) {
  return (
    <button className="row" type="button" onClick={onClick}>
      <span className="d">{d}</span>
      <span><span className="t">{t}</span>{x ? <><br /><span className="x">{x}</span></> : null}</span>
      <span className="r"><b className={red ? 'g' : ''}>{money(price)}</b>{status ? <Chip s={status} /> : null}</span>
    </button>
  );
}

