import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';
import { useI18n } from '../i18n/useI18n';
import type { ReactionEvent } from '../types';
import { describeReaction, type EffectPlayer } from '../utils/reactionEffects';
import CardIcon from './CardIcon';

type Props = { event: ReactionEvent; players: EffectPlayer[] };

export default function ReactionResult({ event, players }: Props) {
  const { t } = useI18n();
  const label = REACTION_CARDS[event.cardType as ReactionCardType]?.label || event.cardType;
  return (
    <div role="status" className="hb-glass hb-panel hb-result" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <CardIcon cardType={event.cardType} />
      <div>
        <h3 className="hb-h3">{t('cards.applied')}: {label}</h3>
        <p style={{ marginTop: 4 }}>{describeReaction(t, event, players)}</p>
      </div>
    </div>
  );
}
