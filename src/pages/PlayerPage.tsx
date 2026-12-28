import { useMemo, useState } from 'react';
import { useRoomStore } from '../store/roomStore';
import { buzzPress } from '../services/socket';

export default function PlayerPage() {
  const { connected, roomCode, playerId, publicState, ranking, phase, lastError } = useRoomStore();
  const [roundId, setRoundId] = useState('round_test_1');
  const me = useMemo(() => publicState?.players.find(p => p.id === playerId), [publicState, playerId]);
  const myRank = ranking.find(r => r.playerId === playerId);
  const buzzOpen = Boolean(publicState?.buzz?.open);

  return (
    <div style={{ display:'grid', gap:14, maxWidth:760 }}>
      <div style={card}>
        <div style={{display:'flex', gap:10, flexWrap:'wrap'}}>
          <span style={pill}>{connected ? '🟢 conectado' : '⚪ desconectado'}</span>
          <span style={pill}>Sala: {roomCode || '-'}</span>
          <span style={pill}>Jugador: {me?.name || playerId || '-'}</span>
          <span style={pill}>Fase: {phase}</span>
        </div>
        {lastError && <div style={{color:'#ff9aa8', marginTop:8}}>{lastError}</div>}
      </div>

      <div style={card}>
        <h2 style={h2}>Mi estado</h2>
        <div style={{fontSize:28, fontWeight:700}}>{me?.score ?? 0} <span style={{fontSize:14, opacity:.7}}>fans</span></div>
        <div style={{opacity:.75}}>Posición: {me?.boardPosition ?? '-'} {me?.isFrozen ? '· ❄️ frozen' : ''}</div>
      </div>

      <div style={{...card, textAlign:'center'}}>
        <h2 style={h2}>Buzz</h2>
        <div style={{marginBottom:10}}>
          <label style={{fontSize:12, opacity:.75}}>Round ID (MVP manual) </label>
          <input value={roundId} onChange={e=>setRoundId(e.target.value)} style={{padding:8, borderRadius:8, border:'1px solid #3a4678', background:'#0f1530', color:'#fff'}} />
        </div>
        <button
          onClick={() => buzzPress(roundId)}
          disabled={!buzzOpen || !!myRank}
          style={{ padding:'28px 40px', fontSize:34, fontWeight:900, borderRadius:18, border:'none', background: (!buzzOpen || !!myRank) ? '#555' : '#ff3b5c', color:'#fff', minWidth:260 }}
        >
          BUZZ
        </button>
        <div style={{marginTop:12, opacity:.85}}>
          {!buzzOpen && !myRank && 'Espera a que el GM abra el buzz'}
          {myRank && <span style={{color:'#7dffb2'}}>Buzz aceptado: #{myRank.rank}</span>}
          {buzzOpen && !myRank && '¡Buzz abierto!'}
        </div>
      </div>

      <div style={card}>
        <h2 style={h2}>Ranking</h2>
        {!ranking.length ? <div style={{opacity:.7}}>Sin buzz todavía</div> : (
          <ol style={{margin:0, paddingLeft:20}}>
            {ranking.map(r => <li key={r.playerId+r.rank}>#{r.rank} {publicState?.players.find(p=>p.id===r.playerId)?.name || r.playerId}</li>)}
          </ol>
        )}
      </div>
    </div>
  );
}
const card: React.CSSProperties = { background:'#151b31', border:'1px solid #2a335a', borderRadius:14, padding:16 };
const h2: React.CSSProperties = { margin:'0 0 10px', fontSize:16, color:'#cdd6ff' };
const pill: React.CSSProperties = { padding:'4px 10px', borderRadius:999, background:'#24305f', fontSize:12 };
