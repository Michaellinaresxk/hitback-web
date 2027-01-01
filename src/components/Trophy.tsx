import { useId } from 'react';

type Props = {
  /** The figure on top, cast in gold. */
  figure: string;
  /** Engraved on the plate. */
  name: string;
};

const PLATE_WIDTH = 150;
const MAX_ENGRAVING = 26;

/** A gold statuette: the award's own figure on a pedestal, with the winner's name. */
export default function Trophy({ figure, name }: Props) {
  const id = useId();
  const ref = (part: string) => `url(#${id}${part})`;
  return (
    <svg className="hb-trophy" viewBox="0 0 300 430" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}gold`}>
          <stop offset="0" stopColor="#7a4d14" /><stop offset=".22" stopColor="#e9b75a" /><stop offset=".4" stopColor="#fff3c9" />
          <stop offset=".62" stopColor="#d79a37" /><stop offset=".85" stopColor="#8a5a1b" /><stop offset="1" stopColor="#c98f38" />
        </linearGradient>
        <linearGradient id={`${id}wood`}>
          <stop offset="0" stopColor="#120c08" /><stop offset=".35" stopColor="#4a3022" /><stop offset="1" stopColor="#0d0906" />
        </linearGradient>
        {/* Any figure turns into gold: its light and shade choose the tone, then it gets a thick edge and a shine. */}
        <filter id={`${id}cast`} x="-20%" y="-20%" width="140%" height="150%" colorInterpolationFilters="sRGB">
          <feColorMatrix values=".4 .45 .15 0 0  .4 .45 .15 0 0  .4 .45 .15 0 0  0 0 0 1 0" />
          <feComponentTransfer result="metal">
            <feFuncR type="table" tableValues=".3 .66 .9 1 1" />
            <feFuncG type="table" tableValues=".16 .41 .66 .84 .97" />
            <feFuncB type="table" tableValues=".04 .11 .25 .46 .82" />
          </feComponentTransfer>
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="bump" />
          <feSpecularLighting in="bump" surfaceScale="5" specularConstant=".9" specularExponent="24" lightingColor="#fff6da" result="shine">
            <fePointLight x="60" y="-60" z="190" />
          </feSpecularLighting>
          <feComposite in="shine" in2="SourceAlpha" operator="in" result="shineIn" />
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="wide" />
          <feOffset in="wide" dy="7" result="side" />
          <feFlood floodColor="#5d390d" />
          <feComposite in2="side" operator="in" result="edge" />
          <feMerge>
            <feMergeNode in="edge" /><feMergeNode in="metal" /><feMergeNode in="shineIn" />
          </feMerge>
        </filter>
      </defs>
      <ellipse cx="150" cy="414" rx="128" ry="13" fill="rgba(0,0,0,.45)" />
      <path d="M128 214h44c0 34 6 54 30 72H98c24-18 30-38 30-72z" fill={ref('gold')} />
      <ellipse cx="150" cy="214" rx="62" ry="11" fill={ref('gold')} />
      <ellipse cx="150" cy="211" rx="62" ry="9" fill="#f7dc95" />
      <rect x="84" y="284" width="132" height="14" rx="5" fill={ref('gold')} />
      <path d="M72 298h156l14 102H58z" fill={ref('wood')} />
      <rect x="46" y="398" width="208" height="16" rx="4" fill={ref('wood')} />
      <rect x={150 - PLATE_WIDTH / 2} y="326" width={PLATE_WIDTH} height="46" rx="4" fill={ref('gold')} />
      <text x="150" y="357" textAnchor="middle" fontSize={Math.min(MAX_ENGRAVING, (PLATE_WIDTH * 1.35) / Math.max(1, name.length))} fontWeight="800" fill="#2a1a06">{name}</text>
      <text x="150" y="186" textAnchor="middle" fontSize="158" filter={ref('cast')}>{figure}</text>
    </svg>
  );
}
