import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BSIDE_MS, bSideMoments } from '../utils/bSide';
import { useRoomStore } from '../store/roomStore';
import { joinRoom, loadPlayerToken, loadLastPlayerId, sendPlayerAction, sendPlayerAnswer, sendPlayerBet } from '../services/socket';
import BackstageCard from '../components/BackstageCard';
import ReactionResult from '../components/ReactionResult';
import ErrorNote from '../components/ErrorNote';
import { useI18n } from '../i18n/useI18n';
import { fill, reactionInvolves } from '../utils/reactionEffects';
import { solutionText, timeText, type Answer } from '../utils/roundResult';
import { getCity, tileAt } from '../utils/tourCity';

export default function PlayerPage() {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const [search] = useSearchParams();
  const { connected, roomCode, playerId, publicState, lastError, lastAnswer } = useRoomStore();
  const [joining, setJoining] = useState(false);
  const [sending, setSending] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [betSending, setBetSending] = useState(false);
  const [betPicked, setBetPicked] = useState<number | null>(null);
  const [wantsToBet, setWantsToBet] = useState(false);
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
  const frozen = !!me?.effects?.isFrozen;
  const hype = me?.hype ?? 0;
  const hypeMax = publicState?.hype?.max ?? 0;

  const myBet = (round as any)?.bets?.[playerId || ''] ?? null;
  const availableTokens = Array.isArray((me as any)?.availableTokens) ? ((me as any).availableTokens as number[]) : [1,2,3];

  useEffect(() => { setPicked(null); setSending(false); setBetPicked(null); setBetSending(false); setWantsToBet(false); }, [roundKey]);

  // The TV tells the B-SIDE story first: no phone gets ahead of it.
  const bSideMs = round ? 0 : bSideMoments(publicState).length * BSIDE_MS;
  const bSideKey = bSideMs > 0 ? `${publicState?.sessionId}-${publicState?.round}` : null;
  const [bSideSeen, setBSideSeen] = useState<string | null>(null);
  useEffect(() => {
    if (!bSideKey) return;
    const timer = window.setTimeout(() => setBSideSeen(bSideKey), bSideMs);
    return () => window.clearTimeout(timer);
  }, [bSideKey]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const isFinished = publicState?.status === 'finished' || !!lastAnswer?.gameOver;
  const nameOf = (id?: string | null) => publicState?.players.find((p) => p.id === id)?.name || t('player.someone');
  const decidedBet = myBet || (betPicked !== null ? { tokenValue: betPicked } : null);
  const missedMine = Boolean(picked && !roundResolved && myAnswer?.correct === false && myAnswer?.playerId === playerId);
  const asking = Boolean(round && !isBetting && !roundResolved && q);
  const otherCity = publicState?.pendingCityDecision;
  const reaction = publicState?.lastReaction;

  const message = (title: string, text?: string, tone = '') => (
    <section className="hb-stack hb-center hb-moment" role="status">
      <h2 className={`hb-h2 ${tone}`}>{title}</h2>
      {text && <p className="hb-lead">{text}</p>}
    </section>
  );

  const renderCity = (position: number) => {
    const city = getCity(lang, tileAt(publicState, playerId, position)?.cityId);
    return (
      <section className="hb-stack hb-moment">
        <div className="hb-tight">
          <h2 className="hb-h1">{city.city || t('player.cityTitle')}</h2>
          <p className="hb-lead">{fill(t('player.cityHint'), { hype, max: hypeMax })}</p>
        </div>
        {hype < hypeMax && (
          <button className="hb-btn tall block primary" disabled={acting} onClick={() => decideCity('teaser')}>
            {t('player.teaser')}<small>{t('player.teaserDesc')}</small>
          </button>
        )}
        {hype > 0 && (
          <button className={`hb-btn tall block${hype >= hypeMax ? ' primary' : ''}`} disabled={acting} onClick={() => decideCity('release')}>
            {t('player.release')}<small>{fill(t('player.fansGain'), { points: publicState?.hype?.rewards?.[hype] ?? 0 })}</small>
          </button>
        )}
        <button className="hb-btn block" disabled={acting} onClick={() => decideCity('skip')}>{t('player.skip')}</button>
      </section>
    );
  };

  const renderBet = () => {
    if (frozen) return message(t('player.blocked'), t('player.watchTv'));
    if (betSending) return message(t('player.betSending'));
    if (decidedBet) {
      const amount = Number(decidedBet.tokenValue);
      return message(amount ? fill(t('player.betConfirmed'), { n: amount }) : t('player.betConfirmedNo'), t('player.betWaiting'));
    }
    if (availableTokens.length === 0) return message(t('player.ready'), t('player.betWaiting'));
    return (
      <section className="hb-stack hb-moment">
        <div className="hb-tight">
          <h2 className="hb-h2">{t(wantsToBet ? 'player.betHowMuch' : 'player.bettingTitle')}</h2>
          <p className="hb-lead">{t('player.bettingDesc')}</p>
        </div>
        {wantsToBet ? (
          <>
            <div className="hb-tokens">
              {availableTokens.map((value) => (
                <button key={value} className="hb-token" disabled={!canBet} onClick={() => void onBet(value)}>+{value}</button>
              ))}
            </div>
            <button className="hb-btn block" onClick={() => setWantsToBet(false)}>{t('player.back')}</button>
          </>
        ) : (
          <div className="hb-yesno">
            <button className="hb-btn primary" disabled={!canBet} onClick={() => setWantsToBet(true)}>{t('player.yes')}</button>
            <button className="hb-btn" disabled={!canBet} onClick={() => void onBet(0)}>{t('player.no')}</button>
          </div>
        )}
      </section>
    );
  };

  const renderQuestion = () => {
    if (frozen) return message(t('player.blocked'), t('player.watchTv'));
    if (options.length === 0) return message(q.text, t('player.noQuestion'));
    if (alreadyAnswered && !picked) return message(t('player.sent'), t('player.watchTv'));
    return (
      <section className="hb-stack hb-moment">
        <h2 className="hb-h2">{q.text}</h2>
        <div className="hb-options">
          {options.filter((opt) => !picked || picked === opt.id).map((opt) => (
            <button key={opt.id} className={`hb-option${picked ? (missedMine ? ' wrong' : ' picked') : ''}`} disabled={!canAnswer} onClick={() => onAnswer(opt.id)}>
              <span className="letter">{opt.id}</span>{opt.text}
            </button>
          ))}
        </div>
        {picked && <p role="status" className={`hb-lead${missedMine ? ' hb-bad' : ''}`}>{t(missedMine ? 'player.wrong' : 'player.sent')}</p>}
      </section>
    );
  };

  /** Nothing to do: say what is happening and send the eyes to the TV. */
  const renderWaiting = () => {
    if (otherCity) {
      const city = getCity(lang, tileAt(publicState, otherCity.playerId, otherCity.position)?.cityId).city;
      return message(fill(t(city ? 'player.otherCity' : 'player.otherDeciding'), { player: nameOf(otherCity.playerId), city: city || '' }), t('player.watchTv'));
    }
    if (publicState?.backstageCard) return message(fill(t('player.otherBackstage'), { player: nameOf(publicState.backstageCard.playerId) }), t('player.watchTv'));
    const solution = solutionText(t, lastAnswer?.solution);
    const answers: Answer[] = lastAnswer?.answers || [];
    const mine = answers.find((a) => a.playerId === playerId);
    const first = answers.find((a) => a.playerId === lastAnswer?.winnerId);
    const myTime = mine?.elapsedMs === undefined ? null : fill(t('player.time'), { time: timeText(lang, mine.elapsedMs) });
    const detail = [solution || t('player.wait'), myTime].filter(Boolean).join(' ');
    if (iWon) return message(fill(t('player.won'), { points: lastAnswer?.pointsAwarded ?? 0 }), detail, 'hb-ok');
    if (mine?.isCorrect && first) return message(fill(t('player.rightLate'), { player: nameOf(first.playerId), time: timeText(lang, mine.atMs - first.atMs) }), detail, 'hb-ok');
    if (someoneElseWon) return message(fill(t('player.lost'), { player: winnerName || t('player.someone') }), detail);
    if (roundResolved) return message(t('player.noWinner'), detail);
    return message(t('player.ready'), t(publicState?.status === 'playing' ? 'player.wait' : 'player.waitGm'));
  };

  // One thing at a time: what this player has to do right now, or a short message.
  let moment: ReactNode;
  if (isFinished) {
    // The TV hands out the awards and names the winner at the end.
    moment = message(t('display.finished'), t('player.watchTv'));
  } else if (bSideKey && bSideSeen !== bSideKey) {
    moment = message(t('player.watchTv'));
  } else if (myBackstage) {
    moment = (
      <BackstageCard
        key={`${myBackstage.cardType}-${myBackstage.position}`}
        card={myBackstage}
        players={publicState?.players || []}
        busy={acting}
        onContinue={(targetPlayerId) => act('gm:reaction_use', { sourcePlayerId: myBackstage.playerId, cardType: myBackstage.cardType, targetPlayerId: targetPlayerId || null })}
      />
    );
  } else if (myCityDecision) moment = renderCity(myCityDecision.position);
  else if (isBetting) moment = renderBet();
  else if (asking) moment = renderQuestion();
  else {
    moment = (
      <>
        {reaction && reactionInvolves(reaction, playerId) && <ReactionResult event={reaction} players={publicState?.players || []} />}
        {renderWaiting()}
      </>
    );
  }

  return (
    <div className="hb-stack hb-narrow hb-player">
      <header className="hb-between">
        <h1 className="hb-h3">{me?.name}</h1>
        <b className="hb-fans">{fill(t(me?.score === 1 ? 'player.oneFan' : 'display.winnerPoints'), { n: me?.score ?? 0 })}</b>
      </header>
      {(!connected || joining) && <p className="hb-error" role="status">{t('player.reconnecting')}</p>}
      <ErrorNote error={lastError} />
      {me?.effects?.bSideActive && (isBetting || asking) && !frozen && <p className="hb-lead">{t('player.bside')}</p>}
      {moment}
    </div>
  );
}
