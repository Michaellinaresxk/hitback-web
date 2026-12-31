import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { joinRoom, getSocket, fetchRoomInfo, loadPlayerToken, loadLastPlayerId, clearPlayerToken } from '../services/socket';
import { useRoomStore } from '../store/roomStore';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';
type RoomInfo = { roomCode:string; sessionId:string|null; sessionBound:boolean; status:string; gmConnected:boolean; players:Array<{id:string;name:string;connected:boolean;claimed:boolean;score:number}> };

export default function JoinPage() {
  const nav = useNavigate();
  const [search] = useSearchParams();
  const { lastError } = useRoomStore();
  const [creating, setCreating] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState((search.get('code') || '').toUpperCase());
  const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [showGmTools, setShowGmTools] = useState(false);
  const fromQr = !!(search.get('code') || '').trim();

  const shareUrl = useMemo(() => {
    const code = (joinCode || createdCode || '').trim().toUpperCase();
    if (!code) return '';
    return `${window.location.origin}/join?code=${encodeURIComponent(code)}`;
  }, [joinCode, createdCode]);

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
      useRoomStore.getState().setError(e.message || 'No se encontró la sala');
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

  const createRoom = async () => {
    setCreating(true);
    try {
      const res = await fetch(`${API}/api/v2/game/realtime/room`, { method:'POST' });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || 'No se pudo crear sala');
      const roomCode = data.roomCode;
      getSocket();
      // Join as display (public screen). GM role is reserved for Expo controller.
      await joinRoom({ roomCode, role:'display' });
      useRoomStore.getState().setIdentity({ roomCode, role:'display' });
      setCreatedCode(roomCode);
      setJoinCode(roomCode);
      await loadRoom(roomCode);
    } catch (e:any) {
      useRoomStore.getState().setError(e.message || 'Error creando sala');
    } finally {
      setCreating(false);
    }
  };

  const onJoinDisplay = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const ack = await joinRoom({ roomCode: code, role: 'display' });
    if (ack?.success) nav('/display');
  };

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
          useRoomStore.getState().setError('El asiento estaba reclamado en otro dispositivo. Pide al GM que lo libere.');
        }
      }
    } finally {
      setJoiningId(null);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try { await navigator.clipboard.writeText(shareUrl); } catch {}
  };

  const lastPlayerId = joinCode ? loadLastPlayerId(joinCode) : null;

  return (
    <div className="hb-page" style={{ maxWidth: 860, margin: '0 auto', display:'grid', gap:16, padding:'12px' }}>
      <div style={card}>
        <h2 style={{margin:0, fontSize:22}}>Unirse a sala (jugador)</h2>
        <p style={{opacity:.75, marginTop:8}}>Escanea el QR o abre el link del GM, escribe el código y elige tu nombre.</p>
        <div style={{display:'flex', gap:10, flexWrap:'wrap', alignItems:'end'}}>
          <label style={{flex:'1 1 220px'}}>Código de sala
            <input value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} style={inp} placeholder="ABC123" />
          </label>
          <button onClick={() => loadRoom(joinCode)} style={btnSecondary} disabled={loadingRoom}>{loadingRoom ? 'Buscando...' : 'Buscar sala'}</button>
        </div>

        {roomInfo && (
          <div style={{marginTop:16}}>
            <div style={{display:'flex', gap:10, flexWrap:'wrap', alignItems:'center', marginBottom:10}}>
              <span style={pill}>Sala {roomInfo.roomCode}</span>
              <span style={pill}>{roomInfo.sessionBound ? `Sesión: ${roomInfo.status}` : 'Esperando a que el GM cree la sesión'}</span>
              <span style={pill}>{roomInfo.gmConnected ? 'GM conectado' : 'GM no conectado'}</span>
            </div>

            {!roomInfo.sessionBound && (
              <div style={notice}>La sala existe, pero el GM todavía no la vinculó a una partida. Cuando el GM cree la sesión en Expo (modo Streaming) con este código, aparecerán los nombres aquí.</div>
            )}

            {roomInfo.sessionBound && roomInfo.players.length === 0 && (
              <div style={notice}>La sesión no tiene jugadores todavía.</div>
            )}

            {roomInfo.players.length > 0 && (
              <div style={{display:'grid', gap:10}}>
                <div style={{fontWeight:700}}>Elige tu nombre</div>
                {roomInfo.players.map((p) => {
                  const isMe = lastPlayerId === p.id;
                  const busy = joiningId === p.id;
                  return (
                    <button key={p.id} onClick={() => onClaimPlayer(p.id)} disabled={busy} style={{...playerBtn, borderColor: isMe ? '#34D399' : '#3a4678', background: isMe ? '#123126' : '#0f1530'}}>
                      <span style={{fontWeight:800, fontSize:18}}>{p.name}</span>
                      <span style={{opacity:.8, fontSize:13}}>
                        {busy ? 'Entrando...' : p.connected ? '🟢 conectado' : (p.claimed ? '🔒 reclamado (usa este dispositivo)' : '⚪ disponible')}
                        {isMe ? ' · tu dispositivo' : ''}
                      </span>
                    </button>
                  );
                })}
                <div style={{fontSize:12, opacity:.7}}>Si elegiste el nombre equivocado o cambiaste de celular, pídele al GM que libere tu asiento.</div>
              </div>
            )}
          </div>
        )}
        {lastError && <div style={{marginTop:10, color:'#ff9aa8'}}>{lastError}</div>}
      </div>

      {(!fromQr || showGmTools) ? (
      <div style={card}>
        <h2 style={{marginTop:0, fontSize:18}}>Soy GM / pantalla</h2>
        <p style={{opacity:.75}}>Crea la sala, compártela y luego vincúlala desde Expo (modo Streaming) usando el mismo código.</p>
        <div style={{marginTop:12, display:'flex', gap:8, flexWrap:'wrap'}}>
          <button onClick={createRoom} disabled={creating} style={btn}>{creating ? 'Creando sala...' : 'Crear sala'}</button>
          <button onClick={onJoinDisplay} disabled={!joinCode.trim()} style={btnSecondary}>Entrar como Display (TV)</button>
          {createdCode && <button onClick={()=>nav('/display')} style={btnSecondary}>Ir a pantalla</button>}
        </div>
        {(createdCode || joinCode) && shareUrl && (
          <div style={{marginTop:14, background:'#0f1530', padding:16, borderRadius:12, border:'1px solid #2a335a', display:'grid', gap:12}}>
            <div style={{textAlign:'center'}}>
              <div style={{opacity:.7, fontSize:12}}>ROOM CODE</div>
              <div style={{fontSize:52, fontWeight:900, letterSpacing:4}}>{(createdCode || joinCode).toUpperCase()}</div>
            </div>
            <div style={{textAlign:'center'}}>
              <img alt="QR para unirse" src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(shareUrl)}`} style={{width:220, height:220, borderRadius:12, background:'#fff', padding:8}} />
            </div>
            <div style={{fontSize:13, wordBreak:'break-all', opacity:.85, textAlign:'center'}}>{shareUrl}</div>
            <div style={{display:'flex', justifyContent:'center'}}><button onClick={copyLink} style={btnSecondary}>Copiar link</button></div>
            <div style={{opacity:.7, fontSize:12, textAlign:'center'}}>Pon este código en Expo (modo Streaming). Los jugadores escanean el QR y eligen su nombre.</div>
          </div>
        )}
      </div>
      ) : (
        <div style={{textAlign:'center'}}>
          <button onClick={() => setShowGmTools(true)} style={{...btnSecondary, opacity:.8}}>Soy GM / pantalla</button>
        </div>
      )}
    </div>
  );
}
const inp: React.CSSProperties = { width:'100%', marginTop:4, padding:'10px 12px', borderRadius:10, border:'1px solid #3a4678', background:'#0f1530', color:'#fff' };
const btn: React.CSSProperties = { padding:'10px 16px', borderRadius:10, border:'1px solid #2d6cdf', background:'#2d6cdf', color:'#fff', fontWeight:700, cursor:'pointer' };
const btnSecondary: React.CSSProperties = { padding:'10px 16px', borderRadius:10, border:'1px solid #3a4678', background:'#1a2342', color:'#fff', fontWeight:700, cursor:'pointer' };
const card: React.CSSProperties = { background:'#151b31', padding:20, borderRadius:14, border:'1px solid #2a335a' };
const notice: React.CSSProperties = { background:'#1a2342', border:'1px solid #3a4678', padding:12, borderRadius:10, color:'#dbe4ff' };
const pill: React.CSSProperties = { padding:'4px 10px', borderRadius:999, background:'#24305f', fontSize:12 };
const playerBtn: React.CSSProperties = { display:'flex', justifyContent:'space-between', alignItems:'center', gap:12, padding:'14px 16px', borderRadius:12, border:'1px solid #3a4678', color:'#fff', cursor:'pointer', textAlign:'left' };
