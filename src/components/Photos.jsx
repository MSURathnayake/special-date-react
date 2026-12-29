import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api, backendEnabled, getAdminKey, photoUrl } from '../api';
import { wedding } from '../config';
import Spray from './Spray';

const OPEN_AT = Date.parse(wedding.photoWindow.opensAt);
const DAY2_AT = Date.parse(wedding.photoWindow.day2At);
const CLOSE_AT = Date.parse(wedding.photoWindow.closesAt);

const windowState = () => {
  const n = Date.now();
  return n < OPEN_AT ? 'before' : n < CLOSE_AT ? 'open' : 'closed';
};

/** Shrink to max 1800px JPEG so uploads stay small on mobile data. */
function shrink(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\//.test(file.type)) return reject(new Error('type'));
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const r = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth * r);
      const h = Math.round(im.naturalHeight * r);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(im, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('enc'))), 'image/jpeg', 0.86);
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      /^image\/(jpeg|png|webp|gif)$/.test(file.type) ? resolve(file) : reject(new Error('decode'));
    };
    im.src = url;
  });
}

function toBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export default function Photos({ t }) {
  const adminKey = useRef(getAdminKey()).current;
  const isAdmin = Boolean(adminKey) && backendEnabled;
  const [items, setItems] = useState([]); // {id, name, day, src, full}
  const [loaded, setLoaded] = useState(!backendEnabled);
  const [loadErr, setLoadErr] = useState(false);
  const [filter, setFilter] = useState('all');
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('specialDateUp') || '';
    } catch {
      return '';
    }
  });
  const [msg, setMsg] = useState({ text: '', err: false });
  const [busy, setBusy] = useState(false);
  const [armed, setArmed] = useState('');
  const [lb, setLb] = useState(null);
  const demoUrls = useRef([]);

  const state = windowState();
  // Demo mode (no backend) lets you try the upload screen at any time; photos stay in this browser.
  const canUpload = !backendEnabled || state === 'open' || isAdmin;

  const fromServer = useCallback(
    (p) => ({ id: p.id, name: p.name, day: p.day, src: photoUrl(p.fileId, 600), full: photoUrl(p.fileId, 1600) }),
    [],
  );

  useEffect(() => {
    if (!backendEnabled) return undefined;
    let off = false;
    api
      .photos()
      .then((list) => !off && (setItems(list.map(fromServer)), setLoaded(true)))
      .catch(() => !off && (setLoadErr(true), setLoaded(true)));
    return () => {
      off = true;
    };
  }, [fromServer]);

  useEffect(() => () => demoUrls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  useEffect(() => {
    if (!lb) return undefined;
    const k = (e) => e.key === 'Escape' && setLb(null);
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [lb]);

  const dayNow = Date.now() < DAY2_AT ? 'wedding' : 'after';

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || busy || !canUpload) return;
    const who = name.trim() || t.anon;
    try {
      localStorage.setItem('specialDateUp', who);
    } catch {
      /* private mode: ignore */
    }
    setBusy(true);
    let fail = 0;
    for (let i = 0; i < files.length; i++) {
      setMsg({ text: t.ph_up.replace('{n}', i + 1).replace('{t}', files.length), err: false });
      try {
        const blob = await shrink(files[i]);
        if (backendEnabled) {
          const p = await api.uploadPhoto({ name: who, mime: blob.type || 'image/jpeg', data: await toBase64(blob), adminKey });
          setItems((s) => [fromServer(p), ...s]);
        } else {
          const u = URL.createObjectURL(blob);
          demoUrls.current.push(u);
          setItems((s) => [{ id: 'demo' + Date.now() + i, name: who, day: dayNow, src: u, full: u }, ...s]);
        }
      } catch {
        fail++;
      }
    }
    setBusy(false);
    setMsg({ text: fail ? t.ph_fail : t.ph_done, err: Boolean(fail) });
  };

  const remove = async (id) => {
    if (armed !== id) return setArmed(id);
    setArmed('');
    try {
      await api.deletePhoto({ id, adminKey });
      setItems((s) => s.filter((x) => x.id !== id));
    } catch {
      setMsg({ text: t.ph_fail, err: true });
    }
  };

  let status = t.ph_status;
  if (backendEnabled) {
    if (state === 'open') status = t.ph_open;
    else if (state === 'closed') status = t.ph_closed;
    if (isAdmin && state !== 'open') status = t.ph_owner;
  }

  const list = items.filter((x) => filter === 'all' || x.day === filter);
  const note = loadErr ? t.ph_nodb : loaded && !list.length ? t.ph_empty : '';
  const tabs = [['all', t.ph_all], ['wedding', t.ph_d1], ['after', t.ph_d2]];

  return (
    <section className="card" id="photos">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.ph_eye}</p>
      <h2 className="hd">{t.ph_title}</h2>
      <p className="hint">{status}</p>

      {canUpload && (
        <div className="upload">
          <div>
            <label className="l" htmlFor="upName">{t.ph_name}</label>
            <input id="upName" type="text" autoComplete="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <label className="btn solid" htmlFor="upFiles">{t.ph_choose}</label>
          <input type="file" id="upFiles" accept="image/*" multiple hidden onChange={onFiles} />
          <p className="hint">{t.ph_tip}</p>
          <p className="hint" role="status" style={msg.err ? { color: 'var(--err)' } : undefined}>
            {msg.text || (backendEnabled ? '' : t.ph_prev)}
          </p>
        </div>
      )}

      <div className="tabs">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" className="tab" aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>

      <div className="gallery">
        {list.map((x) => (
          <div className="gwrap" key={x.id}>
            <button type="button" className="ph" onClick={() => setLb(x)}>
              {x.src && <img src={x.src} alt={x.name || ''} loading="lazy" onError={(e) => e.currentTarget.remove()} />}
              {x.name && <span>{x.name}</span>}
            </button>
            {isAdmin && (
              <button type="button" className="rm" onClick={() => remove(x.id)}>
                {armed === x.id ? t.ph_sure : t.ph_remove}
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="hint">{note}</p>

      {lb &&
        createPortal(
          <div className="lb" onClick={() => setLb(null)}>
            <button type="button" className="lbx" aria-label="Close" onClick={() => setLb(null)}>×</button>
            <img src={lb.full} alt={lb.name || ''} onClick={(e) => e.stopPropagation()} />
            {lb.name && <p>{lb.name}</p>}
          </div>,
          document.body,
        )}
    </section>
  );
}
