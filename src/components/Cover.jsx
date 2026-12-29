import { useEffect, useRef, useState } from 'react';
import Spray from './Spray';

/** Tap-to-open cover. The card slides up; onOpen runs on the tap (starts the music). */
export default function Cover({ t, onOpen }) {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    document.body.classList.toggle('locked', !gone);
    return () => document.body.classList.remove('locked');
  }, [gone]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    if (open) return;
    setOpen(true);
    onOpen();
    timer.current = setTimeout(() => {
      setGone(true);
      window.scrollTo(0, 0);
    }, 1100);
  };

  return (
    <div
      className={`cover${open ? ' open' : ''}${gone ? ' gone' : ''}`}
      role="button"
      tabIndex={0}
      aria-label="Tap to open the invitation"
      onClick={start}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          start();
        }
      }}
    >
      <div className="sheet">
        <Spray pos="tl" />
        <Spray pos="br" />
        <svg className="orn"><use href="#orn" /></svg>
        <div className="mid">
          <p className="sm">{t.cover_small}</p>
          <svg className="rings"><use href="#rings" /></svg>
          <p className="script">{t.cover_names}</p>
        </div>
        <div className="tap">{t.tap}</div>
      </div>
    </div>
  );
}
