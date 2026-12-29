import { wedding } from '../config';
import { T } from '../i18n';
import { useCountdown } from '../hooks';
import Spray from './Spray';

const pad = (n) => String(n).padStart(2, '0');

export default function DateSection({ t }) {
  const c = useCountdown(wedding.eventISO);
  const { year, month, day, days } = wedding.calendar;
  const blanks = new Date(year, month, 1).getDay();
  const gcal =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(T.en.title + ' wedding')}` +
    `&dates=${wedding.calendarLink.start}/${wedding.calendarLink.end}` +
    `&location=${encodeURIComponent(wedding.calendarLocation)}`;

  return (
    <section className="card" id="date">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.save}</p>
      <h2 className="hd">{t.count_title}</h2>
      <div className="count">
        <div><b>{pad(c.d)}</b><span>{t.days}</span></div>
        <div><b>{pad(c.h)}</b><span>{t.hours}</span></div>
        <div><b>{pad(c.m)}</b><span>{t.mins}</span></div>
        <div><b>{pad(c.s)}</b><span>{t.secs}</span></div>
      </div>
      <div className="cal">
        <h3>{t.month}</h3>
        <div className="grid">
          {t.dow.map((x, i) => <div className="dow" key={'w' + i}>{x}</div>)}
          {Array.from({ length: blanks }, (_, i) => <div key={'b' + i} />)}
          {Array.from({ length: days }, (_, i) => (
            <div key={i} className={`d${i + 1 === day ? ' me' : ''}`}>{i + 1}</div>
          ))}
        </div>
      </div>
      <ul className="sched">
        {t.sched.map((r, i) => (
          <li key={i}>
            <time>{r[0]}</time>
            <strong>{r[1]}</strong>
            <small>{r[2]}</small>
          </li>
        ))}
      </ul>
      <div className="btns">
        <a className="btn" href={gcal} target="_blank" rel="noopener noreferrer">{t.add_cal}</a>
      </div>
    </section>
  );
}
