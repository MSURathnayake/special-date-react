import { useCallback, useEffect, useRef, useState } from 'react';

export function useCountdown(targetISO) {
  const target = new Date(targetISO).getTime();
  const calc = () => {
    const s = Math.floor(Math.max(0, target - Date.now()) / 1000);
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  };
  const [v, setV] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setV(calc()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return v;
}

// Soft generated piano-like notes over four chords. Swap for a real audio file later if you like.
const CHORDS = [
  [261.63, 329.63, 392],
  [220, 261.63, 329.63],
  [174.61, 220, 261.63],
  [196, 246.94, 293.66],
];
const PATTERN = [0, 1, 2, 1, 0, 1, 2, 1];

function note(ac, out, f, v, len) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  const o2 = ac.createOscillator();
  const g2 = ac.createGain();
  const n = ac.currentTime;
  o.type = 'sine';
  o.frequency.value = f;
  o2.type = 'triangle';
  o2.frequency.value = f * 2;
  g2.gain.value = 0.12;
  g.gain.setValueAtTime(0, n);
  g.gain.linearRampToValueAtTime(v, n + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0008, n + len);
  o.connect(g);
  o2.connect(g2);
  g2.connect(g);
  g.connect(out);
  o.start(n);
  o2.start(n);
  o.stop(n + len + 0.1);
  o2.stop(n + len + 0.1);
}

export function useMusic() {
  const [playing, setPlaying] = useState(false);
  const r = useRef({ ac: null, out: null, timer: 0, step: 0 });

  const start = useCallback(() => {
    try {
      const s = r.current;
      if (!s.ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        s.ac = new AC();
        s.out = s.ac.createGain();
        s.out.gain.value = 0.5;
        const delay = s.ac.createDelay(1);
        delay.delayTime.value = 0.38;
        const fb = s.ac.createGain();
        fb.gain.value = 0.32;
        s.out.connect(s.ac.destination);
        s.out.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(s.ac.destination);
      }
      if (s.ac.state === 'suspended') s.ac.resume();
      clearInterval(s.timer);
      s.timer = setInterval(() => {
        const c = CHORDS[Math.floor(s.step / 8) % CHORDS.length];
        const k = s.step % 8;
        note(s.ac, s.out, c[PATTERN[k]] * (k === 0 ? 0.5 : 1), 0.22, 2.2);
        if (k === 0) note(s.ac, s.out, c[0] * 0.25, 0.16, 4);
        s.step++;
      }, 600);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, []);

  const stop = useCallback(() => {
    clearInterval(r.current.timer);
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => (playing ? stop() : start()), [playing, start, stop]);

  useEffect(
    () => () => {
      const s = r.current;
      clearInterval(s.timer);
      if (s.ac && s.ac.close) s.ac.close().catch(() => {});
      s.ac = null;
      s.out = null;
    },
    [],
  );

  return { playing, start, stop, toggle };
}

export function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    key.split('|').forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [key]);
  return active;
}

/**
 * True while a text field has focus (the floating nav hides so it never covers the keyboard area).
 * The nav comes back a moment after focus leaves, so tapping a button that sits where the nav
 * returns (e.g. "Send my reply") is not swallowed by the nav sliding back over it.
 */
export function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    let timer = 0;
    const isField = (e) => e.target.matches && e.target.matches('input,textarea');
    const on = (e) => {
      if (!isField(e)) return;
      clearTimeout(timer);
      setTyping(true);
    };
    const off = (e) => {
      if (!isField(e)) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const a = document.activeElement;
        if (!(a && a.matches && a.matches('input,textarea'))) setTyping(false);
      }, 400);
    };
    document.addEventListener('focusin', on);
    document.addEventListener('focusout', off);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('focusin', on);
      document.removeEventListener('focusout', off);
    };
  }, []);
  return typing;
}
