import { useEffect, useState } from 'react';
import { AWARD_EMOJI, AWARD_TEXTS, FALLBACK_AWARD_ID } from '../i18n/awards';
import { useI18n } from '../i18n/useI18n';
import type { GameAward } from '../types';
import { fill } from '../utils/reactionEffects';

const AWARD_MS = 6000;

type Finalist = { id: string; name: string; score?: number; boardPosition?: number };
type Props = {
  /** Best first. */
  ranking: Finalist[];
  awards: GameAward[];
};

/** End of the tour: one award at a time, from last to first, and then everybody together. */
export default function AwardsGala({ ranking, awards }: Props) {
  const { t, lang } = useI18n();
  const [step, setStep] = useState(0);
  const awardOf = (playerId: string) => {
    const id = awards.find((award) => award.playerId === playerId)?.awardId ?? '';
    const known = AWARD_EMOJI[id] ? id : FALLBACK_AWARD_ID;
    return { emoji: AWARD_EMOJI[known], ...AWARD_TEXTS[lang][known] };
  };
  const onStage = awards.length > 0 ? [...ranking].reverse()[step] : undefined;
  const onStageId = onStage?.id;

  useEffect(() => {
    if (!onStageId) return;
    const timer = window.setTimeout(() => setStep((current) => current + 1), AWARD_MS);
    return () => window.clearTimeout(timer);
  }, [onStageId]);

  if (onStage) {
    const award = awardOf(onStage.id);
    return (
      <div className="hb-overlay hb-gala" role="dialog" aria-label={t('display.awards')}>
        <div key={onStage.id} className="hb-gala-award" role="status">
          <p className="hb-lead">{t('display.awards')}</p>
          <span className="hb-gala-emoji" aria-hidden="true">{award.emoji}</span>
          <b className="hb-poster-name">{onStage.name}</b>
          <h2>{award.title}</h2>
          <p className="hb-gala-quote">{award.quote}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="hb-overlay">
      <div role="dialog" aria-modal="true" aria-labelledby="final-title" className="hb-glass hb-panel hb-dialog wide hb-stack">
        <div className="hb-tight hb-center">
          <p className="hb-lead">{t('display.finished')}</p>
          <h2 id="final-title" className="hb-h1">{fill(t('display.winner'), { player: ranking[0]?.name || '' })}</h2>
        </div>
        <ol className="hb-tight" style={{ listStyle: 'none', padding: 0 }}>
          {ranking.map((player, index) => {
            const award = awardOf(player.id);
            return (
              <li key={player.id} className="hb-well hb-final">
                <span className="hb-final-emoji" aria-hidden="true">{awards.length > 0 ? award.emoji : ''}</span>
                <div>
                  <b>{index + 1}. {player.name}</b>
                  {awards.length > 0 && <p className="hb-muted">{award.title}</p>}
                </div>
                <span style={{ color: index === 0 ? 'var(--lamp)' : 'var(--mist)' }}>{fill(t('display.winnerPoints'), { n: player.score ?? 0 })}, {fill(t('display.finalStop'), { n: player.boardPosition ?? 0 }).toLowerCase()}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
