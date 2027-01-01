import type { PlayerEffects, ReactionEvent } from '../types';

type Translate = (path: string) => string;
export type EffectPlayer = { id: string; name: string; score?: number };

// Mirrors BACKSTAGE_LAST_POSITION in the server (constants/backstage.js).
const BACKSTAGE_LAST_POSITION = 18;
const MUTE_ROUNDS = 1;

export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}

const byId = (players: EffectPlayer[], id?: string | null) => players.find((p) => p.id === id)?.name;

const withScore = (players: EffectPlayer[], pick: (...scores: number[]) => number, excludeId?: string) => {
  const pool = players.filter((p) => p.id !== excludeId);
  const score = pick(...pool.map((p) => p.score ?? 0));
  return pool.filter((p) => (p.score ?? 0) === score);
};

/** What the card will do if it is used now, with the real player names. */
export function describeUpcomingEffect(t: Translate, cardType: string, holderId: string, players: EffectPlayer[]) {
  const leaders = withScore(players, Math.max);
  const isTied = leaders.length > 1;
  const holder = byId(players, holderId) ?? holderId;
  if (cardType === 'ROYALTIES' && leaders.some((p) => p.id === holderId)) return fill(t('cards.noEffect.ROYALTIES'), { holder });

  const everyLeader = leaders.map((p) => p.name).join(', ');
  const last = isTied ? [] : withScore(players, Math.min, leaders[0]?.id);
  return fill(t(`cards.effects.${cardType === 'COPYRIGHTS' ? 'COPYRIGHTS_PREVIEW' : cardType}`), {
    holder,
    target: t('cards.chosen'),
    leader: cardType === 'ARTIST_HOLD' || !isTied ? everyLeader : t('cards.somebody'),
    recipient: last.length === 1 ? last[0].name : t('cards.somebody'),
  });
}

/** What the card did, from the result settled by the server. */
export function describeReaction(t: Translate, event: ReactionEvent, players: EffectPlayer[]) {
  const key = event.reason === 'ALREADY_ACTIVE' ? event.reason : event.action === 'unfrozen' ? 'UNMUTE' : event.cardType;
  const leaderIds = event.leaderId ? [event.leaderId] : event.targetPlayerIds || [];
  return fill(t(`cards.${event.noEffect ? 'noEffect' : 'effects'}.${key}`), {
    holder: byId(players, event.sourcePlayerId) ?? event.sourcePlayerId,
    target: byId(players, event.targetPlayerId) ?? t('cards.somebody'),
    leader: leaderIds.map((id) => byId(players, id) ?? id).join(', '),
    recipient: byId(players, event.recipientId) ?? t('cards.somebody'),
    points: event.deduction ?? 0,
  });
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
