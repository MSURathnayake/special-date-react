import { Fragment, useEffect, useRef, useState } from 'react';
import { api, backendEnabled } from '../api';
import Spray from './Spray';

const EMPTY = { name: '', phone: '', att: 'yes', adults: 1, children: 0, wish: '' };

export default function Rsvp({ t, lang, onWish, onGuest }) {
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [last, setLast] = useState(null);
  const thanksRef = useRef(null);

  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const step = (k, d) => setF((s) => ({ ...s, [k]: Math.min(10, Math.max(k === 'adults' ? 1 : 0, s[k] + d)) }));

  useEffect(() => {
    if (last && thanksRef.current) thanksRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [last]);

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const name = f.name.trim();
    const phone = f.phone.trim();
    if (!name) return setErr(t.e_name);
    if (phone.replace(/\D/g, '').length < 9) return setErr(t.e_phone);
    setErr('');
    setSending(true);
    const payload = { name, phone, att: f.att, adults: f.adults, children: f.children, wish: f.wish.trim(), lang };
    try {
      if (backendEnabled) await api.rsvp(payload);
      setLast(payload);
      onGuest(name);
      if (payload.wish) onWish(payload.wish, name);
    } catch {
      setErr(t.e_send);
    } finally {
      setSending(false);
    }
  };

  const rows = last ? [[t.s_name, last.name], [t.s_att, last.att === 'yes' ? t.s_yes : t.s_no]] : [];
  if (last && last.att === 'yes') rows.push([t.s_adults, last.adults], [t.s_children, last.children]);

  return (
    <section className="card" id="rsvp">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.rsvp_eye}</p>
      <h2 className="hd">{t.rsvp_title}</h2>
      <p className="hint">{t.rsvp_by}</p>

      {!last && (
        <form noValidate onSubmit={submit}>
          <div>
            <label className="l" htmlFor="fname">{t.f_name}</label>
            <input id="fname" type="text" autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label className="l" htmlFor="fphone">{t.f_phone}</label>
            <input id="fphone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07X XXX XXXX" value={f.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div>
            <div className="l">{t.f_attend}</div>
            <div className="seg">
              <label>
                <input type="radio" name="att" value="yes" checked={f.att === 'yes'} onChange={() => set('att', 'yes')} />
                <span>{t.yes}</span>
              </label>
              <label>
                <input type="radio" name="att" value="no" checked={f.att === 'no'} onChange={() => set('att', 'no')} />
                <span>{t.no}</span>
              </label>
            </div>
          </div>
          <div className="counters" hidden={f.att === 'no'}>
            {[['adults', t.adults], ['children', t.children]].map(([k, label]) => (
              <div key={k}>
                <div className="l">{label}</div>
                <div className="stepper">
                  <button type="button" aria-label={`Fewer ${k}`} onClick={() => step(k, -1)}>−</button>
                  <output>{f[k]}</output>
                  <button type="button" aria-label={`More ${k}`} onClick={() => step(k, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
          <div>
            <label className="l" htmlFor="fwish">{t.f_wish}</label>
            <textarea id="fwish" maxLength={240} value={f.wish} onChange={(e) => set('wish', e.target.value)} />
          </div>
          <p className="err" role="alert">{err}</p>
          <button className="btn solid" type="submit" disabled={sending}>{sending ? t.sending : t.send}</button>
        </form>
      )}

      {last && (
        <div className="thanks" ref={thanksRef}>
          <h2 className="hd">{t.thanks_title.replace('{n}', last.name)}</h2>
          <p className="hint">{t.thanks_body}</p>
          <dl>
            {rows.map(([k, v]) => (
              <Fragment key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
