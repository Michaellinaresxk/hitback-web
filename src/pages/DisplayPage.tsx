import { useRoomStore } from '../store/roomStore';
import { getSocket } from '../services/socket';

export default function DisplayPage() {
  const { connected, roomCode, presence, publicState, ranking, phase, lastError } = useRoomStore();
  const buzzOpen = publicState?.buzz?.open;

  const gmEmit = (event: string, payload: any = {}) => {
    const s = getSocket();
    s.emit(event, payload, (ack: any) => {
      if (!ack?.success) useRoomStore.getState().setError(ack?.error?.message || 'Error');
    });
  };
  return (
    <div style={{ display:'grid', gap:14 }}>
      <div style={card}>
        <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
          <span style={pill}>{connected ? '🟢 conectado' : '⚪ desconectado'}</span>
          <span style={pill}>Sala: {roomCode || '-'}</span>
          <span style={pill}>Fase: {phase}</span>
          <span style={pill}>Round: {publicState?.round ?? '-'}</span>
          {buzzOpen && <span style={{...pill, background:'#7a1f2e'}}>BUZZ ABIERTO</span>}
        </div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap', marginTop:10}}>
          <button style={btn} onClick={() => gmEmit('gm:start_game')}>Start Game</button>
          <button style={btn} onClick={() => gmEmit('gm:next_round')}>Next Round</button>
        </div>
        <div style={{fontSize:12, opacity:.7, marginTop:8}}>Comparte el código <b>{roomCode || '-'}</b> para que entren players/display.</div>
        {lastError && <div style={{color:'#ff9aa8', marginTop:8}}>{lastError}</div>}
      </div>

      <div style={card}>
        <h2 style={h2}>Juego</h2>
        <div style={{display:'flex', gap:10, flexWrap:'wrap', marginBottom:8}}>
          <span style={pill}>Estado: {publicState?.status || '-'}</span>
          <span style={pill}>Ronda: {publicState?.round ?? '-'}</span>
        </div>
        {publicState?.currentRound?.question ? (
          <div>
            <div style={{opacity:.7, fontSize:12}}>Pregunta</div>
            <div style={{fontSize:28, fontWeight:800}}>{publicState.currentRound.question.text || publicState.currentRound.question.type || 'Ronda activa'}</div>
            <div style={{opacity:.7, marginTop:6}}>{publicState.currentRound.question.type}</div>
          </div>
        ) : (
          <div style={{opacity:.7}}>Esperando que el GM inicie la partida/ronda...</div>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.2fr .8fr', gap:14 }}>
        <div style={card}>
          <h2 style={h2}>Ranking Buzz</h2>
          {!ranking.length ? <div style={{opacity:.7}}>Esperando buzz...</div> : (
            <ol style={{margin:0, paddingLeft:20}}>
              {ranking.map((r) => (
                <li key={`${r.playerId}-${r.rank}`} style={{marginBottom:8, fontSize:20}}>
                  <b>#{r.rank}</b> {publicState?.players.find(p=>p.id===r.playerId)?.name || r.playerId}
                  <span style={{opacity:.6, fontSize:12, marginLeft:8}}>{new Date(r.receivedAtServer).toLocaleTimeString()}.{String(r.receivedAtServer%1000).padStart(3,'0')}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div style={card}>
          <h2 style={h2}>Presencia</h2>
          <div style={{marginBottom:8}}>GM: {presence?.gm.connected ? '🟢' : '⚪'} · Displays: {presence?.displays.connectedCount ?? 0}</div>
          <ul style={{margin:0, paddingLeft:18}}>
            {(presence?.players || []).map(p => <li key={p.playerId}>{p.connected?'🟢':'⚪'} {p.name} <span style={{opacity:.6}}>({p.playerId})</span></li>)}
          </ul>
        </div>
      </div>

      <div style={card}>
        <h2 style={h2}>Fans / Marcador</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:10}}>
          {(publicState?.players || []).map(p => (
            <div key={p.id} style={{background:'#0f1530', border:'1px solid #2a335a', borderRadius:12, padding:12}}>
              <div style={{fontWeight:700}}>{p.name}</div>
              <div style={{fontSize:28, margin:'6px 0'}}>{p.score} <span style={{fontSize:13,opacity:.7}}>fans</span></div>
              <div style={{opacity:.75, fontSize:13}}>posición: {p.boardPosition} {p.isFrozen?'· ❄️ frozen':''}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
const card: React.CSSProperties = { background:'#151b31', border:'1px solid #2a335a', borderRadius:14, padding:16 };
const h2: React.CSSProperties = { margin:'0 0 10px', fontSize:16, color:'#cdd6ff' };
const pill: React.CSSProperties = { padding:'4px 10px', borderRadius:999, background:'#24305f', fontSize:12 };
const btn: React.CSSProperties = { padding:'8px 12px', borderRadius:8, border:'1px solid #2d6cdf', background:'#2d6cdf', color:'#fff', fontWeight:700 };
