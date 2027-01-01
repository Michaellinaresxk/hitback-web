import { fill } from './reactionEffects';

type Translate = (path: string) => string;
type Solution = { answer?: string | null; title?: string | null; artist?: string | null };
type Bonus = { type: string; playerId: string; points: number };

/** The right answer, always with the song that was playing. */
export function solutionText(t: Translate, solution?: Solution | null) {
  if (!solution?.title) return null;
  const { answer, title, artist } = solution;
  const isTheSong = !answer || answer === title || answer === artist;
  return fill(t(isTheSong ? 'player.solution' : 'player.solutionOther'), { answer: answer ?? '', title, artist: artist ?? '' });
}

// B-SIDE is missing on purpose: it has its own screen.
const BONUS_TEXT: Record<string, string> = { ALLIANCE: 'display.alliance', FEATURING: 'display.featuring', RECORD_DEAL: 'display.recordDeal' };

/** Why somebody who did not answer also got points. */
export function bonusTexts(t: Translate, bonuses: Bonus[] | undefined, nameOf: (id: string) => string) {
  return (bonuses || [])
    .filter((bonus) => BONUS_TEXT[bonus.type])
    .map((bonus) => fill(t(BONUS_TEXT[bonus.type]), { player: nameOf(bonus.playerId), n: bonus.points }));
}
