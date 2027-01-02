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

export type Answer = { playerId: string; optionId: string; isCorrect: boolean; atMs: number; elapsedMs?: number };

/** To the millisecond: it is what settles who was first. */
export function timeText(lang: string, ms: number) {
  const seconds = (ms / 1000).toFixed(3);
  return `${lang === 'en' ? seconds : seconds.replace('.', ',')} s`;
}

/** Everybody else who was right, and how much later than the winner. Answers come in order of arrival. */
export function alsoRightText(t: Translate, lang: string, answers: Answer[] | undefined, winnerId: string | null | undefined, nameOf: (id: string) => string) {
  const first = answers?.find((a) => a.playerId === winnerId);
  const others = (answers || []).filter((a) => a.isCorrect && a.playerId !== winnerId);
  if (!first || others.length === 0) return null;
  const players = others.map((a) => fill(t('display.later'), { player: nameOf(a.playerId), time: timeText(lang, a.atMs - first.atMs) })).join(', ');
  return fill(t('display.alsoRight'), { players });
}
