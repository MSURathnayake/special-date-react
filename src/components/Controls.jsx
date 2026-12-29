export default function Controls({ lang, onLang, music }) {
  return (
    <div className="ctrl">
      <button className="pill" type="button" onClick={onLang} aria-label="Switch language">
        <b className={lang === 'si' ? 'on' : ''}>සිං</b>
        <span>/</span>
        <b className={lang === 'en' ? 'on' : ''}>EN</b>
      </button>
      <button
        className={`pill${music.playing ? ' playing' : ''}`}
        type="button"
        aria-pressed={music.playing}
        aria-label="Toggle music"
        onClick={music.toggle}
      >
        <span className="bars"><i /><i /><i /></span>
      </button>
    </div>
  );
}
