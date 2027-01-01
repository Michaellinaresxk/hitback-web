import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';
import { useI18n } from '../i18n/useI18n';
import type { ReactionEvent } from '../types';
import { describeReaction, type EffectPlayer } from '../utils/reactionEffects';

type Props = { event: ReactionEvent; players: EffectPlayer[] };

export default function ReactionResult({ event, players }: Props) {
  const { t } = useI18n();
  const def = REACTION_CARDS[event.cardType as ReactionCardType];
  const color = def?.color || '#F59E0B';
  return (
    <div role="status" style={{display:'flex', gap:14, alignItems:'center', padding:'14px 18px', borderRadius:18, border:`1px solid ${color}`, background:`linear-gradient(90deg, ${color}33, rgba(15,21,48,.95))`}}>
      <div style={{fontSize:36}}>{def?.emoji || '🎟️'}</div>
      <div>
        <div style={{fontSize:11, letterSpacing:1.2, fontWeight:900, color:'#FDE68A'}}>{t('cards.applied')} · {def?.label || event.cardType}</div>
        <div style={{fontSize:18, fontWeight:800, lineHeight:1.4, marginTop:2}}>{describeReaction(t, event, players)}</div>
      </div>
    </div>
  );
}
