import { REACTION_CARDS, type ReactionCardType } from '../data/reactionCards';
import { reactionPhoto } from '../data/reactionPhotos';
import { useI18n } from '../i18n/useI18n';
import type { ReactionEvent } from '../types';
import { describeReaction, reactionHeadline, type EffectPlayer } from '../utils/reactionEffects';

type Props = {
  event: ReactionEvent;
  players: EffectPlayer[];
  /** What the room is waiting for now. */
  status: string;
};

/** The card on the TV, as the cover of a gossip magazine: why it came out, and what it does. */
export default function ReactionCover({ event, players, status }: Props) {
  const { t, lang } = useI18n();
  const card = REACTION_CARDS[event.cardType as ReactionCardType];
  const headline = reactionHeadline(t, lang, event, players);
  return (
    <div className="hb-arrival hb-cover" role="dialog" aria-label={card?.label || event.cardType}>
      <img className="hb-arrival-photo is-landed" src={reactionPhoto(event.cardType)} alt="" />
      <div className="hb-cover-page">
        <p className="hb-cover-name">{t('cards.title')}</p>
        <h2>{headline}</h2>
        <div className="hb-cover-effect" role="status">
          <b className="hb-cover-card"><span aria-hidden="true">{card?.emoji}</span> {card?.label || event.cardType}</b>
          <p>{describeReaction(t, event, players)}</p>
        </div>
        <p className="hb-cover-status">{status}</p>
      </div>
    </div>
  );
}
