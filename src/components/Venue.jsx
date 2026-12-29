import { wedding } from '../config';
import Spray from './Spray';

export default function Venue({ t }) {
  const dir = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(wedding.mapsQuery);
  return (
    <section className="card venue" id="venue">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.where_eye}</p>
      <h2 className="hd">{t.where_title}</h2>
      <svg className="map" viewBox="0 0 300 120" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
        <path d="M20 104h260" />
        <path d="M60 104V58l90-36 90 36v46" />
        <path d="M48 62l102-42 102 42" />
        <path d="M150 22V10" />
        <circle cx="150" cy="8" r="2.5" />
        <path d="M92 104V72h20v32M130 104V72h20v32M168 104V72h20v32M206 104V72h20v32" />
        <path d="M92 72a10 10 0 0120 0M130 72a10 10 0 0120 0M168 72a10 10 0 0120 0M206 72a10 10 0 0120 0" />
        <path d="M6 104c10-14 22-14 28 0M266 104c10-14 22-14 28 0" strokeOpacity=".6" />
      </svg>
      <h3>{t.venue_name}</h3>
      <p>{t.venue_addr}</p>
      <div className="btns" style={{ marginTop: 18 }}>
        <a className="btn solid" href={dir} target="_blank" rel="noopener noreferrer">{t.directions}</a>
      </div>
    </section>
  );
}
