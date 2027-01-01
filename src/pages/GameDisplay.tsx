import { useEffect, useRef, useState } from 'react';
import { getSocket, joinRoom } from '../services/socket';
import BackstageCard from '../components/BackstageCard';
import { useI18n } from '../i18n/useI18n';
import { useRoomStore } from '../store/roomStore';
import tourCitiesEs from '../data/tour-cities.es.json';
import tourUiEs from '../data/tour-ui.es.json';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function TourModal({ landingTile, landingCity, actName, winnerName, pendingCityDecision, decisionPlayer, hypeLevel, winnerPlayer, onClose, onCityDecision }: any) {
  const [step, setStep] = useState<'travel'|'venue'>('travel');
  useEffect(() => {
    const t = window.setTimeout(() => setStep('venue'), 2600);
    return () => { window.clearTimeout(t); };
  }, []);

  const city = landingCity?.city || landingTile.cityId;
  const country = landingCity?.country || '';
  const venue = landingCity?.venue || city;
  const fact = landingCity?.realFact || landingCity?.story || 'Cada ciudad tiene su vibra. Toca, conquista fans y sigue el tour.';

  return (
    <div style={modalOverlay} className="hb-modal-overlay">
      <div style={{...modalCard, padding:0, overflow:'hidden', border:'1px solid rgba(167,139,250,.35)'}} className="hb-modal-card">
        {step === 'travel' ? (
          <div style={{position:'relative', minHeight:420, background:'radial-gradient(900px 380px at 50% 0%, rgba(124,58,237,.35), transparent 70%), linear-gradient(180deg,#0b1030 0%, #171236 100%)', padding:28, overflow:'hidden'}}>
            <div className="hb-cloud" style={{top:40, left:'-10%'}}>☁️</div>
            <div className="hb-cloud" style={{top:120, left:'-30%', animationDelay:'4s', fontSize:34}}>☁️</div>
            <div className="hb-cloud" style={{top:70, left:'-50%', animationDelay:'9s', fontSize:28}}>☁️</div>
            <div className="hb-plane">✈️</div>
            <div style={{position:'absolute', top:72, left:40, right:40, height:2, background:'linear-gradient(90deg, rgba(255,255,255,.05), rgba(236,72,153,.7), rgba(124,58,237,.2))', borderRadius:999}} />
            <div style={{position:'absolute', top:64, left:34, width:16, height:16, borderRadius:999, background:'#34D399', boxShadow:'0 0 18px rgba(52,211,153,.8)'}} />
            <div style={{position:'absolute', top:64, right:34, width:18, height:18, borderRadius:999, background:'#F472B6', boxShadow:'0 0 20px rgba(244,114,182,.9)'}} />

            <div style={{position:'relative', marginTop:120, textAlign:'center'}} className="hb-poster">
              <div style={{display:'inline-flex', gap:8, alignItems:'center', padding:'8px 14px', borderRadius:999, background:'rgba(124,58,237,.22)', border:'1px solid rgba(167,139,250,.35)', fontWeight:800, fontSize:13, letterSpacing:1}}>🌍 HITBACK WORLD TOUR</div>
              <div style={{fontSize:'clamp(34px,5vw,62px)', fontWeight:900, lineHeight:1.02, marginTop:18, textShadow:'0 0 40px rgba(168,85,247,.25)'}}>
                {winnerName} va rumbo a
                <div style={{color:'#F0ABFC', marginTop:8}}>{landingTile.emoji} {city}</div>
              </div>
              <div style={{fontSize:20, opacity:.85, marginTop:12}}>{country} {venue ? `· ${venue}` : ''}</div>
              <div style={{marginTop:16, display:'inline-flex', gap:10, flexWrap:'wrap', justifyContent:'center'}}>
                <span style={pill('#312E81')}>🎫 Parada {landingTile.position}/20</span>
                {actName && <span style={pill('#4C1D95')}>🎸 {actName}</span>}
                <span style={pill('#831843')}>🔥 Tour en vivo</span>
              </div>
              <div style={{marginTop:28}}>
                <button onClick={() => setStep('venue')} style={{padding:'14px 24px', borderRadius:14, border:'1px solid #A855F7', background:'linear-gradient(135deg,#7C3AED,#EC4899)', color:'#fff', fontWeight:900, cursor:'pointer', boxShadow:'0 12px 30px rgba(124,58,237,.35)', fontSize:16}}>
                  Aterrizar en {city} →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="hb-poster" style={{background:'linear-gradient(180deg,#171236 0%, #0f132d 100%)'}}>
            <div style={{padding:'22px 24px', background:'linear-gradient(90deg, rgba(236,72,153,.25), rgba(124,58,237,.18), rgba(14,165,233,.12))', borderBottom:'1px solid rgba(167,139,250,.2)', display:'flex', justifyContent:'space-between', gap:12, alignItems:'center', flexWrap:'wrap'}}>
              <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
                <span style={pill('#7C3AED')}>📍 {city}</span>
                <span style={pill('#312E81')}>🌍 World Tour</span>
                {actName && <span style={pill('#4C1D95')}>🎸 {actName}</span>}
              </div>
              {!(pendingCityDecision && pendingCityDecision.playerId === winnerPlayer?.id) && <button onClick={onClose} style={{padding:'9px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,.12)', background:'rgba(255,255,255,.06)', color:'#fff', cursor:'pointer'}}>Cerrar</button>}
            </div>

            <div style={{padding:24, display:'grid', gridTemplateColumns:'minmax(0,1.4fr) minmax(260px,1fr)', gap:18}} className="hb-grid">
              <div>
                <div style={{fontSize:13, letterSpacing:2, opacity:.7, fontWeight:800, color:'#F9A8D4'}}>NUEVA PARADA</div>
                <div style={{fontSize:'clamp(34px,4.8vw,60px)', fontWeight:900, lineHeight:1.02, marginTop:10}}>
                  {landingTile.emoji} {venue}
                </div>
                <div style={{fontSize:20, opacity:.86, marginTop:8}}>{country}</div>

                <div style={{marginTop:18, padding:20, borderRadius:20, background:'linear-gradient(135deg,rgba(124,58,237,.18),rgba(15,21,48,.95))', border:'1px solid rgba(167,139,250,.25)', boxShadow:'0 12px 30px rgba(0,0,0,.2)'}}>
                  <div style={{fontSize:12, letterSpacing:1.5, color:'#D8B4FE', fontWeight:800, marginBottom:8}}>🎤 DATO DEL TOUR</div>
                  <div style={{fontSize:20, lineHeight:1.6}}>{fact}</div>
                </div>

                {pendingCityDecision && pendingCityDecision.playerId === winnerPlayer?.id && (
                  <div style={{marginTop:18, padding:18, borderRadius:20, background:'linear-gradient(135deg,rgba(236,72,153,.12),rgba(15,21,48,.95))', border:'1px solid rgba(244,114,182,.28)'}}>
                    <div style={{fontSize:12, letterSpacing:1.5, color:'#F9A8D4', fontWeight:800}}>💿 DECISIÓN DE HYPE</div>
                    <div style={{fontSize:24, fontWeight:900, marginTop:8}}>¿Qué hace {decisionPlayer?.name || 'el jugador'}?</div>
                    <div style={{opacity:.8, marginTop:6}}>Hype actual: <b style={{color:'#FDE68A'}}>{hypeLevel}/5</b> · elige desde Expo</div>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:14}} className="hb-two-col">
                      <button onClick={() => onCityDecision?.('teaser')} style={{background:'rgba(15,21,48,.95)', border:'1px solid rgba(96,165,250,.45)', borderRadius:16, padding:16, color:'#fff', textAlign:'left', cursor:'pointer'}}>
                        <div style={{fontSize:24, marginBottom:6}}>📣</div>
                        <div style={{fontSize:20, fontWeight:900}}>Teaser</div>
                        <div style={{opacity:.75, marginTop:6}}>Calienta al público y sube el hype.</div>
                      </button>
                      <button onClick={() => onCityDecision?.('release')} style={{background:'rgba(15,21,48,.95)', border:'1px solid rgba(245,158,11,.45)', borderRadius:16, padding:16, color:'#fff', textAlign:'left', cursor:'pointer'}}>
                        <div style={{fontSize:24, marginBottom:6}}>💿</div>
                        <div style={{fontSize:20, fontWeight:900}}>Lanzar disco</div>
                        <div style={{opacity:.75, marginTop:6}}>Convierte hype en fans ahora.</div>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div style={{display:'grid', gap:14, alignContent:'start'}}>
                <div className="hb-pulse" style={{padding:20, borderRadius:22, background:'linear-gradient(180deg,rgba(30,27,75,.95),rgba(15,21,48,.95))', border:'1px solid rgba(167,139,250,.25)', textAlign:'center'}}>
                  <div style={{fontSize:52}} className="hb-glow">🎫</div>
                  <div style={{fontSize:12, letterSpacing:1.5, opacity:.7, marginTop:8}}>TOUR STOP</div>
                  <div style={{fontSize:34, fontWeight:900, marginTop:4}}>{landingTile.position} / 20</div>
                  <div style={{opacity:.75, marginTop:6}}>{winnerName} llegó aquí</div>
                </div>

                <div style={{padding:16, borderRadius:18, background:'rgba(15,21,48,.9)', border:'1px solid rgba(124,131,255,.18)'}}>
                  <div style={{fontSize:12, letterSpacing:1.4, opacity:.7, fontWeight:800}}>🎶 VIBE</div>
                  <div style={{marginTop:10, display:'flex', gap:8, flexWrap:'wrap'}}>
                    <span style={pill('#1E3A5F')}>Rock</span>
                    <span style={pill('#3B1D5C')}>Pop</span>
                    <span style={pill('#3F1A2F')}>World Tour</span>
                  </div>
                  <div style={{marginTop:14, fontSize:14, opacity:.75, lineHeight:1.6}}>La TV muestra el viaje. El GM decide en Expo. Los jugadores responden desde su celular.</div>
                </div>

                {!(pendingCityDecision && pendingCityDecision.playerId === winnerPlayer?.id) ? (
                <button onClick={onClose} style={{padding:'14px 16px', borderRadius:14, border:'1px solid #A855F7', background:'linear-gradient(135deg,#7C3AED,#6366F1)', color:'#fff', fontWeight:900, cursor:'pointer', fontSize:15}}>
                  Cerrar (seguir en Expo)
                </button>
                ) : <div style={{fontSize:13, opacity:.75}}>Elige Teaser o Lanzar disco para continuar.</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GameDisplay() {
  const { t } = useI18n();
  const { connected, roomCode, publicState, lastError, lastAnswer } = useRoomStore();
  const [creating, setCreating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [dismissedTourKey, setDismissedTourKey] = useState<string | null>(null);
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

  // If audio becomes unlocked after a round is already loaded, try once.
  useEffect(() => {
    if (!audioUnlocked || !audioUrl) return;
    const a = audioRef.current;
    if (!a) return;
    if (!a.paused) return;
    const t = window.setTimeout(() => { void a.play().catch(() => {}); }, 150);
    return () => window.clearTimeout(t);
  }, [audioUnlocked, audioUrl, roundKey]);

  const unlockAudio = async () => {
    const a = audioRef.current;
    if (!a) { setAudioUnlocked(true); return; }
    try {
      a.muted = false;
      a.volume = 1;
      // Always do a gesture-safe unlock attempt. If no track yet, play/pause a silent-ish no-op.
      if (audioUrl) {
        if (a.src !== audioUrl) a.src = audioUrl;
        await a.play().catch(() => {});
      } else {
        // Use an empty media play attempt then pause; src may be empty, so just mark unlocked.
        // The real track will auto-play on next round because audioUnlocked will be true.
        try { await a.play(); } catch {}
        a.pause();
        a.currentTime = 0;
      }
      setAudioUnlocked(true);
    } catch {
      // Even if browser rejects, keep unlocked state so next user gesture/round can retry cleanly.
      setAudioUnlocked(true);
    }
  };

  // Browsers require a user gesture for audio. Unlock on first interaction (TV remote key/click/touch).
  useEffect(() => {
    if (audioUnlocked) return;
    const handler = () => { void unlockAudio(); };
    window.addEventListener('pointerdown', handler);
    window.addEventListener('keydown', handler);
    window.addEventListener('touchstart', handler);
    return () => {
      window.removeEventListener('pointerdown', handler);
      window.removeEventListener('keydown', handler);
      window.removeEventListener('touchstart', handler);
    };
  }, [audioUnlocked, audioUrl]);

  const createRoom = async () => {
    // Important: unlock audio inside the user click gesture (TV/computer setup click).
    void unlockAudio();
    setCreating(true);
    try {
      const res = await fetch(`${API}/api/v2/game/realtime/room`, { method:'POST' });
      const data = await res.json();
      if (!data?.success) throw new Error(data?.error || 'No se pudo crear sala');
      getSocket();
      // Display joins as public screen; GM role is reserved for Expo controller.
      await joinRoom({ roomCode: data.roomCode, role:'display' });
      useRoomStore.getState().setIdentity({ roomCode: data.roomCode, role:'display' });
      useRoomStore.getState().setLastAnswer(null);
      useRoomStore.getState().setError(null);
    } catch (e:any) {
      useRoomStore.getState().setError(e.message || 'Error creando sala');
    } finally { setCreating(false); }
  };

  const isRoundResolved = !!lastAnswer?.roundResolved;
  const answererName = players.find((p:any) => p.id === lastAnswer?.playerId)?.name || lastAnswer?.playerName || 'Jugador';
  // The winner is the first correct answer, not whoever answered last.
  const winnerPlayer = (isRoundResolved && lastAnswer?.winnerId)
    ? (players.find((p:any) => p.id === lastAnswer.winnerId) || null)
    : null;
  const isCorrectAnswer = !!winnerPlayer;
  const winnerName = winnerPlayer?.name || null;
  const winnerRoute: any[] = (winnerPlayer && ((publicState as any)?.worldTourRoutes?.[winnerPlayer.id] || [])) || [];
  const winnerPos = Number((winnerPlayer as any)?.boardPosition ?? 0);
  const effectivePos = winnerPos > 0 ? winnerPos : (isCorrectAnswer && isRoundResolved ? 1 : 0);
  const landingTile = winnerPlayer && effectivePos > 0
    ? (winnerRoute.find((t:any) => t.position === effectivePos) || { position: effectivePos, cityId: `stop_${effectivePos}`, emoji: '🎵', act: 'tour' })
    : null;
  const tourKey = (isCorrectAnswer && isRoundResolved && winnerPlayer && effectivePos > 0) ? `${winnerPlayer.id}-${effectivePos}-${publicState?.round ?? 0}` : null;
  const pendingCityDecision = (publicState as any)?.pendingCityDecision || null;
  const decisionPlayer = pendingCityDecision ? players.find((p:any)=>p.id===pendingCityDecision.playerId) : null;
  const hypeRewards: number[] = ((publicState as any)?.hype?.rewards || []) as number[];
  const hypeLevel = decisionPlayer?.hype ?? 0;
  const pendingForWinner = !!(pendingCityDecision && winnerPlayer && pendingCityDecision.playerId === winnerPlayer.id);
  const showTourModal = !!(isCorrectAnswer && isRoundResolved && winnerPlayer && effectivePos > 0 && tourKey && (dismissedTourKey !== tourKey || pendingForWinner));
  if (lastAnswer) console.log('[web] render state', { correct: lastAnswer?.correct, roundResolved: lastAnswer?.roundResolved, playerId: lastAnswer?.playerId, playersCount: players.length, playerIds: players.map((p:any)=>p.id), winnerPlayer, boardPosition: winnerPlayer?.boardPosition, effectivePos, hasRoute: winnerRoute.length, landingTile, showTourModal, tourKey, dismissedTourKey });

  const getCity = (cityId?: string) => {
    if (!cityId) return null;
    const c = (tourCitiesEs as any)[cityId] || {};
    return { id: cityId, ...c };
  };
  const landingCity = getCity(landingTile?.cityId);
  const actName = landingTile?.act ? ((tourUiEs as any)?.tour?.acts?.[landingTile.act]?.name || landingTile.act) : null;
  const isFinished = publicState?.status === 'finished' || !!lastAnswer?.gameOver;
  const isBetting = (round as any)?.status === 'betting';
  const bets = ((round as any)?.bets || {}) as Record<string, { tokenValue: number }>;
  const betDecisions = players.filter((p:any) => bets[p.id] !== undefined).length;
  const rankedPlayers = [...players].sort((a:any,b:any)=>(b.score ?? 0) - (a.score ?? 0));
  const gameWinner = rankedPlayers[0] || null;

  // Fallback: show city/hype modal from server pendingCityDecision (more reliable than lastAnswer)
  const pendingRoute: any[] = (decisionPlayer && ((publicState as any)?.worldTourRoutes?.[decisionPlayer.id] || [])) || [];
  const pendingPos = Number(pendingCityDecision?.position ?? 0);
  const pendingLandingTile = (pendingCityDecision && pendingPos > 0)
    ? (pendingRoute.find((t:any)=>t.position===pendingPos) || { position: pendingPos, cityId: `stop_${pendingPos}`, emoji:'🎵', act:'tour' })
    : null;
  const pendingLandingCity = getCity(pendingLandingTile?.cityId);
  const pendingActName = pendingLandingTile?.act ? ((tourUiEs as any)?.tour?.acts?.[pendingLandingTile.act]?.name || pendingLandingTile.act) : null;
  const showPendingCityModal = !!(pendingCityDecision && pendingLandingTile && !isFinished);

  return (
    <div style={page} className="hb-page">
      <audio ref={audioRef} preload="auto" playsInline />
      <div style={topBar} className="hb-topbar">
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <div style={{width:44,height:44,borderRadius:14,background:'linear-gradient(135deg,#A855F7,#EC4899)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22}}>🎵</div>
          <div>
            <div style={brand}>HITBACK <span style={{color:'#E879F9'}}>World Tour</span></div>
            <div style={{opacity:.7, fontSize:13}}>La TV muestra el show · el GM controla · los jugadores responden</div>
          </div>
        </div>
        <div style={{display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
          <div style={pill(connected ? '#1f6f4a' : '#3a3a3a')}>{connected ? '🟢 Conectado' : '⚪ Desconectado'}</div>
          {roomCode && <div style={pill('#2D2A5A')}>Sala {roomCode}</div>}
        </div>
      </div>

      {roomCode && !publicState?.currentRound && publicState?.status !== 'playing' && (
        <div style={{...card, marginBottom:12, display:'flex', gap:14, alignItems:'center', flexWrap:'wrap', padding:14}}>
          <img alt="QR para unirse" src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(`${window.location.origin}/join?code=${roomCode}`)}`} style={{width:120, height:120, borderRadius:12, background:'#fff', padding:6}} />
          <div style={{flex:'1 1 240px'}}>
            <div style={{fontSize:13, opacity:.75}}>Escanea para entrar</div>
            <div style={{fontSize:34, fontWeight:900, margin:'4px 0'}}>Sala {roomCode}</div>
            <div style={{fontSize:12, wordBreak:'break-all', opacity:.75}}>{`${window.location.origin}/join?code=${roomCode}`}</div>
          </div>
        </div>
      )}

      {(publicState as any)?.backstageCard && (
        <div style={{marginBottom:14}}>
          <BackstageCard
            cardType={String((publicState as any).backstageCard.cardType || '')}
            ownerId={(publicState as any).backstageCard.playerId}
            ownerName={players.find((p:any)=>p.id===(publicState as any).backstageCard.playerId)?.name || (publicState as any).backstageCard.playerId}
            position={(publicState as any).backstageCard.position}
            players={players.map((p:any)=>({id:p.id,name:p.name}))}
            canAct={true}
            onUse={(cardType, targetPlayerId) => {
              const bc = (publicState as any).backstageCard;
              if (!bc) return;
              getSocket().emit('gm:reaction_use', { sourcePlayerId: bc.playerId, cardType, targetPlayerId: targetPlayerId || null }, (ack:any) => {
                if (!ack?.success) console.warn('reaction use failed', ack);
              });
            }}
            onDiscard={() => {
              const bc = (publicState as any).backstageCard;
              if (!bc) return;
              getSocket().emit('gm:backstage_discard', { playerId: bc.playerId }, (ack:any) => {
                if (!ack?.success) console.warn('discard failed', ack);
              });
            }}
          />
        </div>
      )}

      {!roomCode ? (
        <div style={{...card, textAlign:'center', padding:48}}>
          <h2 style={{margin:'0 0 10px', fontSize:42}}>{t('display.createRoom')}</h2>
          <p style={{opacity:.75, marginBottom:24, fontSize:18}}>{t('display.createRoomDesc')}</p>
          <button style={btnPrimary} onClick={createRoom} disabled={creating}>{creating?t('display.creating'):t('display.createBtn')}</button>
        </div>
      ) : (
        <>
          {!publicState?.sessionId && (
            <div style={{...card, textAlign:'center', padding:'36px 24px', marginBottom:16, backgroundImage:'linear-gradient(180deg, rgba(10,10,30,.35), rgba(10,10,30,.85)), url(https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center'}}>
              <div style={{opacity:.8, fontSize:16, marginBottom:8, letterSpacing:2}}>{t('display.lobbyCode')}</div>
              <div style={{fontSize:'clamp(64px, 12vw, 160px)', fontWeight:900, letterSpacing:10, lineHeight:1, color:'#F8FAFC', textShadow:'0 8px 30px rgba(0,0,0,.45)'}}>{roomCode}</div>
              <div style={{marginTop:18, fontSize:22, opacity:.9}}>{t('display.lobbyHint')}</div>
              <div style={{marginTop:16, opacity:.65, fontSize:14}}>{t('display.lobbyConnect')}</div>
              <div style={{marginTop:14, fontSize:16, color:'#C7D2FE', fontWeight:700}}>
                {players.length > 0 ? `Jugadores en sala: ${players.filter((p:any)=>p.connected).length}/${players.length} conectados` : 'Esperando que los jugadores entren a la sala...'}
              </div>
            </div>
          )}

          {publicState?.sessionId && (
            <div style={{...card, padding:0, marginBottom:16, overflow:'hidden', backgroundImage:'linear-gradient(90deg, rgba(10,10,30,.78), rgba(10,10,30,.25)), url(https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1600&q=80)', backgroundSize:'cover', backgroundPosition:'center'}}>
              <div style={{padding:'16px 20px', display:'flex', justifyContent:'space-between', alignItems:'end', gap:12, flexWrap:'wrap'}}>
                <div>
                  <div style={{fontSize:13, letterSpacing:2, opacity:.75, fontWeight:800}}>🌍 WORLD TOUR</div>
                  <div style={{fontSize:'clamp(22px,3.2vw,36px)', fontWeight:900, marginTop:4}}>{t('display.tourReady')}</div>
                  <div style={{opacity:.8, marginTop:6, fontSize:16}}>Ronda {publicState?.round ?? 0} · {publicState?.status === 'playing' ? 'En juego' : 'Preparando tour'}</div>
                </div>
                <div style={pill('#1E1B4B')}>Sala {roomCode}</div>
              </div>
            </div>
          )}

          <div style={grid} className="hb-grid">
            <div style={{...card, minHeight:0, border:'1px solid rgba(167,139,250,.22)'}}>
              <div style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'center', flexWrap:'wrap', marginBottom:10}}>
                <div style={{display:'flex', alignItems:'center', gap:12}}>
                  <div style={{width:44,height:44,borderRadius:14,background:'linear-gradient(135deg,#6366F1,#A855F7)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22}}>🎶</div>
                  <div>
                    <div style={label}>{t('display.liveRound')}</div>
                    <div style={{fontSize:22, fontWeight:900}}>{publicState?.round ?? 0} <span style={{opacity:.5, fontWeight:700}}>· {publicState?.status || 'lobby'}</span></div>
                  </div>
                </div>
                <div style={{display:'flex', gap:10, alignItems:'center'}}>
                  {audioUnlocked ? <div style={pill('#14532D')}>🔊 Sonido listo</div> : <div style={pill('#78350F')}>🔇 Sonido pendiente</div>}
                </div>
              </div>

              {question ? (
                <>
                  <div style={label}>Pregunta</div>
                  <div style={{fontSize:'clamp(24px,3.6vw,44px)', fontWeight:900, lineHeight:1.1, margin:'6px 0 8px'}}>{question.text || question.type}</div>
                  <div style={{opacity:.75, marginBottom:12, fontSize:15}}>{question.icon || '🎵'} {question.type} · {question.points || 1} punto</div>

                  <div style={{display:'flex', gap:12, alignItems:'center', marginBottom:22, flexWrap:'wrap'}}>
                    <div style={{...pill(isPlaying ? '#7C2D12' : '#1E293B'), fontSize:16, padding:'8px 12px'}}>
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
                        const isWrongPick = isRoundResolved && lastAnswer?.correct === false && lastAnswer?.optionId === opt.id;
                        return (
                          <div key={opt.id} style={optionCard(isWinner, isWrongPick)}>
                            <span style={optionLetter(isWinner, isWrongPick)}>{opt.id}</span>
                            <span style={{fontSize:'clamp(18px,2.2vw,28px)'}}>{opt.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={manualBox}>Esta pregunta no tiene opciones automáticas.</div>
                  )}

                  {lastAnswer && (
                    <div style={{marginTop:18, display:'grid', gap:10}}>
                      <div style={resultBanner(!isRoundResolved || isCorrectAnswer)}>
                        {!isRoundResolved
                          ? <>📨 <b>{answererName}</b> {t('display.answered')}</>
                          : winnerPlayer
                            ? <>✅ <b>{winnerName}</b> {t('display.correct')} +{lastAnswer.pointsAwarded || 0}</>
                            : <>❌ {t('player.noWinner')}</>}
                      </div>
                      {(lastAnswer.answers || []).length > 0 && (
                        <div style={{background:'#0F1530', border:'1px solid #2A335A', borderRadius:14, padding:14}}>
                          <div style={label}>{t('display.answers')}</div>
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
                      <div style={label}>💿 Decisión de ciudad (Hype)</div>
                      <div style={{fontSize:22, fontWeight:900, marginTop:6}}>{decisionPlayer?.name || 'Jugador'} llegó a una ciudad</div>
                      <div style={{opacity:.8, marginTop:6, fontSize:16}}>Hype actual: <b>{hypeLevel}</b> / 5 · Elige aquí o en Expo</div>
                      <div className="hb-two-col" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:16}}>
                        <button onClick={() => { const d=(publicState as any)?.pendingCityDecision; if(!d) return; getSocket().emit('gm:city_decision',{playerId:d.playerId, position:d.position, choice:'teaser'},()=>{}); }} style={{background:'#0F1530', border:'1px solid #60A5FA', borderRadius:14, padding:16, color:'#fff', textAlign:'left', cursor:'pointer'}}>
                          <div style={{fontSize:20, fontWeight:900}}>📣 Teaser</div>
                          <div style={{opacity:.8, marginTop:6}}>Sube hype para un lanzamiento más grande.</div>
                        </button>
                        <button onClick={() => { const d=(publicState as any)?.pendingCityDecision; if(!d) return; getSocket().emit('gm:city_decision',{playerId:d.playerId, position:d.position, choice:'release'},()=>{}); }} style={{background:'#0F1530', border:'1px solid #F59E0B', borderRadius:14, padding:16, color:'#fff', textAlign:'left', cursor:'pointer'}}>
                          <div style={{fontSize:20, fontWeight:900}}>💿 Lanzar disco</div>
                          <div style={{opacity:.8, marginTop:6}}>Convierte hype en fans ahora.</div>
                          {hypeRewards.length > 0 && <div style={{marginTop:8, fontSize:13, opacity:.8}}>Recompensas: {hypeRewards.map((r,i)=>`H${i+1}=${r}`).join(' · ')}</div>}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{padding:'30px 10px'}}>
                  {lastAnswer ? (
                    <div style={{marginBottom:20}}>
                      <div style={resultBanner(!isRoundResolved || isCorrectAnswer)}>
                        {!isRoundResolved
                          ? <>📨 <b>{answererName}</b> {t('display.answered')}</>
                          : winnerPlayer
                            ? <>✅ <b>{winnerName}</b> {t('display.correct')} +{lastAnswer.pointsAwarded || 0}</>
                            : <>❌ {t('player.noWinner')}</>}
                      </div>
                      {(lastAnswer.answers || []).length > 0 && (
                        <div style={{background:'#0F1530', border:'1px solid #2A335A', borderRadius:14, padding:14, marginTop:10}}>
                          <div style={label}>{t('display.answers')}</div>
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

                  {isBetting ? (
                    <div style={{padding:'8px 4px'}}>
                      <div style={{textAlign:'center', marginBottom:18}}>
                        <div style={{fontSize:56, marginBottom:8}}>🎰</div>
                        <div style={{fontSize:30, fontWeight:900, marginBottom:6}}>{t('display.bettingTitle')}</div>
                        <div style={{opacity:.75, fontSize:15}}>{t('display.bettingWaiting')}</div>
                        <div style={{marginTop:10, display:'inline-block', ...pill('#1E1B4B')}}>{t('display.bettingReady')}: {betDecisions}/{players.length}</div>
                      </div>
                      <div style={{display:'grid', gap:10}}>
                        {players.map((p:any) => {
                          const b = bets[p.id];
                          const decided = b !== undefined;
                          const labelTxt = !decided
                            ? t('display.bettingThinking')
                            : (Number(b.tokenValue) === 0 ? t('display.betNo') : `${t('display.betToken')} +${b.tokenValue}`);
                          return (
                            <div key={p.id} style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'center', padding:'12px 14px', borderRadius:14, background: decided ? 'rgba(99,102,241,.14)' : 'rgba(255,255,255,.04)', border:`1px solid ${decided ? '#6366F1' : '#2A335A'}`}}>
                              <div style={{fontWeight:800, fontSize:18}}>{p.name}</div>
                              <div style={{fontWeight:900, color: !decided ? '#94A3B8' : (Number(b.tokenValue) === 0 ? '#CBD5E1' : '#86EFAC')}}>{labelTxt}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div style={{textAlign:'center', padding:'18px 8px'}}>
                      <div style={{fontSize:64, marginBottom:10, filter:'drop-shadow(0 0 18px rgba(168,85,247,.35))'}}>{pendingCityDecision ? '🔥💿' : isFinished ? '🏆' : '🎸⚡🎤'}</div>
                      <div style={{fontSize:30, fontWeight:900, marginBottom:6, letterSpacing:.5}}>
                        {pendingCityDecision ? 'Momento de decidir' : isFinished ? 'Fin del show' : (publicState?.status === 'playing' ? t('display.nextTrack') : t('display.waitingShow'))}
                      </div>
                      <div style={{opacity:.7, fontSize:15}}>
                        {pendingCityDecision ? 'Teaser o Lanzar disco — el GM decide.' : isFinished ? 'Mira el resultado final.' : (publicState?.status === 'playing' ? t('display.gmNext') : t('display.waitingGm'))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={card}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16}}>
                <h2 style={{margin:0, fontSize:30}}>Jugadores</h2>
                <div style={{opacity:.65, fontSize:14}}>{players.length}</div>
              </div>
              {players.length === 0 ? <div style={{opacity:.7, fontSize:18}}>{t('display.noPlayers')}</div> : (
                <div style={{display:'grid', gap:12}}>
                  {players.map((p:any, idx:number)=> {
                    const pos = Number(p.boardPosition ?? 0);
                    const pct = Math.min(100, (pos / 20) * 100);
                    const streak = p?.effects?.lossStreak ?? 0;
                    const bSide = !!p?.effects?.bSideActive;
                    const frozen = !!p?.effects?.isFrozen;
                    const badges: string[] = [];
                    if (bSide) badges.push('🅱️ B-SIDE ACTIVO');
                    else if (streak > 0) badges.push(`❌ Racha fallos: ${streak}/2`);
                    if (frozen) badges.push('🧊 Congelado');
                    if (p?.effects?.stopBlastActive) badges.push('🛑 Stop Blast');
                    if (p?.effects?.duelActive) badges.push('⚔️ Duelo');
                    return (
                    <div key={p.id} style={{...playerRow(idx === 0), border: bSide ? '1px solid rgba(239,68,68,.5)' : (idx===0 ? '1px solid #F59E0B66' : '1px solid #2A335A'), boxShadow: bSide ? '0 0 24px rgba(239,68,68,.12)' : undefined}}>
                      <div style={{display:'flex', alignItems:'center', gap:14, flex:1}}>
                        <div style={{...avatar, background: bSide ? 'linear-gradient(135deg,#EF4444,#F59E0B)' : 'linear-gradient(135deg,#7C3AED,#EC4899)'}}>{(p.name || '?').slice(0,1).toUpperCase()}</div>
                        <div style={{flex:1}}>
                          <div style={{fontWeight:900, fontSize:24, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap'}}>
                            <span>{p.name}</span>
                            {bSide && <span style={miniPill('#991B1B')}>B-SIDE</span>}
                          </div>
                          <div style={{fontSize:13, opacity:.65, marginBottom:8}}>{p.connected ? '🟢 listo' : '⚪ sin conexión'} · Parada {pos}/20 · 💿 Hype {p.hype ?? 0}</div>
                          {badges.length > 0 && <div style={{display:'flex', gap:6, flexWrap:'wrap', marginBottom:8}}>{badges.map((b)=><span key={b} style={miniPill('#2A1A4A')}>{b}</span>)}</div>}
                          <div style={{height:8, background:'rgba(255,255,255,.08)', borderRadius:999, overflow:'hidden'}}>
                            <div style={{width:`${pct}%`, height:'100%', background: bSide ? 'linear-gradient(90deg,#EF4444,#F59E0B)' : 'linear-gradient(90deg,#7C3AED,#E879F9)', borderRadius:999}} />
                          </div>
                        </div>
                      </div>
                      <div style={{fontSize:42, fontWeight:900, color: bSide ? '#FCA5A5' : '#FDE68A', marginLeft:12}}>{p.score ?? 0}</div>
                    </div>
                  );})}
                </div>
              )}


            </div>
          </div>
        </>
      )}

      {(publicState as any)?.backstageCard && !isFinished && (
        <div style={modalOverlay} className="hb-modal-overlay">
          <div style={{...modalCard, maxWidth:900}} className="hb-modal-card">
            <div style={{marginBottom:12, display:'flex', justifyContent:'space-between', gap:10, alignItems:'center'}}>
              <div style={{fontSize:13, letterSpacing:1.5, color:'#FCD34D', fontWeight:800}}>🎸 BACKSTAGE MOMENT</div>
              <div style={{fontSize:12, opacity:.7}}>Resuelve para continuar</div>
            </div>
            <BackstageCard
              cardType={String((publicState as any).backstageCard.cardType || '')}
              ownerId={(publicState as any).backstageCard.playerId}
              ownerName={players.find((p:any)=>p.id===(publicState as any).backstageCard.playerId)?.name || (publicState as any).backstageCard.playerId}
              position={(publicState as any).backstageCard.position}
              players={players.map((p:any)=>({id:p.id,name:p.name}))}
              canAct={true}
              onUse={(cardType, targetPlayerId) => {
                const bc = (publicState as any).backstageCard;
                if (!bc) return;
                getSocket().emit('gm:reaction_use', { sourcePlayerId: bc.playerId, cardType, targetPlayerId: targetPlayerId || null }, (ack:any) => {
                  if (!ack?.success) console.warn('reaction use failed', ack);
                });
              }}
              onDiscard={() => {
                const bc = (publicState as any).backstageCard;
                if (!bc) return;
                getSocket().emit('gm:backstage_discard', { playerId: bc.playerId }, (ack:any) => {
                  if (!ack?.success) console.warn('discard failed', ack);
                });
              }}
            />
          </div>
        </div>
      )}

      {showPendingCityModal && pendingLandingTile && (
        <TourModal
          key={`pending-${pendingCityDecision?.playerId}-${pendingCityDecision?.position}`}
          landingTile={pendingLandingTile}
          landingCity={pendingLandingCity}
          actName={pendingActName}
          winnerName={decisionPlayer?.name || 'Jugador'}
          pendingCityDecision={pendingCityDecision}
          decisionPlayer={decisionPlayer}
          hypeLevel={hypeLevel}
          winnerPlayer={decisionPlayer}
          onClose={() => { /* bloqueado hasta decidir */ }}
          onCityDecision={(choice: 'teaser' | 'release') => {
            const d = (publicState as any)?.pendingCityDecision;
            if (!d) return;
            const s = getSocket();
            s.emit('gm:city_decision', { playerId: d.playerId, position: d.position, choice }, (ack:any) => {
              if (!ack?.success) console.warn('city decision failed', ack);
            });
          }}
        />
      )}

      {!showPendingCityModal && showTourModal && landingTile && !isFinished && (
        <TourModal
          key={tourKey || 'tour'}
          landingTile={landingTile}
          landingCity={landingCity}
          actName={actName}
          winnerName={winnerName}
          pendingCityDecision={null}
          decisionPlayer={null}
          hypeLevel={0}
          winnerPlayer={winnerPlayer}
          onClose={() => setDismissedTourKey(tourKey)}
          onCityDecision={() => {}}
        />
      )}

      {isFinished && (
        <div style={modalOverlay}>
          <div className="hb-modal-card" style={{...modalCard, textAlign:'center', maxWidth:900}}>
            <div style={{fontSize:78, marginBottom:8, filter:'drop-shadow(0 0 24px rgba(253,230,138,.35))'}}>🏆🔥</div>
            <div style={pill('#7C3AED')}>FIN DEL SHOW</div>
            <h2 style={{fontSize:'clamp(36px,5vw,64px)', margin:'18px 0 8px', fontWeight:900, textShadow:'0 0 40px rgba(168,85,247,.3)'}}>{gameWinner?.name || 'Ganador'}</h2>
            <div style={{fontSize:22, opacity:.85, marginBottom:24}}>🎤 {gameWinner?.score ?? 0} puntos · leyenda del tour</div>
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
        <button
          onClick={() => { void unlockAudio(); }}
          style={{
            position:'fixed', right:18, bottom:18, zIndex:60,
            background:'rgba(15,23,42,.92)', color:'#F8FAFC',
            border:'1px solid #6366F1', borderRadius:14,
            padding:'12px 16px', fontWeight:800, cursor:'pointer',
            boxShadow:'0 10px 30px rgba(0,0,0,.35)'
          }}
        >
          🔊 Activar sonido
        </button>
      )}

      {lastError && <div style={errorBox}>{lastError}</div>}
    </div>
  );
}

const page: React.CSSProperties = { maxWidth: 1500, margin:'0 auto', padding:'18px 22px 36px', fontFamily:'Inter, system-ui, sans-serif', color:'#F8FAFC', background:'radial-gradient(1200px 500px at 20% -10%, rgba(124,58,237,.25), transparent), radial-gradient(900px 400px at 90% 0%, rgba(236,72,153,.18), transparent)' };
const topBar: React.CSSProperties = { display:'flex', justifyContent:'space-between', alignItems:'center', gap:16, marginBottom:12, flexWrap:'wrap' };
const brand: React.CSSProperties = { fontSize:32, fontWeight:900, letterSpacing:1, textShadow:'0 0 30px rgba(168,85,247,.35)' };
const grid: React.CSSProperties = { display:'grid', gridTemplateColumns:'minmax(0,1.7fr) minmax(300px,1fr)', gap:14, alignItems:'start' };
const card: React.CSSProperties = { background:'linear-gradient(180deg, rgba(24,28,58,.96) 0%, rgba(14,18,38,.96) 100%)', padding:16, borderRadius:22, border:'1px solid rgba(124,131,255,.18)', boxShadow:'0 14px 40px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.04)' };
const label: React.CSSProperties = { fontSize:12, textTransform:'uppercase', letterSpacing:1.6, opacity:.7, fontWeight:800 };
const btnPrimary: React.CSSProperties = { padding:'12px 20px', borderRadius:14, border:'1px solid #7C3AED', background:'linear-gradient(135deg,#7C3AED,#6366F1)', color:'#fff', fontWeight:800, cursor:'pointer', fontSize:15, boxShadow:'0 8px 24px rgba(99,102,241,.28)' };
const optionCard = (win:boolean, wrong:boolean): React.CSSProperties => ({ display:'flex', gap:14, alignItems:'center', padding:'14px 16px', borderRadius:16, border:`1px solid ${win ? '#34D399' : wrong ? '#F87171' : 'rgba(124,131,255,.25)'}`, background: win ? 'linear-gradient(135deg,rgba(16,185,129,.22),rgba(16,185,129,.08))' : wrong ? 'linear-gradient(135deg,rgba(239,68,68,.22),rgba(239,68,68,.08))' : 'linear-gradient(135deg,rgba(37,45,90,.9),rgba(18,24,48,.95))', fontWeight:800, minHeight:56, boxShadow: win ? '0 0 0 1px rgba(52,211,153,.2), 0 10px 24px rgba(16,185,129,.12)' : '0 6px 18px rgba(0,0,0,.18)' });
const optionLetter = (win:boolean, wrong:boolean): React.CSSProperties => ({ width:46, height:46, borderRadius:14, display:'inline-flex', alignItems:'center', justifyContent:'center', background: win ? 'linear-gradient(135deg,#10B981,#34D399)' : wrong ? 'linear-gradient(135deg,#EF4444,#FB7185)' : 'linear-gradient(135deg,#6366F1,#8B5CF6)', color:'#fff', fontWeight:900, flex:'0 0 auto', fontSize:20, boxShadow:'0 8px 18px rgba(0,0,0,.2)' });
const playerRow = (leader:boolean): React.CSSProperties => ({ background: leader ? 'linear-gradient(135deg,rgba(253,230,138,.14),rgba(124,58,237,.10))' : 'rgba(15,21,48,.9)', border:`1px solid ${leader ? '#FDE68A66' : 'rgba(124,131,255,.18)'}`, borderRadius:18, padding:14, display:'flex', justifyContent:'space-between', alignItems:'center' });
const avatar: React.CSSProperties = { width:50, height:50, borderRadius:16, background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:22, boxShadow:'0 8px 18px rgba(124,58,237,.28)' };
const miniPill = (bg:string): React.CSSProperties => ({ background:bg, padding:'5px 10px', borderRadius:999, fontSize:11, fontWeight:800, border:'1px solid rgba(255,255,255,.08)', whiteSpace:'nowrap' });
const pill = (bg:string): React.CSSProperties => ({ background:bg, padding:'9px 14px', borderRadius:999, fontSize:13, fontWeight:800, border:'1px solid rgba(255,255,255,.08)' });
const manualBox: React.CSSProperties = { marginTop:10, padding:16, borderRadius:14, background:'#2a2230', border:'1px solid #7c3f58', color:'#FBCFE8', fontSize:16 };
const resultBanner = (ok:boolean): React.CSSProperties => ({ marginTop:18, padding:'16px 18px', borderRadius:14, background: ok ? 'rgba(16,185,129,.16)' : 'rgba(239,68,68,.14)', border:`1px solid ${ok ? '#34D399' : '#F87171'}`, fontSize:24, fontWeight:700 });
const errorBox: React.CSSProperties = { marginTop:16, padding:'12px 14px', borderRadius:12, background:'rgba(239,68,68,.12)', border:'1px solid #F87171', color:'#FCA5A5' };
const modalOverlay: React.CSSProperties = { position:'fixed', inset:0, background:'rgba(5,8,20,.78)', display:'flex', alignItems:'center', justifyContent:'center', padding:24, zIndex:50 };
const modalCard: React.CSSProperties = { width:'min(1100px, 100%)', maxHeight:'90vh', overflow:'auto', background:'linear-gradient(180deg, #1B1240 0%, #12182d 100%)', border:'1px solid #5B4BC4', borderRadius:28, padding:28, boxShadow:'0 30px 80px rgba(0,0,0,.45)' };
