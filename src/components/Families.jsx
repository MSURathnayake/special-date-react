import Spray from './Spray';

export default function Families({ t }) {
  return (
    <section className="card" id="families">
      <Spray pos="tl" />
      <svg className="orn"><use href="#orn" /></svg>
      <p className="sm" style={{ marginTop: 20 }}>{t.fam_eye}</p>
      <h2 className="hd">{t.fam_title}</h2>
      <div className="pair">
        <div><p className="sm">{t.groom_side}</p><p className="par">{t.groom_par}</p><p className="child">{t.groom_child}</p></div>
        <div><p className="sm">{t.bride_side}</p><p className="par">{t.bride_par}</p><p className="child">{t.bride_child}</p></div>
      </div>
    </section>
  );
}
