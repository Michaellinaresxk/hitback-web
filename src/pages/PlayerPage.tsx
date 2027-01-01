import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRoomStore } from '../store/roomStore';
import { joinRoom, loadPlayerToken, loadLastPlayerId, sendPlayerAction, sendPlayerAnswer, sendPlayerBet } from '../services/socket';
import BackstageCard from '../components/BackstageCard';
import ReactionResult from '../components/ReactionResult';
import ErrorNote from '../components/ErrorNote';
import Vinyl from '../components/Vinyl';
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
      <section className="hb-glass hb-panel hb-stack hb-narrow">
        <h1 className="hb-h2">{t('join.title')}</h1>
        <p className="hb-muted">{t('join.subtitle')}</p>
        <button className="hb-btn primary" onClick={() => nav('/join')}>{t('nav.join')}</button>
      </section>
    );
  }

  const decidedBet = myBet || (betPicked !== null ? { tokenValue: betPicked } : null);
  const missedMine = Boolean(picked && !roundResolved && myAnswer?.correct === false && myAnswer?.playerId === playerId);

  return (
    <div className="hb-stack hb-narrow">
      <section className="hb-glass hb-panel hb-stack">
        <div className="hb-row">
          <div className="hb-avatar" aria-hidden="true">{(me?.name || '?').slice(0, 1).toUpperCase()}</div>
          <div>
            <h1 className="hb-h3">{me?.name}</h1>
            <p className="hb-muted hb-small hb-row" style={{ gap: 7 }}>
              <span className={`hb-dot${connected && !joining ? ' on' : ''}`} />
              {fill(t('player.room'), { code: roomCode })}, {(connected && !joining ? t('player.online') : t('player.reconnecting')).toLowerCase()}
            </p>
          </div>
        </div>
        <div className="hb-stats">
          <div className="hb-well"><b>{me?.score ?? 0}</b><span>{t('player.fans')}</span></div>
          <div className="hb-well"><b>{me?.boardPosition ?? 0}</b><span>{t('player.stop')}</span></div>
          <div className="hb-well"><b>{hype}/{hypeMax}</b><span>{t('player.hype')}</span></div>
        </div>
        {(bSide || streak > 0 || badges.length > 0 || nextIsBackstage) && (
          <div className="hb-row">
            {bSide && <span className="hb-chip lit">{t('player.bside')}</span>}
            {!bSide && streak > 0 && <span className="hb-chip">{fill(t('player.streak'), { n: streak })}</span>}
            {badges.map((b) => <span key={b} className="hb-chip">{b}</span>)}
            {nextIsBackstage && <span className="hb-chip lit">{t('player.oneHitAway')}</span>}
          </div>
        )}
        <ErrorNote error={lastError} />
      </section>

      {myBackstage && (
        <BackstageCard
          key={`${myBackstage.cardType}-${myBackstage.position}`}
          cardType={myBackstage.cardType}
          ownerId={myBackstage.playerId}
          ownerName={me?.name || ''}
          position={myBackstage.position}
          players={publicState?.players || []}
          busy={acting}
          onContinue={(targetPlayerId) => act('gm:reaction_use', { sourcePlayerId: myBackstage.playerId, cardType: myBackstage.cardType, targetPlayerId: targetPlayerId || null })}
        />
      )}

      {myCityDecision && (
        <section className="hb-glass hb-panel hb-stack">
          <div className="hb-tight"><h2 className="hb-h2">{t('player.cityTitle')}</h2><p className="hb-muted">{t('player.cityHint')}</p></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="hb-btn tall" disabled={acting || hype >= hypeMax} onClick={() => decideCity('teaser')}>
              {t('player.teaser')}<small>{hype >= hypeMax ? t('player.hypeFull') : t('player.teaserDesc')}</small>
            </button>
            <button className="hb-btn tall" disabled={acting || hype === 0} onClick={() => decideCity('release')}>
              {t('player.release')}<small>{hype === 0 ? t('player.hypeNeeded') : fill(t('player.fansGain'), { points: publicState?.hype?.rewards?.[hype] ?? 0 })}</small>
            </button>
          </div>
          <button className="hb-btn block" disabled={acting} onClick={() => decideCity('skip')}>{t('player.skip')}</button>
        </section>
      )}

      {publicState?.lastReaction && <ReactionResult event={publicState.lastReaction} players={publicState.players} />}

      {(round || !(myBackstage || myCityDecision)) && <section className="hb-glass hb-panel hb-stack">
        {(!round || (!isBetting && !q)) && (
          <div className="hb-stack hb-center hb-waiting">
            <Vinyl />
            <h2 className="hb-h2">{t('player.ready')}</h2>
            <p className="hb-muted">{t('player.wait')}</p>
          </div>
        )}

        {isBetting && (
          <>
            <div className="hb-tight">
              <p className="hb-muted">{fill(t('player.round'), { n: round?.roundNumber ?? '' })}</p>
              <h2 className="hb-h2">{t('player.bettingTitle')}</h2>
              <p className="hb-muted">{t('player.bettingDesc')}</p>
            </div>
            {!decidedBet && !frozen && <button className="hb-btn primary block" disabled={!canBet} onClick={() => setShowBetModal(true)}>{t('player.bet')}</button>}
            <p role="status">
              {frozen ? t('player.blocked')
                : betSending ? t('player.betSending')
                  : !decidedBet ? <span className="hb-muted">{t('player.betWaiting')}</span>
                    : Number(decidedBet.tokenValue) === 0 ? t('player.betConfirmedNo')
                      : <b className="hb-ok">{fill(t('player.betConfirmed'), { n: decidedBet.tokenValue })}</b>}
            </p>
          </>
        )}

        {round && !isBetting && q && (
          <>
            <div className="hb-tight">
              <p className="hb-muted">{fill(t('player.round'), { n: round.roundNumber ?? '' })}, {fill(t('player.points'), { n: q.points ?? 1 })}</p>
              <h2 className="hb-h2">{q.text}</h2>
            </div>
            {options.length > 0 ? (
              <div className="hb-options">
                {options.map((opt) => {
                  const isPicked = picked === opt.id;
                  const state = !isPicked ? (canAnswer ? '' : ' dim') : missedMine ? ' wrong' : iWon ? ' right' : ' picked';
                  return (
                    <button key={opt.id} className={`hb-option${state}`} disabled={!canAnswer} onClick={() => onAnswer(opt.id)}>
                      <span className="letter">{opt.id}</span>{opt.text}
                    </button>
                  );
                })}
              </div>
            ) : <p className="hb-well">{t('player.noQuestion')}</p>}
            <p role="status" style={{ minHeight: 24, fontWeight: 600 }}>
              {frozen && !roundResolved && t('player.blocked')}
              {missedMine && <span className="hb-bad">{t('player.wrong')}</span>}
              {picked && !roundResolved && !missedMine && t('player.sent')}
              {iWon && <span className="hb-ok">{fill(t('player.won'), { points: lastAnswer?.pointsAwarded ?? 0 })}</span>}
              {someoneElseWon && fill(t('player.lost'), { player: winnerName || t('player.someone') })}
              {roundResolved && !lastAnswer?.winnerId && t('player.noWinner')}
            </p>
          </>
        )}
      </section>}

      <p className="hb-muted hb-small" style={{ textAlign: 'center' }}>
        {t('player.rejoinHint')} <a href={`/join?code=${encodeURIComponent(roomCode)}`} style={{ color: 'var(--ink)' }}>{t('join.rejoin')}</a>
      </p>

      {showBetModal && isBetting && !decidedBet && (
        <div className="hb-overlay">
          <div role="dialog" aria-modal="true" aria-labelledby="bet-title" className="hb-glass hb-panel hb-dialog hb-stack">
            <div className="hb-between">
              <h2 id="bet-title" className="hb-h2">{t('player.bet')}</h2>
              <button className="hb-btn" onClick={() => setShowBetModal(false)}>{t('player.close')}</button>
            </div>
            <p className="hb-muted">{t('player.bettingDesc')}</p>
            <div className="hb-stats">
              {[1, 2, 3].map((tok) => {
                const used = !availableTokens.includes(tok);
                return (
                  <button key={tok} className="hb-btn" style={{ flexDirection: 'column', gap: 0, padding: 18 }} disabled={!canBet || used}
                    onClick={async () => { await onBet(tok); setShowBetModal(false); }}>
                    <b style={{ fontSize: 30 }}>+{tok}</b>
                    <span>{used ? t('player.betUsed') : t('player.token')}</span>
                  </button>
                );
              })}
            </div>
            <button className="hb-btn block" disabled={!canBet} onClick={async () => { await onBet(0); setShowBetModal(false); }}>{t('player.betNo')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
