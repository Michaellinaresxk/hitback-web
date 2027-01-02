import type { PublicState } from '../types';

/** How long the TV shows each B-SIDE moment. Same value in the Expo app (StreamingControl). */
export const BSIDE_MS = 11000;

export type BSideMoment = { kind: 'back' | 'in'; playerIds: string[] };

/** What the TV has to tell about B-SIDE in this round: first the comeback, then who enters. */
export function bSideMoments(state?: PublicState | null): BSideMoment[] {
  const event = state?.bSide;
  if (!event || event.round !== state.round) return [];
  const moments: BSideMoment[] = [];
  if (event.comebackId) moments.push({ kind: 'back', playerIds: [event.comebackId] });
  if (event.activatedIds.length > 0) moments.push({ kind: 'in', playerIds: event.activatedIds });
  return moments;
}
