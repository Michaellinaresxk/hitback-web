/** Tilted 3D record. It spins while music plays. */
export default function Vinyl({ playing = false }: { playing?: boolean }) {
  return (
    <div className="hb-disc-stage" aria-hidden="true">
      <div className="hb-disc-tilt"><div className={`hb-disc${playing ? ' is-playing' : ''}`} /></div>
    </div>
  );
}
