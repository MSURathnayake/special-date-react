/** Flower spray in a card corner. pos: 'tl' (top-left) or 'br' (bottom-right). */
export default function Spray({ pos }) {
  return (
    <svg className={`fl ${pos}`} aria-hidden="true">
      <use href="#spray" />
    </svg>
  );
}
