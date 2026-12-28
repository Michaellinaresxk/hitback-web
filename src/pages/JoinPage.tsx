import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { joinRoom, getSocket } from '../services/socket';
import { useRoomStore } from '../store/roomStore';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function JoinPage() {
  const nav = useNavigate();
  const { lastError } = useRoomStore();
  const [creating, setCreating] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [role, setRole] = useState<'display'|'player'>('display');
  const [playerId, setPlayerId] = useState('player_1');
  const [name, setName] = useState('');

  const createRoom = async () => {
    setCreating(true);
    try {
      const res = await fetch(`${API}/api/v2/game/realtime/room`, { method:'POST' });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || 'No se pudo crear sala');
      const roomCode = data.roomCode;
      getSocket();
      // join as GM lobby (controls + receives state)
      await joinRoom({ roomCode, role:'gm' });
      useRoomStore.getState().setIdentity({ roomCode, role:'gm' });
      setCreatedCode(roomCode);
      setJoinCode(roomCode);
    } catch (e:any) {
      useRoomStore.getState().setError(e.message || 'Error creando sala');
    } finally {
      setCreating(false);
    }
  };

  const onJoin = async () => {
    if (!joinCode.trim()) return;
    const ack = await joinRoom({ roomCode: joinCode.trim(), role, playerId: role==='player'?playerId:undefined, displayName: name||undefined });
    if (ack?.success) nav(role === 'display' ? '/display' : '/play');
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', display:'grid', gap:16 }}>
      <div style={card}>
        <h2 style={{margin:0, fontSize:22}}>Sala Streaming</h2>
        <p style={{opacity:.75}}>Crea la sala y comparte el código. Los jugadores se agregan desde Expo (GM).</p>
        <div style={{marginTop:12, display:'flex', gap:8}}>
          <button onClick={createRoom} disabled={creating} style={btn}>{creating ? 'Creando sala...' : 'Crear sala'}</button>
          {createdCode && <button onClick={()=>nav('/display')} style={btn}>Ir a pantalla</button>}
        </div>
        {createdCode && (
          <div style={{marginTop:14, background:'#0f1530', padding:16, borderRadius:12, textAlign:'center', border:'1px solid #2a335a'}}>
            <div style={{opacity:.7, fontSize:12}}>ROOM CODE</div>
            <div style={{fontSize:52, fontWeight:900, letterSpacing:4}}>{createdCode}</div>
            <div style={{opacity:.7, fontSize:12, marginTop:8}}>Pon este código en Expo (modo Streaming)</div>
          </div>
        )}
        {lastError && <div style={{marginTop:10, color:'#ff9aa8'}}>{lastError}</div>}
      </div>

      <div style={card}>
        <h2 style={{marginTop:0, fontSize:18}}>Entrar con código</h2>
        <div style={{display:'grid', gap:10}}>
          <label>Código<input value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} style={inp}/></label>
          <label>Rol<select value={role} onChange={e=>setRole(e.target.value as any)} style={inp}><option value="display">Display (TV / web)</option><option value="player">Player (celular)</option></select></label>
          {role==='player' && <label>Player ID<input value={playerId} onChange={e=>setPlayerId(e.target.value)} style={inp} placeholder="player_1"/></label>}
          {role==='player' && <label>Nombre<input value={name} onChange={e=>setName(e.target.value)} style={inp} placeholder="Ana"/></label>}
        </div>
        <div style={{marginTop:14}}>
          <button onClick={onJoin} style={btn}>Entrar</button>
        </div>
      </div>
    </div>
  );
}
const inp: React.CSSProperties = { width:'100%', marginTop:4, padding:'10px 12px', borderRadius:10, border:'1px solid #3a4678', background:'#0f1530', color:'#fff' };
const btn: React.CSSProperties = { padding:'10px 16px', borderRadius:10, border:'1px solid #2d6cdf', background:'#2d6cdf', color:'#fff', fontWeight:700 };
const card: React.CSSProperties = { background:'#151b31', padding:20, borderRadius:14, border:'1px solid #2a335a' };
