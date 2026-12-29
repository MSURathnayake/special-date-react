import { useEffect, useState } from 'react';
import { api, backendEnabled } from '../api';
import Spray from './Spray';

/**
 * Guest book. With a backend it shows the approved wishes from the Google Sheet ("Wishes" tab:
 * set Approved to FALSE to hide one). In demo mode it shows the sample wishes from i18n.js.
 */
export default function Wishes({ t, userWishes }) {
  const [remote, setRemote] = useState([]);

  useEffect(() => {
    if (!backendEnabled) return undefined;
    let off = false;
    api.wishes().then((w) => !off && setRemote(w)).catch(() => {});
    return () => {
      off = true;
    };
  }, []);

  const list = [
    ...userWishes.map((w) => [w.wish, w.name]),
    ...(backendEnabled ? remote.map((w) => [w.wish, w.name]) : t.wishes),
  ];

  return (
    <section className="card" id="wishes">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.wish_eye}</p>
      <h2 className="hd">{t.wish_title}</h2>
      <ul className="wishes">
        {list.map((w, i) => (
          <li key={i}>
            <q>{w[0]}</q>
            <cite>{w[1]}</cite>
          </li>
        ))}
      </ul>
    </section>
  );
}
