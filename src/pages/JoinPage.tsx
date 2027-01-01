import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ErrorNote from '../components/ErrorNote';
import { useI18n } from '../i18n/useI18n';
import { joinRoom, fetchRoomInfo, loadPlayerToken, loadLastPlayerId, clearPlayerToken } from '../services/socket';
import { useRoomStore } from '../store/roomStore';

type RoomInfo = Awaited<ReturnType<typeof fetchRoomInfo>>;

export default function JoinPage() {
  const { t } = useI18n();
  const nav = useNavigate();
  const [search] = useSearchParams();
  const { lastError } = useRoomStore();
  const [joinCode, setJoinCode] = useState((search.get('code') || '').toUpperCase());
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const loadRoom = async (code: string) => {
    const c = code.trim().toUpperCase();
    if (!c) { setRoomInfo(null); return; }
    setLoadingRoom(true);
    try {
      const info = await fetchRoomInfo(c);
      setRoomInfo(info);
      useRoomStore.getState().setError(null);
    } catch (e:any) {
      setRoomInfo(null);
      useRoomStore.getState().setError(e.message || 'room not found');
    } finally {
      setLoadingRoom(false);
    }
  };

  useEffect(() => {
    const c = (search.get('code') || '').trim().toUpperCase();
    if (c) {
      setJoinCode(c);
      loadRoom(c);
    }
  }, [search]);

  // Poll roster while waiting for GM/session or while on page
  useEffect(() => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const t = setInterval(() => { loadRoom(code).catch(() => {}); }, 3000);
    return () => clearInterval(t);
  }, [joinCode]);

  const onClaimPlayer = async (playerId: string) => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    setJoiningId(playerId);
    try {
      const saved = loadPlayerToken(code, playerId);
      const ack = await joinRoom({ roomCode: code, role:'player', playerId, token: saved || undefined });
      if (ack?.success) {
        nav('/play');
      } else {
        const msg = ack?.error?.message || '';
        if (saved && /token/i.test(msg)) {
          clearPlayerToken(code, playerId);
          useRoomStore.getState().setError('claimed');
        }
      }
    } finally {
      setJoiningId(null);
    }
  };

  const lastPlayerId = joinCode ? loadLastPlayerId(joinCode) : null;
  const seatStatus = (p: RoomInfo['players'][number]) => {
    if (joiningId === p.id) return t('join.entering');
    if (lastPlayerId === p.id) return t('join.yours');
    if (p.connected) return t('join.inGame');
    return p.claimed ? t('join.taken') : t('join.free');
  };

  return (
    <div className="hb-stack hb-narrow">
      <section className="hb-glass hb-panel hb-stack">
        <div className="hb-tight">
          <h1 className="hb-h2">{t('join.title')}</h1>
          <p className="hb-muted">{t('join.subtitle')}</p>
        </div>
        <form className="hb-tight" onSubmit={(e) => { e.preventDefault(); void loadRoom(joinCode); }}>
          <label htmlFor="room-code">{t('join.codeLabel')}</label>
          <input id="room-code" className="hb-input" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="ABC123" autoComplete="off" autoCapitalize="characters" />
          {!roomInfo && <button className="hb-btn primary block" disabled={loadingRoom || !joinCode.trim()}>{loadingRoom ? t('join.searching') : t('join.search')}</button>}
        </form>

        {roomInfo && roomInfo.players.length === 0 && <p className="hb-well">{t('join.notReady')}</p>}
        {roomInfo && roomInfo.players.length > 0 && (
          <div className="hb-tight">
            <h2 className="hb-h3">{t('join.pickName')}</h2>
            {roomInfo.players.map((p) => (
              <button key={p.id} className={`hb-option${lastPlayerId === p.id ? ' picked' : ''}`} disabled={joiningId === p.id} onClick={() => onClaimPlayer(p.id)}>
                <span className="letter">{p.name.slice(0, 1).toUpperCase()}</span>
                <span style={{ flex: 1 }}>{p.name}</span>
                <span className="hb-muted hb-small">{seatStatus(p)}</span>
              </button>
            ))}
            <p className="hb-muted hb-small">{t('join.help')}</p>
          </div>
        )}
        <ErrorNote error={lastError} />
      </section>

      {!search.get('code') && (
        <section className="hb-stack" style={{ padding: 18 }}>
          <div className="hb-tight"><h2 className="hb-h3">{t('join.hostTitle')}</h2><p className="hb-muted">{t('join.hostDesc')}</p></div>
          <div><Link to="/sala" className="hb-btn">{t('join.hostCta')}</Link></div>
        </section>
      )}
    </div>
  );
}
