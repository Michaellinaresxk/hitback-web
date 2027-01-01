export type Role = 'display' | 'player' | 'gm';
export type PlayerPresence = { playerId: string; name: string; connected: boolean };
export type Presence = { gm: { connected: boolean }; displays: { connectedCount: number }; players: PlayerPresence[] };
export type BuzzEntry = { playerId: string; roundId: string; receivedAtServer: number; rank: number; clientPressedAt?: number | null };
export type RoundBet = { tokenValue: number; usedAt?: string };
export type PlayerEffects = {
  isFrozen?: boolean; frozenRoundsLeft?: number; lossStreak?: number; bSideActive?: boolean;
  stopBlastActive?: boolean; duelActive?: boolean; duelOpponentId?: string | null;
  alliancePartnerId?: string | null; featuringPartnerId?: string | null; recordDealSignedId?: string | null;
};
/** Result of the last Reaction Card, as settled by the server. */
export type ReactionEvent = {
  cardType: string; sourcePlayerId: string; targetPlayerId?: string | null; round: number;
  action?: string; noEffect?: boolean; reason?: string; deduction?: number; leaderId?: string; recipientId?: string;
  targetPlayerIds?: string[]; effectId?: string;
};
export type PublicState = {
  sessionId: string; roomCode: string; status: string; mode?: string; round: number;
  players: Array<{ id: string; name: string; score: number; boardPosition: number; hype?: number; connected?: boolean; isFrozen?: boolean; availableTokens?: number[]; effects?: PlayerEffects }>;
  currentRound?: { roundNumber?: number; status?: string; bets?: Record<string, RoundBet>; question?: { type?: string; text?: string; options?: any[]; points?: number; icon?: string }; track?: { id?: string; title?: string; artist?: string; audioUrl?: string | null; audioSource?: string | null } } | null;
  config?: { backstageInterval?: number };
  hype?: { max: number; rewards: number[] };
  pendingCityDecision?: { playerId: string; position: number } | null;
  backstageCard?: { playerId: string; cardType: string; position: number; cityId?: string | null } | null;
  lastReaction?: ReactionEvent | null;
  worldTourRoutes?: Record<string, Array<{ position: number; cityId: string; act?: string }>> | null;
  buzz?: { roundId: string; open: boolean; openAt: number; closeAt: number; closed: boolean; ranking: BuzzEntry[] } | null;
};
