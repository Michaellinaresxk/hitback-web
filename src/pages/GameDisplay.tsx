import { useEffect, useRef, useState } from 'react';
import { getSocket, joinRoom } from '../services/socket';
import { useRoomStore } from '../store/roomStore';
import tourCitiesEs from '../data/tour-cities.es.json';
import tourUiEs from '../data/tour-ui.es.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function TourModal({ landingTile, landingCity, actName, winnerName, pendingCityDecision, decisionPlayer, hypeLevel, winnerPlayer }: any) {
  const [step, setStep] = useState<'travel'|'venue'>('travel');
  useEffect(() => {
    const handler = () => setStep('venue');
    window.addEventListener('hitback:tour-venue', handler);
    return () => window.removeEventListener('hitback:tour-venue', handler);
  }, []);
  return (
    <div style={modalOverlay}>
      <div style={modalCard}>
        {step === 'travel' ? (
          <div style={{textAlign:'center', padding:'30px 10px'}}>
            <div style={{fontSize:90, marginBottom:10}}>✈️</div>
            <div style={pill('#7C3AED')}>PRÓXIMA PARADA</div>
            <div style={{fontSize:'clamp(34px,5vw,64px)', fontWeight:900, lineHeight:1.1, marginTop:18}}>
              {winnerName} viaja a<br />{landingTile.emoji} {landingCity?.city || landingTile.cityId}
            </div>
            <div style={{fontSize:24, opacity:.85, marginTop:12}}>{landingCity?.country || ''} {landingCity?.venue ? `· ${landingCity.venue}` : ''}</div>
            <div style={{opacity:.7, marginTop:10}}>Parada {landingTile.position} / 20 {actName ? `· ${actName}` : ''}</div>
            <div style={{marginTop:28, opacity:.7, fontSize:16}}>El control continúa desde el celular...</div>
          </div>
        ) : (
          <div>
            <div style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'center', flexWrap:'wrap'}}>
              <div style={pill('#7C3AED')}>📍 {landingCity?.city || landingTile.cityId}</div>
              <div style={{opacity:.75, fontSize:14}}>{actName || ''}</div>
            </div>
            <div style={{fontSize:'clamp(32px,4.5vw,56px)', fontWeight:900, lineHeight:1.1, marginTop:14}}>
              {landingTile.emoji} {landingCity?.venue || landingCity?.city || landingTile.cityId}
            </div>
            <div style={{fontSize:20, opacity:.85, marginTop:8}}>{landingCity?.country || ''}</div>

            <div style={{marginTop:18, padding:20, borderRadius:16, background:'#0F1530', border:'1px solid #2A335A', fontSize:22, lineHeight:1.6}}>
              {landingCity?.realFact || landingCity?.story || 'Nueva parada del tour.'}
            </div>

            {pendingCityDecision && pendingCityDecision.playerId === winnerPlayer?.id && (
              <div style={{marginTop:18, padding:18, borderRadius:16, background:'linear-gradient(180deg,#2a1a4a,#151b31)', border:'1px solid #8B5CF6'}}>
                <div style={label}>Decisión de hype</div>
                <div style={{fontSize:22, fontWeight:900, marginTop:8}}>¿Qué hace {decisionPlayer?.name || 'el jugador'}?</div>
                <div style={{opacity:.8, marginTop:6}}>Hype actual: {hypeLevel}/5 · Elige desde el celular</div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14}}>
                  <div style={{background:'#0F1530', border:'1px solid #60A5FA', borderRadius:14, padding:16}}>
                    <div style={{fontSize:22, fontWeight:900}}>📣 Teaser</div>
                    <div style={{opacity:.8, marginTop:6}}>Sube hype.</div>
                  </div>
                  <div style={{background:'#0F1530', border:'1px solid #F59E0B', borderRadius:14, padding:16}}>
                    <div style={{fontSize:22, fontWeight:900}}>💿 Lanzar disco</div>
                    <div style={{opacity:.8, marginTop:6}}>Convierte hype en fans.</div>
                  </div>
                </div>
              </div>
            )}

            <div style={{marginTop:22, opacity:.7, fontSize:16}}>Continúa desde el celular.</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GameDisplay() {
  const { connected, roomCode, publicState, lastError, lastAnswer } = useRoomStore();
  const [creating, setCreating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioTimerRef = useRef<number | null>(null);
  const AUDIO_LIMIT_MS = 8000;

  const round = publicState?.currentRound;
  const question = round?.question;
  const options = (question?.options || []) as any[];
  const players = (publicState?.players || []) as any[];
  const audioUrl = round?.track?.audioUrl || null;
  const roundKey = `${publicState?.sessionId || ''}-${round?.roundNumber || ''}-${audioUrl || ''}`;

  useEffect(() => {
    const a = audioRef.current;
    if (audioTimerRef.current) { window.clearTimeout(audioTimerRef.current); audioTimerRef.current = null; }
    if (a) {
      a.pause();
      a.currentTime = 0;
      a.src = audioUrl || '';
      a.load();
    }
    setIsPlaying(false);
    // Auto-play on new round if we already unlocked audio
    if (audioUnlocked && audioUrl) {
      setTimeout(() => { audioRef.current?.play().catch(() => {}); }, 250);
    }
  }, [roundKey]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => {
      setIsPlaying(true);
      if (audioTimerRef.current) window.clearTimeout(audioTimerRef.current);
      audioTimerRef.current = window.setTimeout(() => {
        if (audioRef.current) { audioRef.current.pause(); }
      }, AUDIO_LIMIT_MS);
    };
    const onPause = () => {
      setIsPlaying(false);
      if (audioTimerRef.current) { window.clearTimeout(audioTimerRef.current); audioTimerRef.current = null; }
    };
    const onEnded = () => {
      setIsPlaying(false);
      if (audioTimerRef.current) { window.clearTimeout(audioTimerRef.current); audioTimerRef.current = null; }
    };
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('ended', onEnded);
    return () => { a.removeEventListener('play', onPlay); a.removeEventListener('pause', onPause); a.removeEventListener('ended', onEnded); };
  }, []);

  useEffect(() => {
    const handler = async () => {
      const a = audioRef.current;
      if (!a || !audioUrl) return;
      try { a.currentTime = 0; await a.play(); } catch {}
    };
    window.addEventListener('hitback:play-audio', handler);
    return () => window.removeEventListener('hitback:play-audio', handler);
  }, [audioUrl]);

  const createRoom = async () => {
    setCreating(true);
    try {
      const res = await fetch(`${API}/api/v2/game/realtime/room`, { method:'POST' });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || 'No se pudo crear sala');
      getSocket();
      await joinRoom({ roomCode: data.roomCode, role:'gm' });
      useRoomStore.getState().setIdentity({ roomCode: data.roomCode, role:'gm' });
      useRoomStore.getState().setLastAnswer(null);
      useRoomStore.getState().setError(null);
    } catch (e:any) {
      useRoomStore.getState().setError(e.message || 'Error creando sala');
    } finally { setCreating(false); }
  };

  const unlockAudio = async () => {
    const a = audioRef.current;
    if (!a) { setAudioUnlocked(true); return; }
    try {
      a.muted = false;
      if (audioUrl) {
        if (a.src !== audioUrl) a.src = audioUrl;
        await a.play().catch(() => {});
      } else {
        // unlock with a tiny silent gesture-safe no-op; don't disrupt state
        a.pause();
      }
      setAudioUnlocked(true);
    } catch {
      setAudioUnlocked(true);
    }
  };

  const isCorrectAnswer = !!(lastAnswer?.correct ?? lastAnswer?.isCorrect);
  const isRoundResolved = !!(lastAnswer?.roundResolved ?? lastAnswer?.resolved ?? isCorrectAnswer);
  const winnerName = lastAnswer?.playerId ? (players.find((p:any) => p.id === lastAnswer.playerId)?.name || lastAnswer?.playerName || 'Jugador') : null;
  const winnerPlayer = (isCorrectAnswer && lastAnswer?.playerId)
    ? (players.find((p:any) => p.id === lastAnswer.playerId) || { id: lastAnswer.playerId, name: lastAnswer.playerName || 'Jugador', boardPosition: 0, score: 0 })
    : null;
  const winnerRoute: any[] = (winnerPlayer && ((publicState as any)?.worldTourRoutes?.[winnerPlayer.id] || [])) || [];
  const winnerPos = Number((winnerPlayer as any)?.boardPosition ?? 0);
  const effectivePos = winnerPos > 0 ? winnerPos : (isCorrectAnswer && isRoundResolved ? 1 : 0);
  const landingTile = winnerPlayer && effectivePos > 0
    ? (winnerRoute.find((t:any) => t.position === effectivePos) || { position: effectivePos, cityId: `stop_${effectivePos}`, emoji: '🎵', act: 'tour' })
    : null;
  const tourKey = (isCorrectAnswer && isRoundResolved && winnerPlayer && effectivePos > 0) ? `${lastAnswer?.playerId}-${effectivePos}-${publicState?.round ?? 0}` : null;
  const showTourModal = !!(isCorrectAnswer && isRoundResolved && winnerPlayer && effectivePos > 0 && tourKey);
  if (lastAnswer) console.log('[web] render state', { correct: lastAnswer?.correct, roundResolved: lastAnswer?.roundResolved, playerId: lastAnswer?.playerId, playersCount: players.length, playerIds: players.map((p:any)=>p.id), winnerPlayer, boardPosition: winnerPlayer?.boardPosition, effectivePos, hasRoute: winnerRoute.length, landingTile, showTourModal, tourKey });

  const getCity = (cityId?: string) => {
    if (!cityId) return null;
    const c = (tourCitiesEs as any)[cityId] || {};
    return { id: cityId, ...c };
  };
  const landingCity = getCity(landingTile?.cityId);
  const actName = landingTile?.act ? ((tourUiEs as any)?.tour?.acts?.[landingTile.act]?.name || landingTile.act) : null;
  const pendingCityDecision = (publicState as any)?.pendingCityDecision || null;
  const decisionPlayer = pendingCityDecision ? players.find((p:any)=>p.id===pendingCityDecision.playerId) : null;
  const hypeRewards: number[] = ((publicState as any)?.hype?.rewards || []) as number[];
  const hypeLevel = decisionPlayer?.hype ?? 0;
  const isFinished = publicState?.status === 'finished' || !!lastAnswer?.gameOver;
  const rankedPlayers = [...players].sort((a:any,b:any)=>(b.score ?? 0) - (a.score ?? 0));
  const gameWinner = rankedPlayers[0] || null;

  return (
    <div style={page}>
      <audio ref={audioRef} preload="auto" playsInline />
      <div style={topBar}>
        <div>
          <div style={brand}>HITBACK <span style={{color:'#E879F9'}}>Streaming</span></div>
          <div style={{opacity:.7, fontSize:14}}>Pantalla de juego (TV/web) · El celular controla</div>
        </div>
        <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
          <div style={pill(connected ? '#1f6f4a' : '#3a3a3a')}>{connected ? '🟢 Conectado' : '⚪ Desconectado'}</div>
          {roomCode && <div style={pill('#2D2A5A')}>Sala {roomCode}</div>}
        </div>
      </div>

      {!roomCode ? (
        <div style={{...card, textAlign:'center', padding:48}}>
          <h2 style={{margin:'0 0 10px', fontSize:42}}>Crea una sala</h2>
          <p style={{opacity:.75, marginBottom:24, fontSize:18}}>Muestra este código y conéctate desde Expo.</p>
          <button style={btnPrimary} onClick={createRoom} disabled={creating}>{creating?'Creando...':'Crear sala'}</button>
        </div>
      ) : (
        <>
          {!publicState?.sessionId && (
            <div style={{...card, textAlign:'center', padding:'36px 24px', marginBottom:16, backgroundImage:'linear-gradient(180deg, rgba(10,10,30,.35), rgba(10,10,30,.85)), url(https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center'}}>
              <div style={{opacity:.8, fontSize:16, marginBottom:8, letterSpacing:2}}>CÓDIGO DE SALA</div>
              <div style={{fontSize:'clamp(64px, 12vw, 160px)', fontWeight:900, letterSpacing:10, lineHeight:1, color:'#F8FAFC', textShadow:'0 8px 30px rgba(0,0,0,.45)'}}>{roomCode}</div>
              <div style={{marginTop:18, fontSize:22, opacity:.9}}>Escribe este código en Expo (modo Streaming)</div>
              <div style={{marginTop:16, opacity:.65, fontSize:14}}>Conecta Expo para empezar. El sonido se activa después.</div>
            </div>
          )}

          {publicState?.sessionId && (
            <div style={{...card, padding:0, marginBottom:16, overflow:'hidden', minHeight:180, backgroundImage:'linear-gradient(90deg, rgba(10,10,30,.75), rgba(10,10,30,.25)), url(https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center'}}>
              <div style={{padding:'28px 28px', display:'flex', justifyContent:'space-between', alignItems:'end', gap:16, flexWrap:'wrap', minHeight:180}}>
                <div>
                  <div style={{fontSize:14, letterSpacing:2, opacity:.75, fontWeight:800}}>WORLD TOUR</div>
                  <div style={{fontSize:'clamp(28px,4vw,48px)', fontWeight:900, marginTop:6}}>El escenario está listo</div>
                  <div style={{opacity:.8, marginTop:6, fontSize:16}}>Ronda {publicState?.round ?? 0} · {publicState?.status === 'playing' ? 'En juego' : 'Preparando tour'}</div>
                </div>
                <div style={pill('#1E1B4B')}>Sala {roomCode}</div>
              </div>
            </div>
          )}

          <div style={grid}>
            <div style={{...card, minHeight:460}}>
              <div style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'center', flexWrap:'wrap', marginBottom:10}}>
                <div>
                  <div style={label}>Ronda</div>
                  <div style={{fontSize:22, fontWeight:800}}>{publicState?.round ?? 0} · {publicState?.status || 'lobby'}</div>
                </div>
                <div style={{display:'flex', gap:10, alignItems:'center'}}>
                  {audioUnlocked ? <div style={pill('#14532D')}>🔊 Sonido listo</div> : <div style={pill('#78350F')}>🔇 Sonido pendiente</div>}
                </div>
              </div>

              {question ? (
                <>
                  <div style={label}>Pregunta</div>
                  <div style={{fontSize:'clamp(30px,4.5vw,56px)', fontWeight:900, lineHeight:1.1, margin:'8px 0 10px'}}>{question.text || question.type}</div>
                  <div style={{opacity:.75, marginBottom:22, fontSize:18}}>{question.icon || '🎵'} {question.type} · {question.points || 1} punto</div>

                  <div style={{display:'flex', gap:12, alignItems:'center', marginBottom:22, flexWrap:'wrap'}}>
                    <div style={{...pill(isPlaying ? '#7C2D12' : '#1E293B'), fontSize:16, padding:'10px 16px'}}>
                      {isPlaying ? '🔊 Reproduciendo audio...' : (audioUrl ? '🎵 Audio listo' : 'Sin audio')}
                    </div>
                     {audioUrl && audioUnlocked && !isPlaying && (
                      <button style={{...btnPrimary, background:'#334155', borderColor:'#334155'}} onClick={() => { const a=audioRef.current; if(a){a.currentTime=0; a.play().catch(()=>{});} }}>Reproducir</button>
                    )}
                  </div>

                  {options.length > 0 ? (
                    <div style={{display:'grid', gap:14}}>
                      {options.map((opt:any) => {
                        const isWinner = !!lastAnswer?.roundResolved && !!lastAnswer?.correct && lastAnswer?.optionId === opt.id;
                        const isWrongPick = !!lastAnswer && !lastAnswer.correct && lastAnswer?.optionId === opt.id;
                        return (
                          <div key={opt.id} style={optionCard(isWinner, isWrongPick)}>
                            <span style={optionLetter(isWinner, isWrongPick)}>{opt.id}</span>
                            <span style={{fontSize:'clamp(22px,2.8vw,36px)'}}>{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={manualBox}>Esta pregunta no tiene opciones automáticas.</div>
                  )}

                  {lastAnswer && (
                    <div style={{marginTop:18, display:'grid', gap:10}}>
                      <div style={resultBanner(!!lastAnswer.correct)}>
                        {lastAnswer.correct
                          ? <>✅ <b>{lastAnswer.playerName || winnerName}</b> respondió primero y acertó. +{lastAnswer.pointsAwarded || 0} punto.</>
                          : <>❌ <b>{lastAnswer.playerName || winnerName}</b> falló. Los demás pueden intentar.</>}
                      </div>
                      {(lastAnswer.answers || []).length > 0 && (
                        <div style={{background:'#0F1530', border:'1px solid #2A335A', borderRadius:14, padding:14}}>
                          <div style={label}>Respuestas</div>
                          <div style={{display:'grid', gap:8, marginTop:10}}>
                            {[...(lastAnswer.answers || [])].sort((a:any,b:any)=>(a.atMs||0)-(b.atMs||0)).map((a:any, idx:number) => {
                              const p = players.find((pl:any)=>pl.id===a.playerId);
                              return (
                                <div key={`${a.playerId}-${idx}`} style={{display:'flex', justifyContent:'space-between', gap:10, alignItems:'center', padding:'10px 12px', borderRadius:10, background: a.isCorrect ? 'rgba(16,185,129,.12)' : 'rgba(239,68,68,.10)', border:`1px solid ${a.isCorrect ? '#34D39955' : '#F8717155'}`}}>
                                  <div style={{fontWeight:800}}>#{idx+1} {p?.name || a.playerId}</div>
                                  <div style={{opacity:.9}}>{a.isCorrect ? '✅ Correcta' : '❌ Incorrecta'} · opción {a.optionId}{idx===0 ? ' · primero' : ''}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {pendingCityDecision && (
                    <div style={{marginTop:18, padding:20, borderRadius:18, background:'linear-gradient(180deg,#2a1a4a,#151b31)', border:'1px solid #8B5CF6'}}>
                      <div style={label}>Decisión de ciudad (Hype)</div>
                      <div style={{fontSize:28, fontWeight:900, marginTop:8}}>{decisionPlayer?.name || 'Jugador'} llegó a una ciudad</div>
                      <div style={{opacity:.8, marginTop:6, fontSize:16}}>Hype actual: <b>{hypeLevel}</b> / 5 · Elige desde el celular</div>
                      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:16}}>
                        <div style={{background:'#0F1530', border:'1px solid #60A5FA', borderRadius:14, padding:16}}>
                          <div style={{fontSize:20, fontWeight:900}}>📣 Teaser</div>
                          <div style={{opacity:.8, marginTop:6}}>Sube hype para un lanzamiento más grande.</div>
                        </div>
                        <div style={{background:'#0F1530', border:'1px solid #F59E0B', borderRadius:14, padding:16}}>
                          <div style={{fontSize:20, fontWeight:900}}>💿 Lanzar disco</div>
                          <div style={{opacity:.8, marginTop:6}}>Convierte hype en fans ahora.</div>
                          {hypeRewards.length > 0 && <div style={{marginTop:8, fontSize:13, opacity:.8}}>Recompensas: {hypeRewards.map((r,i)=>`H${i+1}=${r}`).join(' · ')}</div>}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{padding:'30px 10px'}}>
                  {lastAnswer ? (
                    <div style={{marginBottom:20}}>
                      <div style={resultBanner(!!lastAnswer.correct)}>
                        {lastAnswer.correct
                          ? <>✅ <b>{lastAnswer.playerName || winnerName}</b> respondió primero y acertó. +{lastAnswer.pointsAwarded || 0} punto.</>
                          : <>❌ <b>{lastAnswer.playerName || winnerName}</b> falló.</>}
                      </div>
                      {(lastAnswer.answers || []).length > 0 && (
                        <div style={{background:'#0F1530', border:'1px solid #2A335A', borderRadius:14, padding:14, marginTop:10}}>
                          <div style={label}>Respuestas</div>
                          <div style={{display:'grid', gap:8, marginTop:10}}>
                            {[...(lastAnswer.answers || [])].sort((a:any,b:any)=>(a.atMs||0)-(b.atMs||0)).map((a:any, idx:number) => {
                              const p = players.find((pl:any)=>pl.id===a.playerId);
                              return (
                                <div key={`${a.playerId}-${idx}`} style={{display:'flex', justifyContent:'space-between', gap:10, alignItems:'center', padding:'10px 12px', borderRadius:10, background: a.isCorrect ? 'rgba(16,185,129,.12)' : 'rgba(239,68,68,.10)', border:`1px solid ${a.isCorrect ? '#34D39955' : '#F8717155'}`}}>
                                  <div style={{fontWeight:800}}>#{idx+1} {p?.name || a.playerId}</div>
                                  <div style={{opacity:.9}}>{a.isCorrect ? '✅ Correcta' : '❌ Incorrecta'} · opción {a.optionId}{idx===0 ? ' · primero' : ''}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                  <div style={{textAlign:'center'}}>
                    <div style={{fontSize:72, marginBottom:12}}>{pendingCityDecision ? '💿' : isFinished ? '🏆' : '🎧'}</div>
                    <div style={{fontSize:36, fontWeight:900, marginBottom:10}}>
                      {pendingCityDecision ? 'Decisión de hype pendiente' : isFinished ? 'Juego terminado' : (publicState?.status === 'playing' ? 'Listo para la siguiente ronda' : 'Listo para iniciar')}
                    </div>
                    <div style={{opacity:.75, fontSize:20}}>
                      {pendingCityDecision ? 'Elige Teaser o Lanzar disco desde el celular.' : isFinished ? 'Mira el resultado final en pantalla.' : (publicState?.status === 'playing' ? 'Usa el celular para pasar a la siguiente ronda.' : 'Usa el celular para iniciar el juego.')}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={card}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
                <h2 style={{margin:0, fontSize:30}}>Jugadores</h2>
                <div style={{opacity:.65, fontSize:14}}>{players.length}</div>
              </div>
              {players.length === 0 ? <div style={{opacity:.7, fontSize:18}}>Esperando conexión desde Expo...</div> : (
                <div style={{display:'grid', gap:12}}>
                  {players.map((p:any, idx:number)=> {
                    const pos = Number(p.boardPosition ?? 0);
                    const pct = Math.min(100, (pos / 20) * 100);
                    return (
                    <div key={p.id} style={playerRow(idx === 0)}>
                      <div style={{display:'flex', alignItems:'center', gap:14, flex:1}}>
                        <div style={avatar}>{(p.name || '?').slice(0,1).toUpperCase()}</div>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:900, fontSize:24}}>{p.name}</div>
                          <div style={{fontSize:13, opacity:.65, marginBottom:8}}>{p.connected ? '🟢 listo' : '⚪ sin conexión'} · Parada {pos}/20</div>
                          <div style={{height:8, background:'rgba(255,255,255,.08)', borderRadius:999, overflow:'hidden'}}>
                            <div style={{width:`${pct}%`, height:'100%', background:'linear-gradient(90deg,#7C3AED,#E879F9)', borderRadius:999}} />
                          </div>
                        </div>
                      </div>
                      <div style={{fontSize:42, fontWeight:900, color:'#FDE68A', marginLeft:12}}>{p.score ?? 0}</div>
                    </div>
                  );})}
                </div>
              )}

              <div style={{marginTop:20, padding:16, borderRadius:14, background:'#0f1530', border:'1px solid #2a335a'}}>
                <div style={label}>Control</div>
                <div style={{fontSize:16, opacity:.85, lineHeight:1.7}}>
                  El celular controla el juego: iniciar, siguiente ronda y reproducir audio.
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {showTourModal && landingTile && !isFinished && (
        <TourModal
          key={tourKey || 'tour'}
          landingTile={landingTile}
          landingCity={landingCity}
          actName={actName}
          winnerName={winnerName}
          pendingCityDecision={pendingCityDecision}
          decisionPlayer={decisionPlayer}
          hypeLevel={hypeLevel}
          winnerPlayer={winnerPlayer}
        />
      )}

      {isFinished && (
        <div style={modalOverlay}>
          <div style={{...modalCard, textAlign:'center', maxWidth:900}}>
            <div style={{fontSize:72, marginBottom:8}}>🏆</div>
            <div style={pill('#7C3AED')}>FIN DEL JUEGO</div>
            <h2 style={{fontSize:'clamp(36px,5vw,64px)', margin:'18px 0 8px', fontWeight:900}}>{gameWinner?.name || 'Ganador'}</h2>
            <div style={{fontSize:22, opacity:.8, marginBottom:24}}>con {gameWinner?.score ?? 0} puntos</div>
            <div style={{display:'grid', gap:10, textAlign:'left'}}>
              {rankedPlayers.map((p:any, i:number) => (
                <div key={p.id} style={{display:'flex', justifyContent:'space-between', gap:12, padding:'14px 16px', borderRadius:14, background: i===0 ? 'rgba(253,230,138,.10)' : '#0F1530', border:'1px solid #2A335A'}}>
                  <div style={{fontWeight:800}}>#{i+1} {p.name}</div>
                  <div style={{fontWeight:900, color:'#FDE68A'}}>{p.score ?? 0} pts · parada {p.boardPosition ?? 0}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {roomCode && !audioUnlocked && (
        <div style={{...modalOverlay, background:'rgba(5,8,20,.94)'}} onClick={unlockAudio}>
          <div style={{textAlign:'center', padding:30, cursor:'pointer'}}>
            <div style={{fontSize:72}}>🔊</div>
            <h2 style={{fontSize:44, margin:'16px 0 8px', fontWeight:900}}>Activar sonido</h2>
            <p style={{opacity:.8, fontSize:22, margin:0}}>Toca una vez esta pantalla para habilitar el audio.</p>
            <div style={{marginTop:12, opacity:.55, fontSize:14}}>Solo la primera vez. Después el celular controla todo.</div>
          </div>
        </div>
      )}

      {lastError && <div style={errorBox}>{lastError}</div>}
    </div>
  );
}

const page: React.CSSProperties = { maxWidth: 1500, margin:'0 auto', padding:'20px 24px 40px', fontFamily:'Inter, system-ui, sans-serif', color:'#F8FAFC' };
const topBar: React.CSSProperties = { display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, marginBottom:18, flexWrap:'wrap' };
const brand: React.CSSProperties = { fontSize:34, fontWeight:900, letterSpacing:1 };
const grid: React.CSSProperties = { display:'grid', gridTemplateColumns:'minmax(0,1.8fr) minmax(340px,1fr)', gap:18, alignItems:'start' };
const card: React.CSSProperties = { background:'linear-gradient(180deg, #171d36 0%, #12182d 100%)', padding:24, borderRadius:22, border:'1px solid #2a335a', boxShadow:'0 10px 30px rgba(0,0,0,.25)' };
const label: React.CSSProperties = { fontSize:13, textTransform:'uppercase', letterSpacing:1.4, opacity:.65, fontWeight:800 };
const btnPrimary: React.CSSProperties = { padding:'14px 22px', borderRadius:14, border:'1px solid #6366F1', background:'#6366F1', color:'#fff', fontWeight:800, cursor:'pointer', fontSize:16 };
const optionCard = (win:boolean, wrong:boolean): React.CSSProperties => ({ display:'flex', gap:16, alignItems:'center', padding:'18px 20px', borderRadius:16, border:`2px solid ${win ? '#34D399' : wrong ? '#F87171' : '#334155'}`, background: win ? 'rgba(16,185,129,.18)' : wrong ? 'rgba(239,68,68,.16)' : '#0F1530', fontWeight:800, minHeight:72 });
const optionLetter = (win:boolean, wrong:boolean): React.CSSProperties => ({ width:48, height:48, borderRadius:14, display:'inline-flex', alignItems:'center', justifyContent:'center', background: win ? '#10B981' : wrong ? '#EF4444' : '#312E81', color:'#fff', fontWeight:900, flex:'0 0 auto', fontSize:22 });
const playerRow = (leader:boolean): React.CSSProperties => ({ background: leader ? 'rgba(253,230,138,.08)' : '#0f1530', border:`1px solid ${leader ? '#FDE68A55' : '#2a335a'}`, borderRadius:16, padding:16, display:'flex', justifyContent:'space-between', alignItems:'center' });
const avatar: React.CSSProperties = { width:52, height:52, borderRadius:14, background:'#6366F1', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:22 };
const pill = (bg:string): React.CSSProperties => ({ background:bg, padding:'10px 14px', borderRadius:999, fontSize:14, fontWeight:800 });
const manualBox: React.CSSProperties = { marginTop:10, padding:16, borderRadius:12, background:'#2a2230', border:'1px solid #7c3f58', color:'#FBCFE8', fontSize:18 };
const resultBanner = (ok:boolean): React.CSSProperties => ({ marginTop:18, padding:'16px 18px', borderRadius:14, background: ok ? 'rgba(16,185,129,.16)' : 'rgba(239,68,68,.14)', border:`1px solid ${ok ? '#34D399' : '#F87171'}`, fontSize:24, fontWeight:700 });
const errorBox: React.CSSProperties = { marginTop:16, padding:'12px 14px', borderRadius:12, background:'rgba(239,68,68,.12)', border:'1px solid #F87171', color:'#FCA5A5' };
const modalOverlay: React.CSSProperties = { position:'fixed', inset:0, background:'rgba(5,8,20,.78)', display:'flex', alignItems:'center', justifyContent:'center', padding:24, zIndex:50 };
const modalCard: React.CSSProperties = { width:'min(1100px, 100%)', maxHeight:'90vh', overflow:'auto', background:'linear-gradient(180deg, #1B1240 0%, #12182d 100%)', border:'1px solid #5B4BC4', borderRadius:28, padding:28, boxShadow:'0 30px 80px rgba(0,0,0,.45)' };
