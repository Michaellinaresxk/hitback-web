import { REACTION_ICON_PATHS } from '../data/reactionIcons';

export default function CardIcon({ cardType }: { cardType: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={REACTION_ICON_PATHS[cardType] ?? REACTION_ICON_PATHS.SOLD_OUT} />
    </svg>
  );
}
