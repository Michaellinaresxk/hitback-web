import { useState } from 'react';
import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';
import { useI18n } from '../i18n/useI18n';
import { describeUpcomingEffect, fill, type EffectPlayer } from '../utils/reactionEffects';
import CardIcon from './CardIcon';

type Props = {
  cardType: string;
  ownerId: string;
  ownerName: string;
  position: number;
  players: EffectPlayer[];
  /** Only on the screen of the player who landed backstage. */
  onContinue?: (targetPlayerId?: string) => void;
  busy?: boolean;
};

// These cards involve somebody else. The rest know by themselves who they affect.
const NEEDS_TARGET = new Set(['DUEL', 'FEATURING', 'ALLIANCE', 'RECORD_DEAL']);

/** What happened backstage. It cannot be refused: the player only continues. */
export default function BackstageCard({ cardType, ownerId, ownerName, position, players, onContinue, busy }: Props) {
  const { t } = useI18n();
  const [targetId, setTargetId] = useState<string>();
  const label = REACTION_CARDS[cardType as ReactionCardType]?.label || cardType.replace(/_/g, ' ');
  const needsTarget = NEEDS_TARGET.has(cardType);

  return (
    <div className="hb-card-stage">
      <section className="hb-glass hb-panel hb-card">
        <div className="hb-card-face"><CardIcon cardType={cardType} /></div>
        <div className="hb-tight">
          <p className="hb-muted">{t('cards.title')}, {fill(t('cards.stop'), { n: position }).toLowerCase()}</p>
          <h2 className="hb-h2">{label}</h2>
          <p>{describeUpcomingEffect(t, cardType, ownerId, players)}</p>
          {!onContinue && <p className="hb-muted">{fill(t('cards.waiting'), { player: ownerName })}</p>}
        </div>
        {onContinue && (
          <div className="hb-card-actions hb-stack">
            {needsTarget && (
              <div className="hb-tight">
                <p className="hb-muted">{t('cards.choose')}</p>
                <div className="hb-row">
                  {players.filter((p) => p.id !== ownerId).map((p) => (
                    <button key={p.id} className="hb-btn" aria-pressed={targetId === p.id} onClick={() => setTargetId(p.id)}>{p.name}</button>
                  ))}
                </div>
              </div>
            )}
            <button className="hb-btn primary block" disabled={busy || (needsTarget && !targetId)} onClick={() => onContinue(targetId)}>
              {t('cards.continue')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
