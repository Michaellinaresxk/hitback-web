import { io, Socket } from 'socket.io-client';
import { useRoomStore } from '../store/roomStore';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
let socket: Socket | null = null;

const PLAYER_TOKEN_KEY = (roomCode: string, playerId: string) => `hitback:playerToken:${roomCode}:${playerId}`;
const DISPLAY_TOKEN_KEY = (roomCode: string) => `hitback:displayToken:${roomCode}`;
const LAST_PLAYER_KEY = (roomCode: string) => `hitback:lastPlayer:${roomCode}`;

export function savePlayerToken(roomCode: string, playerId: string, token: string) {
  try {
    localStorage.setItem(PLAYER_TOKEN_KEY(roomCode.toUpperCase(), playerId), token);
    localStorage.setItem(LAST_PLAYER_KEY(roomCode.toUpperCase()), playerId);
  } catch {}
}
export function loadPlayerToken(roomCode: string, playerId: string): string | null {
  try { return localStorage.getItem(PLAYER_TOKEN_KEY(roomCode.toUpperCase(), playerId)); } catch { return null; }
}
export function loadLastPlayerId(roomCode: string): string | null {
  try { return localStorage.getItem(LAST_PLAYER_KEY(roomCode.toUpperCase())); } catch { return null; }
}
export function saveDisplayToken(roomCode: string, token: string) {
  try { localStorage.setItem(DISPLAY_TOKEN_KEY(roomCode.toUpperCase()), token); } catch {}
}
export function loadDisplayToken(roomCode: string): string | null {
  try { return localStorage.getItem(DISPLAY_TOKEN_KEY(roomCode.toUpperCase())); } catch { return null; }
}
// Only for this tab: after a reload the TV can go back to the game it was showing.
const DISPLAY_ROOM_KEY = 'hitback:displayRoom';
export function saveDisplayRoom(roomCode: string | null) {
  try { if (roomCode) sessionStorage.setItem(DISPLAY_ROOM_KEY, roomCode); else sessionStorage.removeItem(DISPLAY_ROOM_KEY); } catch { /* storage may be blocked: the TV just opens a new room */ }
}
export function loadDisplayRoom(): string | null {
  try { return sessionStorage.getItem(DISPLAY_ROOM_KEY); } catch { return null; }
}
export function clearPlayerToken(roomCode: string, playerId: string) {
  try { localStorage.removeItem(PLAYER_TOKEN_KEY(roomCode.toUpperCase(), playerId)); } catch {}
}

export function getSocket() {
  if (socket) return socket;
  socket = io(URL, { transports: ['websocket', 'polling'] });
  socket.on('connect', () => {
    useRoomStore.getState().setConnected(true);
    useRoomStore.getState().setError(null);
    // auto-rejoin on reconnect if we have identity
    const st = useRoomStore.getState();
    if (st.roomCode && st.role) {
      const token = st.role === 'player' ? (st.playerToken || (st.playerId ? loadPlayerToken(st.roomCode, st.playerId) : null))
        : st.role === 'display' ? (st.displayToken || loadDisplayToken(st.roomCode))
        : st.gmToken;
      socket?.emit('room:rejoin', {
        roomCode: st.roomCode,
        sessionId: st.sessionId || undefined,
        role: st.role,
        token: token || undefined,
        playerId: st.playerId || undefined,
      }, (ack: any) => {
        if (ack?.success && ack.state) useRoomStore.getState().setPublicState(ack.state);
      });
    }
  });
  socket.on('disconnect', () => useRoomStore.getState().setConnected(false));
  socket.on('room:presence', (m) => useRoomStore.getState().setPresence(m.presence));
  let lastRound: any = null;
  let lastSession: any = null;
  socket.on('room:state', (m) => {
    const st = m.state || m.publicState || null;
    if (!st) return;
    const rn = st?.currentRound?.roundNumber ?? null;
    const sid = st?.sessionId || null;
    const looksValid = !!sid || Array.isArray(st.players) || !!st.status;
    if (!looksValid) {
      return;
    }
    // ignore bogus resets to null session after we already have one
    if (!sid && lastSession) {
      return;
    }
    if ((sid && sid !== lastSession) || (rn !== null && rn !== lastRound)) {
      useRoomStore.getState().setLastAnswer(null);
      if (rn !== null) lastRound = rn;
      if (sid) lastSession = sid;
    } else if (sid && !lastSession) {
      lastSession = sid;
    }
    useRoomStore.getState().setPublicState(st);
  });
  socket.on('round:phase', (m) => useRoomStore.getState().setPhase(`${m.phase} (${m.roundId})`));
  socket.on('round:answer_result', (m) => { useRoomStore.getState().setLastAnswer(m); });
  socket.on('round:audio_play', () => { window.dispatchEvent(new CustomEvent('hitback:play-audio')); });
  socket.on('tour:show_venue', () => { window.dispatchEvent(new CustomEvent('hitback:tour-venue')); });
  socket.on('room:closed', () => { window.dispatchEvent(new CustomEvent('hitback:room-closed')); });
  socket.on('buzz:ranking', (m) => useRoomStore.getState().setRanking(m.ranking || []));
  socket.on('buzz:accepted', (m) => useRoomStore.getState().setPhase(`buzz accepted #${m.rank}`));
  socket.on('buzz:rejected', (m) => useRoomStore.getState().setError(`Buzz rechazado: ${m.code}`));
  socket.on('room:error', (m) => useRoomStore.getState().setError(`${m.code}: ${m.message}`));
  return socket;
}

export async function joinRoom(payload: any) {
  const s = getSocket();
  return new Promise<any>((resolve) => {
    s.emit('room:join', payload, (ack: any) => {
      if (ack?.success) {
        const token = ack.issuedToken || payload.token || null;
        useRoomStore.getState().setIdentity({
          role: ack.role, roomCode: ack.roomCode, sessionId: ack.sessionId,
          playerId: ack.playerId ?? null,
          playerToken: ack.role === 'player' ? token : useRoomStore.getState().playerToken,
          displayToken: ack.role === 'display' ? token : useRoomStore.getState().displayToken,
        });
        if (ack.role === 'player' && token && ack.roomCode && ack.playerId) savePlayerToken(ack.roomCode, ack.playerId, token);
        if (ack.role === 'display' && token && ack.roomCode) saveDisplayToken(ack.roomCode, token);
        if (ack.state) useRoomStore.getState().setPublicState(ack.state);
      } else {
        useRoomStore.getState().setError(ack?.error?.message || 'Join failed');
      }
      resolve(ack);
    });
  });
}

export function buzzPress(roundId: string) {
  const s = getSocket();
  s.emit('player:buzz_press', { roundId }, (ack: any) => {
    if (!ack?.success) useRoomStore.getState().setError(ack?.error?.code || 'buzz error');
  });
}

export async function sendPlayerAnswer(optionId: string) {
  const s = getSocket();
  return new Promise<any>((resolve) => {
    s.emit('player:answer', { optionId }, (ack: any) => {
      if (!ack?.success) {
        useRoomStore.getState().setError(ack?.error?.message || ack?.error?.code || 'No se pudo enviar respuesta');
      } else {
        useRoomStore.getState().setError(null);
      }
      resolve(ack);
    });
  });
}

export async function sendPlayerBet(tokenValue: number) {
  const s = getSocket();
  return new Promise<any>((resolve) => {
    s.emit('player:bet', { tokenValue }, (ack: any) => {
      if (!ack?.success) {
        useRoomStore.getState().setError(ack?.error?.message || ack?.error?.code || 'No se pudo registrar la apuesta');
      } else {
        useRoomStore.getState().setError(null);
      }
      resolve(ack);
    });
  });
}

type PlayerAction = 'gm:city_decision' | 'gm:reaction_use';

/** City and backstage actions. The server only accepts them from the player they belong to. */
export async function sendPlayerAction(event: PlayerAction, payload: Record<string, unknown>) {
  const s = getSocket();
  return new Promise<any>((resolve) => {
    s.emit(event, payload, (ack: any) => {
      useRoomStore.getState().setError(ack?.success ? null : (ack?.error?.message || ack?.error?.code || 'No se pudo completar la acción'));
      resolve(ack);
    });
  });
}

export function syncRoom() {
  const s = getSocket();
  s.emit('room:sync', {});
}

export async function fetchRoomInfo(roomCode: string) {
  const code = roomCode.trim().toUpperCase();
  const res = await fetch(`${URL}/api/v2/game/realtime/room/${encodeURIComponent(code)}`);
  const data = await res.json();
  if (!res.ok || !data?.success) throw new Error(data?.error || 'No se pudo cargar la sala');
  return data.room as { roomCode:string; sessionId:string|null; sessionBound:boolean; status:string; gmConnected:boolean; players:Array<{id:string;name:string;connected:boolean;claimed:boolean;score:number}> };
}

export async function createRoom(): Promise<string> {
  const res = await fetch(`${URL}/api/v2/game/realtime/room`, { method: 'POST' });
  const data = await res.json();
  if (!data?.success) throw new Error(data?.error || 'create failed');
  return data.roomCode;
}
