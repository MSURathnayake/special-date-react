import { useRef, useState } from 'react';
import { wedding } from '../config';
import Spray from './Spray';

export default function Home({ t, guest }) {
  // Tile photos live only in this browser. To ship fixed photos, set tilePhotos in config.js.
  const [photos, setPhotos] = useState(wedding.tilePhotos);
  const target = useRef(0);
  const fileRef = useRef(null);

  const pick = (i) => {
    target.current = i;
    fileRef.current.click();
  };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setPhotos((p) => p.map((x, i) => (i === target.current ? String(r.result) : x)));
    r.readAsDataURL(f);
  };

  return (
    <section className="card home" id="home">
      <Spray pos="tl" />
      <Spray pos="br" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="welcome" aria-live="polite">{guest ? t.welcome.replace('{n}', guest) : ''}</p>
      <h2 className="script title">{t.special}</h2>
      <div className="tiles" role="group" aria-label="Date">
        {wedding.dateTiles.map((n, i) => (
          <button
            key={i}
            type="button"
            className={`tile${photos[i] ? ' has' : ''}`}
            aria-label={['Day', 'Month', 'Year'][i]}
            onClick={() => pick(i)}
          >
            <span className="num">{n}</span>
            <span className="plus">{t.add_photo}</span>
            {photos[i] && <img src={photos[i]} alt="" />}
          </button>
        ))}
      </div>
      <input type="file" accept="image/*" hidden ref={fileRef} onChange={onFile} />
      <svg className="rings"><use href="#rings" /></svg>
      <h1 className="script couple">{t.cover_names}</h1>
      <p className="sm addr">{t.venue_short}</p>
      <p className="when">{t.date_long}</p>
      <p className="poruwa-line">{t.poruwa}</p>
      <p className="lead">{t.lead}</p>
      <svg className="orn b"><use href="#orn" /></svg>
    </section>
  );
}
