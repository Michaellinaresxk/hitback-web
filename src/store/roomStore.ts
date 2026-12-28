import { create } from 'zustand';
import type { Presence, PublicState, BuzzEntry, Role } from '../types';

type RoomStore = {
  connected: boolean;
  role: Role | null;
  roomCode: string;
  sessionId: string;
  gmToken: string | null;
  playerId: string | null;
  playerToken: string | null;
  displayToken: string | null;
  presence: Presence | null;
  publicState: PublicState | null;
  ranking: BuzzEntry[];
  phase: string;
  lastError: string | null;
  lastAnswer: any;
  setConnected: (v: boolean) => void;
  setIdentity: (p: Partial<Pick<RoomStore,'role'|'roomCode'|'sessionId'|'gmToken'|'playerId'|'playerToken'|'displayToken'>>) => void;
  setPresence: (p: Presence | null) => void;
  setPublicState: (s: PublicState | null) => void;
  setRanking: (r: BuzzEntry[]) => void;
  setPhase: (p: string) => void;
  setError: (e: string | null) => void;
  setLastAnswer: (a: any) => void;
  reset: () => void;
};

const initial = {
  connected: false, role: null, roomCode: '', sessionId: '', gmToken: null, playerId: null, playerToken: null, displayToken: null,
  presence: null, publicState: null, ranking: [], phase: '-', lastError: null, lastAnswer: null,
};

export const useRoomStore = create<RoomStore>((set) => ({
  ...initial,
  setConnected: (connected) => set({ connected }),
  setIdentity: (p) => set(p),
  setPresence: (presence) => set({ presence }),
  setPublicState: (publicState) => set({ publicState, ranking: publicState?.buzz?.ranking || [] }),
  setRanking: (ranking) => set({ ranking }),
  setPhase: (phase) => set({ phase }),
  setError: (lastError) => set({ lastError }),
  setLastAnswer: (lastAnswer) => set({ lastAnswer }),
  reset: () => set(initial),
}));
