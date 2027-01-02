import { useEffect } from 'react';
import { createRoom, fetchRoomInfo, getSocket, joinRoom, loadDisplayRoom, loadDisplayToken, saveDisplayRoom } from '../services/socket';
import { useRoomStore } from '../store/roomStore';

const RETRY_MS = 4000;

/** After a reload the TV goes back to its game, unless it is over and its GM has left. */
async function findPreviousRoom(): Promise<string | null> {
  const code = loadDisplayRoom();
  if (!code) return null;
  try {
    const room = await fetchRoomInfo(code);
    return room.status === 'finished' && !room.gmConnected ? null : code;
  } catch (error) {
    // Without an answer we cannot tell: keep the room and try again. Only a missing room is given up.
    if (/not found/i.test((error as Error).message)) return null;
    throw error;
  }
}

async function openRoom(previous: string | null) {
  const roomCode = previous ?? await createRoom();
  getSocket();
  const ack = await joinRoom({ roomCode, role: 'display', token: (previous && loadDisplayToken(previous)) || undefined });
  if (!ack?.success) throw new Error(ack?.error?.message || 'join failed');
  saveDisplayRoom(roomCode);
  useRoomStore.getState().setError(null);
}

/** Nobody touches the TV: it opens its room, keeps trying without connection and starts over when the GM closes it. */
export function useTvRoom() {
  useEffect(() => {
    let active = true;
    let timer: number | undefined;

    const open = async (keepRoom: boolean) => {
      try {
        const previous = keepRoom ? await findPreviousRoom() : null;
        if (active) await openRoom(previous);
      } catch (error) {
        if (!active) return;
        useRoomStore.getState().setError((error as Error).message);
        timer = window.setTimeout(() => { void open(keepRoom); }, RETRY_MS);
      }
    };
    const onClosed = () => {
      // A clean page also leaves the old room's messages behind. The sound stays on: no reload.
      saveDisplayRoom(null);
      getSocket().disconnect();
      useRoomStore.getState().reset();
      getSocket().connect();
      void open(false);
    };

    // Deferred so that a mount undone at once (React StrictMode) does not open two rooms.
    timer = window.setTimeout(() => { void open(true); }, 0);
    window.addEventListener('hitback:room-closed', onClosed);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener('hitback:room-closed', onClosed);
    };
  }, []);
}
