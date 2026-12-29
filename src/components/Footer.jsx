import Spray from './Spray';

export default function Footer({ t }) {
  return (
    <footer className="card">
      <Spray pos="tl" />
      <Spray pos="br" />
      <svg className="rings"><use href="#rings" /></svg>
      <p className="script couple">{t.cover_names}</p>
      <small>{t.foot}</small>
    </footer>
  );
}
