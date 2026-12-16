// Four L corners around a square (RUKN touch). Same tokens as the preloader frame
// (--frame-gap / --frame-corner / --frame-stroke), so the hand-off is seamless.
const CORNERS = ["top-start", "top-end", "bottom-end", "bottom-start"];

export function CornerFrame({ className = "" }) {
  return (
    <div className={`corner-frame ${className}`} aria-hidden="true">
      {CORNERS.map((corner) => (
        <span key={corner} className="corner" data-corner={corner} />
      ))}
    </div>
  );
}
