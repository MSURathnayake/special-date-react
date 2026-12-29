import { useScrollSpy } from '../hooks';

const ITEMS = [
  ['home', 'n_home', <path key="a" d="M4 11l8-7 8 7v9a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z" />],
  ['date', 'n_date', [<rect key="a" x="4" y="5" width="16" height="15" rx="2" />, <path key="b" d="M4 10h16M9 3v4M15 3v4" />]],
  ['venue', 'n_venue', [<path key="a" d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z" />, <circle key="b" cx="12" cy="10" r="2.5" />]],
  ['rsvp', 'n_rsvp', [<rect key="a" x="3" y="6" width="18" height="13" rx="2" />, <path key="b" d="M3 8l9 6 9-6" />]],
  ['wishes', 'n_wish', <path key="a" d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" />],
  ['photos', 'n_photo', [<path key="a" d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z" />, <circle key="b" cx="12" cy="13" r="3.5" />]],
];
const IDS = ITEMS.map((i) => i[0]);

export default function Nav({ t, hidden }) {
  const active = useScrollSpy(IDS);
  return (
    <nav className={`nav${hidden ? ' hide' : ''}`} aria-label="Sections">
      {ITEMS.map(([id, key, icon]) => (
        <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>
          <svg viewBox="0 0 24 24">{icon}</svg>
          <span>{t[key]}</span>
        </a>
      ))}
    </nav>
  );
}
