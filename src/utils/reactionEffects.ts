import type { Lang } from '../i18n';
import { REACTION_STORIES } from '../i18n/reactionStories';
import type { PendingCard, PlayerEffects, ReactionEvent } from '../types';

type Translate = (path: string) => string;
export type EffectPlayer = { id: string; name: string };

// Mirrors BACKSTAGE_LAST_POSITION in the server (constants/backstage.js).
const BACKSTAGE_LAST_POSITION = 18;
const MUTE_ROUNDS = 1;

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}

const byId = (players: EffectPlayer[], id?: string | null) => players.find((p) => p.id === id)?.name;

/** The card before it runs, in the same shape as its result. */
export function upcomingReaction(card: PendingCard, targetPlayerId?: string): ReactionEvent {
  const hasNobody = (card.cardType === 'ROYALTIES' && !card.leaderId) || (card.cardType === 'COPYRIGHTS' && !card.targetPlayerId);
  return { ...card, sourcePlayerId: card.playerId, targetPlayerId: card.targetPlayerId ?? targetPlayerId, round: 0, noEffect: hasNobody };
}

/** What the card does, with the real names and the player drawn when several were tied. */
export function describeReaction(t: Translate, event: ReactionEvent, players: EffectPlayer[]) {
  let key = event.cardType;
  if (event.reason === 'ALREADY_ACTIVE') key = event.reason;
  else if (event.action === 'unfrozen') key = 'UNMUTE';
  else if (key === 'COPYRIGHTS' && !event.noEffect && event.deduction === undefined) key = 'COPYRIGHTS_PREVIEW';
  const drawn = (id?: string | null, tied = 1) => {
    const player = byId(players, id) ?? t('cards.somebody');
    return tied > 1 ? fill(t('cards.drawn'), { player, n: tied }) : player;
  };
  return fill(t(`cards.${event.noEffect ? 'noEffect' : 'effects'}.${key}`), {
    holder: byId(players, event.sourcePlayerId) ?? event.sourcePlayerId,
    target: byId(players, event.targetPlayerId) ?? t('cards.chosen'),
    leader: drawn(event.leaderId, event.tiedLeaders),
    recipient: drawn(event.recipientId, event.tiedRecipients),
    points: event.deduction ?? 0,
  });
}

/** The gossip headline of the card. Whoever is not known yet is "somebody". */
export function reactionHeadline(t: Translate, lang: Lang, event: ReactionEvent, players: EffectPlayer[]) {
  const nameOf = (id?: string | null) => byId(players, id) ?? t('cards.anyone');
  const text = fill(REACTION_STORIES[lang][event.cardType]?.[event.story ?? 0] ?? '', {
    holder: nameOf(event.sourcePlayerId),
    target: nameOf(event.targetPlayerId),
    leader: nameOf(event.leaderId),
    recipient: nameOf(event.recipientId),
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Active card effects to show next to a player. */
export function effectBadges(t: Translate, effects: PlayerEffects | undefined, players: EffectPlayer[]) {
  if (!effects) return [];
  const badges: string[] = [];
  if (effects.isFrozen) {
    const rounds = effects.frozenRoundsLeft ?? MUTE_ROUNDS;
    badges.push(rounds > MUTE_ROUNDS ? `${t('cards.hold')} ${rounds}` : t('cards.frozen'));
  }
  if (effects.stopBlastActive) badges.push(t('cards.stopBlast'));
  if (effects.duelActive) badges.push(`${t('cards.duel')}: ${byId(players, effects.duelOpponentId) ?? ''}`);
  const partners: Array<[string, string | null | undefined]> = [
    ['Alliance', effects.alliancePartnerId], ['Featuring', effects.featuringPartnerId], ['Record Deal', effects.recordDealSignedId],
  ];
  partners.forEach(([label, id]) => { const name = byId(players, id); if (name) badges.push(`${label}: ${name}`); });
  return badges;
}

export function isNextStopBackstage(position = 0, interval = 0) {
  const next = position + 1;
  return interval > 0 && next <= BACKSTAGE_LAST_POSITION && next % interval === 0;
}

/** Whether the card changed something for this player. */
export function reactionInvolves(event: ReactionEvent, playerId: string) {
  return [event.sourcePlayerId, event.targetPlayerId, event.leaderId, event.recipientId, ...(event.targetPlayerIds || [])].includes(playerId);
}
