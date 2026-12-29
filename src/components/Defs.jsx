// Shared SVG symbols: flourish divider, rings icon and the flower spray used on the card corners.
export default function Defs() {
  return (
<svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs>
  <symbol id="orn" viewBox="0 0 200 18" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
    <path d="M2 9h58M140 9h58"/>
    <path d="M60 9c6 0 8-6 14-6s6 6 12 6M140 9c-6 0-8-6-14-6s-6 6-12 6"/>
    <path d="M86 9c4-5 9-5 14 0 5-5 10-5 14 0-4 5-9 5-14 0-5 5-10 5-14 0z" fill="currentColor" stroke="none"/>
    <circle cx="100" cy="9" r="2.4" fill="var(--card)" stroke="currentColor"/>
    <circle cx="66" cy="14" r="1.2" fill="currentColor" stroke="none"/><circle cx="134" cy="14" r="1.2" fill="currentColor" stroke="none"/>
  </symbol>
  <symbol id="rings" viewBox="0 0 92 56" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="33" cy="34" rx="19" ry="17" transform="rotate(-16 33 34)"/><ellipse cx="33" cy="34" rx="14" ry="12" transform="rotate(-16 33 34)" strokeWidth="1"/>
    <ellipse cx="59" cy="34" rx="19" ry="17" transform="rotate(16 59 34)"/><ellipse cx="59" cy="34" rx="14" ry="12" transform="rotate(16 59 34)" strokeWidth="1"/>
    <path d="M23 12l5-6h6l4 5-7 7z" fill="var(--card)"/><path d="M28 6l4 6M34 6l-4 6" strokeWidth="1"/>
  </symbol>
  <g id="bloomG" strokeLinejoin="round" strokeLinecap="round">
    <g id="pet"><path d="M0 0C-10-9-11-27 0-38 11-27 10-9 0 0Z" fill="var(--petal)" stroke="var(--petal-line)"/><path d="M0-6V-30" strokeWidth=".8" opacity=".6"/></g>
    <use href="#pet" transform="rotate(72)"/><use href="#pet" transform="rotate(144)"/><use href="#pet" transform="rotate(216)"/><use href="#pet" transform="rotate(288)"/>
    <use href="#pet"/>
    <circle r="4.5" fill="var(--gold)" stroke="var(--petal-line)"/><circle r="1.3" fill="currentColor" stroke="none"/>
    <path d="M0-5V-15M4.3-1.5L14-4.6M2.6 4L8.8 12M-2.6 4L-8.8 12M-4.3-1.5L-14-4.6" strokeWidth=".8"/>
    <g fill="currentColor" stroke="none"><circle cy="-16" r="1.2"/><circle cx="14.6" cy="-5" r="1.2"/><circle cx="9.2" cy="12.5" r="1.2"/><circle cx="-9.2" cy="12.5" r="1.2"/><circle cx="-14.6" cy="-5" r="1.2"/></g>
  </g>
  <path id="leafG" d="M0 0C10-13 30-13 42 0 30 13 10 13 0 0Z M0 0H40" fill="var(--leaf)" stroke="var(--leaf-line)"/>
  <symbol id="spray" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-4-4C40 20 70 50 100 95S150 150 190 172" stroke="var(--leaf-line)"/>
    <path d="M53 38C80 26 112 34 142 50" stroke="var(--leaf-line)"/>
    <use href="#leafG" transform="translate(27 15) rotate(8)"/>
    <use href="#leafG" transform="translate(53 38) rotate(-62) scale(.9)"/>
    <use href="#leafG" transform="translate(77 64) rotate(62) scale(.95)"/>
    <use href="#leafG" transform="translate(120 38) rotate(-28) scale(.7)"/>
    <use href="#leafG" transform="translate(125 120) rotate(78) scale(.8)"/>
    <use href="#leafG" transform="translate(150 146) rotate(-18) scale(.75)"/>
    <use href="#bloomG" transform="translate(100 92) rotate(14) scale(.95)"/>
    <use href="#bloomG" transform="translate(146 52) rotate(-20) scale(.5)"/>
    <path d="M176 160c-8-4-12-12-8-24 8 6 12 14 8 24Z" fill="var(--petal)" stroke="var(--petal-line)"/><path d="M176 160c-2-8-4-14-8-24" strokeWidth=".8" stroke="var(--petal-line)"/>
    <path d="M190 172c3-6 8-8 12-8" stroke="var(--leaf-line)"/>
    <circle cx="40" cy="62" r="1.5" fill="var(--gold)" stroke="none"/><circle cx="118" cy="150" r="1.5" fill="currentColor" stroke="none"/><circle cx="168" cy="96" r="1.5" fill="currentColor" stroke="none"/>
  </symbol>
</defs></svg>
  );
}
