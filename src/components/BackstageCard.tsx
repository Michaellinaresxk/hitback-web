import { useEffect, useState } from 'react';
import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';
import { useI18n } from '../i18n/useI18n';
import type { PendingCard } from '../types';
import { describeReaction, fill, upcomingReaction, type EffectPlayer } from '../utils/reactionEffects';
import CardIcon from './CardIcon';
import { FLIGHT_MS } from './CityArrival';

type Props = {
  card: PendingCard;
  players: EffectPlayer[];
  onContinue: (targetPlayerId?: string) => void;
  busy?: boolean;
  /** What the TV shows before the flight. */
  extraWaitMs?: number;
};

// These cards involve somebody else. The rest know by themselves who they affect.
const NEEDS_TARGET = new Set(['DUEL', 'FEATURING', 'ALLIANCE', 'RECORD_DEAL']);

/** The player's phone: the effect and the way on. The story is on the TV. */
export default function BackstageCard({ card, players, onContinue, busy, extraWaitMs = 0 }: Props) {
  const { t } = useI18n();
  const [targetId, setTargetId] = useState<string>();
  const [revealed, setRevealed] = useState(false);
  const label = REACTION_CARDS[card.cardType as ReactionCardType]?.label || card.cardType.replace(/_/g, ' ');
  const needsTarget = NEEDS_TARGET.has(card.cardType);

  // The TV shows the flight first: the phone must not give the card away.
  useEffect(() => {
    const timer = window.setTimeout(() => setRevealed(true), extraWaitMs + FLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!revealed) {
    return (
      <section className="hb-stack hb-center hb-moment" role="status">
        <h2 className="hb-h2">{t('player.watchTv')}</h2>
      </section>
    );
  }

  return (
    <div className="hb-card-stage">
      <section className="hb-glass hb-panel hb-card">
        <div className="hb-card-face"><CardIcon cardType={card.cardType} /></div>
        <div className="hb-tight">
          <p className="hb-muted">{t('cards.title')}, {fill(t('cards.stop'), { n: card.position }).toLowerCase()}</p>
          <h2 className="hb-h2">{label}</h2>
          <p>{describeReaction(t, upcomingReaction(card, targetId), players)}</p>
        </div>
        <div className="hb-card-actions hb-stack">
          {needsTarget && (
            <div className="hb-tight">
              <p className="hb-muted">{t('cards.choose')}</p>
              <div className="hb-row">
                {players.filter((p) => p.id !== card.playerId).map((p) => (
                  <button key={p.id} className="hb-btn" aria-pressed={targetId === p.id} onClick={() => setTargetId(p.id)}>{p.name}</button>
                ))}
              </div>
            </div>
          )}
          <button className="hb-btn primary block" disabled={busy || (needsTarget && !targetId)} onClick={() => onContinue(targetId)}>
            {t('cards.continue')}
          </button>
        </div>
      </section>
    </div>
  );
}
