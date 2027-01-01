import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRoomStore } from '../store/roomStore';
import { joinRoom, loadPlayerToken, loadLastPlayerId, sendPlayerAction, sendPlayerAnswer, sendPlayerBet } from '../services/socket';
import BackstageCard from '../components/BackstageCard';
import ReactionResult from '../components/ReactionResult';
import { useI18n } from '../i18n/useI18n';
import { effectBadges, fill, isNextStopBackstage } from '../utils/reactionEffects';

export default function PlayerPage() {
  const { t } = useI18n();
  const nav = useNavigate();
  const [search] = useSearchParams();
  const { connected, roomCode, playerId, publicState, lastError, lastAnswer } = useRoomStore();
  const [joining, setJoining] = useState(false);
  const [sending, setSending] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [betSending, setBetSending] = useState(false);
  const [betPicked, setBetPicked] = useState<number | null>(null);
  const [showBetModal, setShowBetModal] = useState(false);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    const code = (roomCode || search.get('code') || '').trim().toUpperCase();
    const pid = playerId || (code ? loadLastPlayerId(code) : null);
    if (!code || !pid) return;
    if (roomCode && playerId && connected) return;
    const token = loadPlayerToken(code, pid);
    if (!token) {
      if (!roomCode || !playerId) nav(`/join?code=${encodeURIComponent(code)}`);
      return;
    }
    setJoining(true);
    joinRoom({ roomCode: code, role: 'player', playerId: pid, token })
      .then((ack) => { if (!ack?.success) nav(`/join?code=${encodeURIComponent(code)}`); })
      .finally(() => setJoining(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const me = useMemo(() => publicState?.players.find(p => p.id === playerId), [publicState, playerId]);
  const round = publicState?.currentRound;
  const q = round?.question as any;
  const options = (q?.options || []) as Array<{id:string; text:string}>;
  const roundKey = `${publicState?.sessionId || ''}-${round?.roundNumber ?? ''}`;
  const myAnswer = lastAnswer && (lastAnswer.playerId === playerId || lastAnswer.playerId == null) ? lastAnswer : null;
  const roundResolved = Boolean(lastAnswer?.roundResolved) || round?.status === 'resolved';
  const isBetting = round?.status === 'betting';
  const iWon = Boolean(lastAnswer?.roundResolved && lastAnswer?.winnerId && lastAnswer?.winnerId === playerId);
  const someoneElseWon = Boolean(lastAnswer?.roundResolved && lastAnswer?.winnerId && lastAnswer?.winnerId !== playerId);
  const winnerName = publicState?.players?.find((p:any) => p.id === lastAnswer?.winnerId)?.name;
  const myBackstage = publicState?.backstageCard?.playerId === playerId ? publicState?.backstageCard : null;
  const myCityDecision = publicState?.pendingCityDecision?.playerId === playerId ? publicState?.pendingCityDecision : null;
  const streak = me?.effects?.lossStreak ?? 0;
  const bSide = !!me?.effects?.bSideActive;
  const frozen = !!me?.effects?.isFrozen;
  const badges = effectBadges(t, me?.effects, publicState?.players || []);
  const nextIsBackstage = isNextStopBackstage(me?.boardPosition, publicState?.config?.backstageInterval);
  const hype = me?.hype ?? 0;
  const hypeMax = publicState?.hype?.max ?? 0;

  const myBet = (round as any)?.bets?.[playerId || ''] ?? null;
  const availableTokens = Array.isArray((me as any)?.availableTokens) ? ((me as any).availableTokens as number[]) : [1,2,3];

  useEffect(() => { setPicked(null); setSending(false); setBetPicked(null); setBetSending(false); setShowBetModal(false); }, [roundKey]);

  const alreadyAnswered = Boolean(picked) || Boolean((round as any)?.answers?.[playerId || '']);
  const canAnswer = Boolean(round && round.status === 'playing' && !roundResolved && options.length > 0 && !alreadyAnswered && !sending && !frozen && playerId);
  const canBet = Boolean(isBetting && !frozen && playerId && !myBet && !betSending && betPicked === null);

  const onAnswer = async (optionId: string) => {
    if (!canAnswer) return;
    setPicked(optionId);
    setSending(true);
    try {
      const ack = await sendPlayerAnswer(optionId);
      if (!ack?.success) {
        const msg = String(ack?.error?.message || '').toLowerCase();
        if (!(msg.includes('ya respondiste') || msg.includes('resuelta'))) setPicked(null);
      }
    } finally {
      setSending(false);
    }
  };

  const onBet = async (tokenValue: number) => {
    if (!canBet) return;
    setBetPicked(tokenValue);
    setBetSending(true);
    try {
      const ack = await sendPlayerBet(tokenValue);
      if (!ack?.success) setBetPicked(null);
    } finally {
      setBetSending(false);
    }
  };

  const act = async (event: Parameters<typeof sendPlayerAction>[0], payload: Record<string, unknown>) => {
    if (acting) return;
    setActing(true);
    try { await sendPlayerAction(event, payload); } finally { setActing(false); }
  };
  const decideCity = (choice: 'teaser' | 'release' | 'skip') => {
    if (myCityDecision) void act('gm:city_decision', { ...myCityDecision, choice });
  };

  if (!roomCode || !playerId) {
    return (
      <div style={{ maxWidth:760 }}>
        <div style={card}>
          <h2 style={h2}>{t('join.title')}</h2>
          <p style={{opacity:.8}}>{t('join.subtitle')}</p>
          <button style={btn} onClick={() => nav('/join')}>{t('nav.join')}</button>
        </div>
      </div>
    );
  }

  const decidedBet = myBet || (betPicked !== null ? { tokenValue: betPicked } : null);

  return (
    <div className="hb-page" style={{ display:'grid', gap:12, maxWidth:760, margin:'0 auto', padding:'12px' }}>
      <div style={{...card, padding:14, display:'flex', justifyContent:'space-between', alignItems:'center', gap:10, flexWrap:'wrap', background:'linear-gradient(135deg,#1b1f45,#151b31)'}}>
        <div style={{display:'flex', alignItems:'center', gap:10}}>
          <div style={{width:42,height:42,borderRadius:999,background:'linear-gradient(135deg,#7C3AED,#EC4899)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20}}>🎧</div>
          <div>
            <div style={{fontWeight:900, fontSize:18}}>{me?.name || playerId}</div>
            <div style={{fontSize:12, opacity:.75}}>Sala {roomCode} · {connected ? '🟢 en línea' : '⚪ reconectando...'}</div>
          </div>
        </div>
        <div style={{display:'flex', gap:8, alignItems:'center', flexWrap:'wrap'}}>
          <span style={pill}>⭐ {me?.score ?? 0} fans</span>
          <span style={pill}>📍 {me?.boardPosition ?? 0}</span>
          <span style={pill}>💿 Hype {(me as any)?.hype ?? 0}</span>
        </div>
        {(bSide || streak > 0 || badges.length > 0 || nextIsBackstage) && (
          <div style={{width:'100%', display:'flex', gap:8, flexWrap:'wrap', marginTop:4}}>
            {bSide && <span style={{...pill, background:'#7f1d1d', border:'1px solid #ef4444'}}>🅱️ B-SIDE ACTIVO</span>}
            {!bSide && streak > 0 && <span style={{...pill, background:'#3f1a2f'}}>❌ Racha de fallos: {streak}/2</span>}
            {badges.map((b) => <span key={b} style={{...pill, background:'#1e3a5f'}}>{b}</span>)}
            {nextIsBackstage && <span style={{...pill, background:'#3a240f'}}>{t('player.oneHitAway')}</span>}
          </div>
        )}
        {joining && <div style={{width:'100%', fontSize:12, opacity:.75}}>Reconectando...</div>}
        {lastError && <div style={{width:'100%', color:'#ff9aa8', fontSize:13}}>{lastError}</div>}
      </div>

      {myCityDecision && (
        <div style={{...card, padding:16, border:'1px solid #8B5CF6', background:'linear-gradient(135deg,#2a1a4a,#151b31)'}}>
          <div style={{fontWeight:900, fontSize:18}}>{t('player.yourTurn')}</div>
          <div style={{opacity:.8, marginTop:6, fontSize:14}}>{t('player.choose')} {t('player.skipDesc')}</div>
          <div style={{marginTop:8, fontSize:13, opacity:.75}}>Hype: <b>{hype}</b>/{hypeMax}</div>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:12}}>
            <button disabled={acting || hype >= hypeMax} style={{...optionBtn, background:'#102a4a', borderColor:'#60A5FA', opacity: hype >= hypeMax ? .5 : 1}} onClick={() => decideCity('teaser')}>
              <div style={{fontSize:20}}>📣</div>
              <div style={{fontWeight:900}}>{t('player.teaser')}</div>
              <div style={{fontSize:12, opacity:.75, marginTop:4}}>{hype >= hypeMax ? t('player.hypeFull') : t('player.teaserDesc')}</div>
            </button>
            <button disabled={acting || hype === 0} style={{...optionBtn, background:'#3a240f', borderColor:'#F59E0B', opacity: hype === 0 ? .5 : 1}} onClick={() => decideCity('release')}>
              <div style={{fontSize:20}}>💿</div>
              <div style={{fontWeight:900}}>{t('player.release')}</div>
              <div style={{fontSize:12, opacity:.75, marginTop:4}}>{hype === 0 ? t('player.hypeNeeded') : fill(t('player.fansGain'), { points: publicState?.hype?.rewards?.[hype] ?? 0 })}</div>
            </button>
          </div>
          <button disabled={acting} style={{...optionBtn, width:'100%', marginTop:10, textAlign:'center', fontWeight:800}} onClick={() => decideCity('skip')}>{t('player.skip')}</button>
        </div>
      )}

      {myBackstage && (
        <BackstageCard
          cardType={myBackstage.cardType}
          ownerId={myBackstage.playerId}
          ownerName={me?.name || myBackstage.playerId}
          position={myBackstage.position}
          players={publicState?.players || []}
          canAct={!acting}
          onUse={(cardType, targetPlayerId) => act('gm:reaction_use', { sourcePlayerId: myBackstage.playerId, cardType, targetPlayerId: targetPlayerId || null })}
          onDiscard={() => act('gm:backstage_discard', { playerId: myBackstage.playerId })}
        />
      )}

      {publicState?.lastReaction && <ReactionResult event={publicState.lastReaction} players={publicState.players} />}

      <div style={{...card, padding:16}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:8, marginBottom:8}}>
          <h2 style={{...h2, margin:0}}>{'🎵 ' + t('common.round') + ' ' + (round?.roundNumber ?? '-')}</h2>
          <span style={{...pill, background: isBetting ? '#1f2f5f' : (roundResolved ? '#3f2a12' : '#1f3a2a')}}>{isBetting ? '⏳' : (roundResolved ? '✅' : (round ? '▶' : '...'))}</span>
        </div>

        {!round && (
          <div style={{textAlign:'center', padding:'24px 10px', opacity:.9}}>
            <div style={{fontSize:44, marginBottom:8}}>🎤</div>
            <div style={{fontWeight:800, fontSize:18}}>{t('player.ready')}</div>
            <div style={{opacity:.7, marginTop:6}}>{t('player.wait')}</div>
          </div>
        )}

        {isBetting && (
          <div>
            <div style={{fontSize:'clamp(20px,4vw,30px)', fontWeight:900, lineHeight:1.2, marginBottom:8}}>⏳ {t('player.bettingTitle')}</div>
            <div style={{opacity:.8, marginBottom:14}}>{t('player.bettingDesc')}</div>

            {!decidedBet && (
              <button
                disabled={!canBet}
                onClick={() => setShowBetModal(true)}
                style={{...btn, width:'100%', padding:'16px 18px', fontSize:18, opacity: !canBet ? 0.65 : 1}}
              >
                {t('player.bet')}
              </button>
            )}

            <div style={{marginTop:14, minHeight:24}}>
              {betSending && <span style={{color:'#93C5FD', fontWeight:700}}>{t('player.betSent')}</span>}
              {!betSending && decidedBet && decidedBet.tokenValue > 0 && (
                <span style={{color:'#86EFAC', fontWeight:800}}>✅ {t('player.betConfirmed')} +{decidedBet.tokenValue}</span>
              )}
              {!betSending && decidedBet && Number(decidedBet.tokenValue) === 0 && (
                <span style={{color:'#CBD5E1', fontWeight:700}}>✅ {t('player.betConfirmedNo')}</span>
              )}
              {!decidedBet && !betSending && <span style={{opacity:.75}}>{frozen ? t('player.betBlocked') : t('player.betWaiting')}</span>}
            </div>
          </div>
        )}

        {round && !isBetting && q && (
          <>
            <div style={{fontSize:12, opacity:.7, marginBottom:6}}>{q.icon || '🎶'} {q.type ? String(q.type).toUpperCase() : 'PREGUNTA'} · {q.points ?? 1} pt</div>
            <div style={{fontSize:'clamp(20px,4vw,30px)', fontWeight:900, lineHeight:1.2, marginBottom:14}}>{q.text || 'Pregunta'}</div>

            {options.length > 0 ? (
              <div style={{display:'grid', gap:10}}>
                {options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const showWrong = isPicked && myAnswer && myAnswer.playerId === playerId && myAnswer.correct === false;
                  return (
                    <button key={opt.id} onClick={() => onAnswer(opt.id)} disabled={!canAnswer} style={{
                      ...optionBtn,
                      opacity: (!canAnswer && !isPicked) ? 0.65 : 1,
                      borderColor: isPicked ? '#60A5FA' : '#3a4678',
                      background: showWrong ? '#4a1d2a' : (isPicked ? '#1e2f5f' : '#0f1530'),
                    }}>
                      <span style={{fontWeight:900, marginRight:10}}>{opt.id}.</span>{opt.text}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={notice}>{t('player.noQuestion')}</div>
            )}

            <div style={{marginTop:14, minHeight:24}}>
              {frozen && !roundResolved && <span style={{color:'#93C5FD', fontWeight:700}}>{t('player.blocked')}</span>}
              {picked && !roundResolved && myAnswer?.correct === false && myAnswer?.playerId === playerId && (
                <span style={{color:'#FCA5A5', fontWeight:700}}>{t('player.wrong')}</span>
              )}
              {picked && !roundResolved && !(myAnswer?.correct === false && myAnswer?.playerId === playerId) && (
                <span style={{color:'#93C5FD', fontWeight:700}}>{t('player.sent')}</span>
              )}
              {iWon && <span style={{color:'#86EFAC', fontWeight:800}}>{t('player.won')} (+{lastAnswer?.pointsAwarded ?? 0}).</span>}
              {someoneElseWon && <span style={{color:'#FCD34D', fontWeight:700}}>{t('player.lost')} {winnerName || 'otro jugador'}.</span>}
              {roundResolved && !lastAnswer?.winnerId && <span style={{opacity:.8}}>{t('player.noWinner')}</span>}
            </div>
          </>
        )}

        {round && !isBetting && !q && (
          <div style={{textAlign:'center', padding:'24px 10px', opacity:.9}}>
            <div style={{fontSize:44, marginBottom:8}}>🎤</div>
            <div style={{fontWeight:800, fontSize:18}}>{t('player.ready')}</div>
            <div style={{opacity:.7, marginTop:6}}>{t('player.wait')}</div>
          </div>
        )}
      </div>

      <div style={{fontSize:11, opacity:.55, textAlign:'center'}}>⚡ La primera respuesta correcta gana. ¿Cambiaste de celu? <a href={`/join?code=${encodeURIComponent(roomCode)}`} style={{color:'#9ec1ff'}}>volver a entrar</a>.</div>

      {showBetModal && isBetting && !decidedBet && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,.65)', display:'flex', alignItems:'center', justifyContent:'center', padding:16, zIndex:1000}}>
          <div style={{...card, width:'100%', maxWidth:520, padding:20}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10}}>
              <div>
                <div style={{fontSize:12, opacity:.7, fontWeight:800}}>{t('common.round')} {round?.roundNumber ?? '-'}</div>
                <div style={{fontSize:24, fontWeight:900}}>{t('player.bet')}</div>
              </div>
              <button onClick={() => setShowBetModal(false)} style={{background:'transparent', border:'none', color:'#fff', fontSize:22, cursor:'pointer'}}>✕</button>
            </div>
            <div style={{opacity:.8, marginBottom:14, fontSize:14}}>{t('player.bettingDesc')}</div>
            <div style={{fontSize:12, opacity:.7, marginBottom:8}}>{t('player.bettingTokens')}</div>
            <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:10, marginBottom:12}}>
              {[1,2,3].map((tok) => {
                const used = !availableTokens.includes(tok);
                return (
                  <button
                    key={tok}
                    disabled={!canBet || used}
                    onClick={async () => { await onBet(tok); setShowBetModal(false); }}
                    style={{
                      ...optionBtn,
                      textAlign:'center',
                      opacity: used ? 0.35 : (!canBet ? 0.65 : 1),
                      borderColor: '#3a4678',
                      background: '#0f1530',
                    }}
                  >
                    <div style={{fontWeight:900, fontSize:24}}>+{tok}</div>
                    <div style={{fontSize:11, opacity:.8, marginTop:4}}>{used ? t('player.betUsed') : 'Token'}</div>
                  </button>
                );
              })}
            </div>
            <button
              disabled={!canBet}
              onClick={async () => { await onBet(0); setShowBetModal(false); }}
              style={{...optionBtn, width:'100%', opacity: !canBet ? 0.65 : 1}}
            >
              {t('player.betNo')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
const card: React.CSSProperties = { background:'linear-gradient(180deg, rgba(24,28,58,.96) 0%, rgba(14,18,38,.96) 100%)', border:'1px solid rgba(124,131,255,.18)', borderRadius:20, padding:16, boxShadow:'0 12px 30px rgba(0,0,0,.28)' };
const h2: React.CSSProperties = { margin:'0 0 10px', fontSize:16, color:'#cdd6ff', fontWeight:800 };
const pill: React.CSSProperties = { padding:'6px 12px', borderRadius:999, background:'rgba(99,102,241,.18)', fontSize:12, fontWeight:800, border:'1px solid rgba(124,131,255,.2)' };
const btn: React.CSSProperties = { padding:'10px 16px', borderRadius:12, border:'1px solid #7C3AED', background:'linear-gradient(135deg,#7C3AED,#6366F1)', color:'#fff', fontWeight:800, cursor:'pointer' };
const optionBtn: React.CSSProperties = { padding:'14px 16px', borderRadius:16, border:'1px solid rgba(124,131,255,.25)', background:'linear-gradient(135deg,rgba(37,45,90,.9),rgba(18,24,48,.95))', color:'#fff', textAlign:'left', fontSize:16, cursor:'pointer', boxShadow:'0 6px 18px rgba(0,0,0,.18)' };
const notice: React.CSSProperties = { background:'#1a2342', border:'1px solid #3a4678', padding:12, borderRadius:12, color:'#dbe4ff' };
