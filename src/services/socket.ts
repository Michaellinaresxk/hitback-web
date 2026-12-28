import { io, Socket } from 'socket.io-client';
import { useRoomStore } from '../store/roomStore';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
let socket: Socket | null = null;

export function getSocket() {
  if (socket) return socket;
  socket = io(URL, { transports: ['websocket', 'polling'] });
  socket.on('connect', () => {
    useRoomStore.getState().setConnected(true);
    useRoomStore.getState().setError(null);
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
    console.log('[web] room:state', { sid, status: st.status, round: st.round, currentRound: st.currentRound?.roundNumber ?? null, hasCurrentRound: !!st.currentRound, players: st.players?.map((p:any)=>({id:p.id,score:p.score,boardPosition:p.boardPosition})), looksValid });
    if (!looksValid) {
      console.log('[web] ignoring invalid room:state');
      return;
    }
    // ignore bogus resets to null session after we already have one
    if (!sid && lastSession) {
      console.log('[web] ignoring null-session state after bound session');
      return;
    }
    if ((sid && sid !== lastSession) || (rn !== null && rn !== lastRound)) {
      console.log('[web] clearing lastAnswer due to session/round change', { sid, lastSession, rn, lastRound });
      useRoomStore.getState().setLastAnswer(null);
      if (rn !== null) lastRound = rn;
      if (sid) lastSession = sid;
    } else if (sid && !lastSession) {
      lastSession = sid;
    }
    useRoomStore.getState().setPublicState(st);
  });
  socket.on('round:phase', (m) => useRoomStore.getState().setPhase(`${m.phase} (${m.roundId})`));
  socket.on('round:answer_result', (m) => { console.log('[web] round:answer_result', m); useRoomStore.getState().setLastAnswer(m); });
  socket.on('round:audio_play', () => { console.log('[web] round:audio_play'); window.dispatchEvent(new CustomEvent('hitback:play-audio')); });
  socket.on('tour:show_venue', () => { console.log('[web] tour:show_venue'); window.dispatchEvent(new CustomEvent('hitback:tour-venue')); });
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
        useRoomStore.getState().setIdentity({
          role: ack.role, roomCode: ack.roomCode, sessionId: ack.sessionId,
          playerId: ack.playerId ?? null,
          playerToken: ack.issuedToken || payload.token || null,
          displayToken: ack.role === 'display' ? (ack.issuedToken || payload.token || null) : useRoomStore.getState().displayToken,
        });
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

export function syncRoom() {
  const s = getSocket();
  s.emit('room:sync', {});
}
