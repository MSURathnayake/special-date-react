import { useCallback, useEffect, useState } from 'react';
import { T } from './i18n';
import { useMusic, useTyping } from './hooks';
import Defs from './components/Defs';
import Cover from './components/Cover';
import Controls from './components/Controls';
import Home from './components/Home';
import Families from './components/Families';
import DateSection from './components/DateSection';
import Venue from './components/Venue';
import Rsvp from './components/Rsvp';
import Wishes from './components/Wishes';
import Photos from './components/Photos';
import Footer from './components/Footer';
import Nav from './components/Nav';

const GUEST_KEY = 'specialDateGuest';

export default function App() {
  const [lang, setLang] = useState('en');
  const [userWishes, setUserWishes] = useState([]);
  const [guest, setGuest] = useState(() => {
    try {
      return localStorage.getItem(GUEST_KEY) || '';
    } catch {
      return '';
    }
  });
  const music = useMusic();
  const typing = useTyping();
  const t = T[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
  }, [lang, t.title]);

  const addWish = useCallback((wish, name) => setUserWishes((s) => [{ wish, name }, ...s]), []);
  const rememberGuest = useCallback((name) => {
    setGuest(name);
    try {
      localStorage.setItem(GUEST_KEY, name);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <>
      <Defs />
      <Cover t={t} onOpen={music.start} />
      <Controls lang={lang} onLang={() => setLang(lang === 'en' ? 'si' : 'en')} music={music} />
      <main className="col" id="app">
        <Home t={t} guest={guest} />
        <Families t={t} />
        <DateSection t={t} />
        <Venue t={t} />
        <Rsvp t={t} lang={lang} onWish={addWish} onGuest={rememberGuest} />
        <Wishes t={t} userWishes={userWishes} />
        <Photos t={t} />
        <Footer t={t} />
      </main>
      <Nav t={t} hidden={typing} />
    </>
  );
}
