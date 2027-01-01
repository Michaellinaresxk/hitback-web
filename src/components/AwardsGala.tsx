import { useEffect, useState, type CSSProperties } from 'react';
import { AWARD_EMOJI, AWARD_TEXTS, FALLBACK_AWARD_ID } from '../i18n/awards';
import { useI18n } from '../i18n/useI18n';
import type { GameAward } from '../types';
import { fill } from '../utils/reactionEffects';
import Trophy from './Trophy';

const ENVELOPE_MS = 3800;
const TROPHY_MS = 6500;
const CONFETTI = 46;
const EFFECT_VOLUME = 0.35;

type Finalist = { id: string; name: string; score?: number; boardPosition?: number };
type Props = {
  /** Best first. */
  ranking: Finalist[];
  awards: GameAward[];
  canPlaySound: () => boolean;
  onPlayAgain: () => void;
};

function Confetti() {
  return (
    <div className="hb-confetti" aria-hidden="true">
      {Array.from({ length: CONFETTI }, (_, i) => (
        <i key={i} style={{ left: `${(i * 61) % 100}%`, '--turn': `${(i * 137) % 720 - 360}deg`, '--drift': `${(i * 43) % 24 - 12}vw`, animationDelay: `${(i * 73) % 1400}ms`, animationDuration: `${2600 + ((i * 97) % 1900)}ms` } as CSSProperties} />
      ))}
    </div>
  );
}

/** The ceremony at the end of the tour: one envelope per player, from last to first, and then every trophy together. */
export default function AwardsGala({ ranking, awards, canPlaySound, onPlayAgain }: Props) {
  const { t, lang } = useI18n();
  const [step, setStep] = useState(0);
  const [opened, setOpened] = useState(false);
  const awardOf = (playerId: string) => {
    const id = awards.find((award) => award.playerId === playerId)?.awardId ?? '';
    const known = AWARD_EMOJI[id] ? id : FALLBACK_AWARD_ID;
    return { figure: AWARD_EMOJI[known], ...AWARD_TEXTS[lang][known] };
  };
  const onStage = awards.length > 0 ? [...ranking].reverse()[step] : undefined;
  const onStageId = onStage?.id;

  useEffect(() => {
    if (!onStageId) return;
    let sound: HTMLAudioElement | null = null;
    if (canPlaySound()) {
      sound = new Audio(`/sounds/${opened ? 'crowd' : 'whoosh'}.wav`);
      sound.volume = EFFECT_VOLUME;
      sound.play().catch(() => {});
    }
    const timer = window.setTimeout(() => {
      setOpened(!opened);
      if (opened) setStep((current) => current + 1);
    }, opened ? TROPHY_MS : ENVELOPE_MS);
    return () => { window.clearTimeout(timer); sound?.pause(); };
  }, [onStageId, opened]); // eslint-disable-line react-hooks/exhaustive-deps

  if (onStage) {
    const award = awardOf(onStage.id);
    return (
      <div className="hb-overlay hb-gala" role="dialog" aria-label={t('display.awards')}>
        <i className="hb-gala-light" aria-hidden="true" /><i className="hb-gala-light right" aria-hidden="true" />
        {!opened ? (
          <div key={`${onStage.id}-envelope`} className="hb-gala-envelope" role="status">
            <div className="hb-envelope" aria-hidden="true"><i className="letter">{award.figure}</i><i className="front" /><i className="flap" /><i className="seal" /></div>
            <h2>{fill(t('display.awardIs'), { award: award.title })}</h2>
          </div>
        ) : (
          <div key={onStage.id} className="hb-gala-award" role="status">
            <Confetti />
            <div className="hb-gala-trophy"><Trophy figure={award.figure} name={onStage.name} /></div>
            <div className="hb-gala-words">
              <h2>{onStage.name}</h2>
              <p className="hb-gala-title">{award.title}</p>
              <p className="hb-gala-quote">{award.quote}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="hb-overlay hb-gala" role="dialog" aria-modal="true" aria-labelledby="final-title">
      <i className="hb-gala-light" aria-hidden="true" /><i className="hb-gala-light right" aria-hidden="true" />
      <Confetti />
      <div className="hb-shelf">
        <h2 id="final-title">{fill(t('display.winner'), { player: ranking[0]?.name || '' })}</h2>
        <ol>
          {ranking.map((player, index) => {
            const award = awardOf(player.id);
            return (
              <li key={player.id}>
                {awards.length > 0 && <Trophy figure={award.figure} name={player.name} />}
                <b>{index + 1}. {player.name}</b>
                {awards.length > 0 && <span>{award.title}</span>}
                <span>{fill(t(player.score === 1 ? 'player.oneFan' : 'display.winnerPoints'), { n: player.score ?? 0 })}, {fill(t('display.finalStop'), { n: player.boardPosition ?? 0 }).toLowerCase()}</span>
              </li>
            );
          })}
        </ol>
        <div><button className="hb-btn primary" onClick={onPlayAgain}>{t('display.playAgain')}</button></div>
      </div>
    </div>
  );
}
