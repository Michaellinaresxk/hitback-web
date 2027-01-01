const BARS = 28;
const HEADS = 26;

/** Moves while the song plays. It is decoration: the audio itself is not analysed. */
export function Equalizer({ playing }: { playing: boolean }) {
  return (
    <div className={`hb-eq${playing ? ' is-playing' : ''}`} aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `-${(i * 173) % 900}ms`, animationDuration: `${520 + ((i * 97) % 380)}ms` }} />
      ))}
    </div>
  );
}

/** Spotlights and the crowd in front of the stage. `hot` when somebody scores or lands. */
export default function Stage({ hot = false }: { hot?: boolean }) {
  return (
    <div className={`hb-stage${hot ? ' is-hot' : ''}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => <i key={i} className="hb-beam" />)}
      <svg className="hb-crowd" viewBox="0 0 1300 170" preserveAspectRatio="none">
        {Array.from({ length: HEADS }, (_, i) => {
          const x = i * 52 + ((i * 29) % 18);
          const y = 84 + ((i * 41) % 30);
          const arm = i % 3 === 0 ? -1 : i % 4 === 1 ? 1 : 0;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="17" />
              <path d={`M${x - 42} 170 Q${x - 38} ${y + 22} ${x} ${y + 20} Q${x + 38} ${y + 22} ${x + 42} 170Z`} />
              {arm !== 0 && <path className="arm" d={`M${x + arm * 28} ${y + 42} L${x + arm * 34} ${y - 12} L${x + arm * 24} ${y - 58}`} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
