import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFitScreen } from '../hooks/useFitScreen';
import { useTvRoom } from '../hooks/useTvRoom';
import { setRoomLang } from '../i18n';
import AwardsGala from '../components/AwardsGala';
import BSideScreen from '../components/BSideScreen';
import CityArrival from '../components/CityArrival';
import ErrorNote from '../components/ErrorNote';
import ReactionCover from '../components/ReactionCover';
import ReactionResult from '../components/ReactionResult';
import Stage, { Equalizer } from '../components/Stage';
import Vinyl from '../components/Vinyl';
import { useI18n } from '../i18n/useI18n';
import { effectBadges, fill, isNextStopBackstage, upcomingReaction } from '../utils/reactionEffects';
import { bSideMoments, type BSideMoment } from '../utils/bSide';
import { alsoRightText, bonusTexts, solutionText, timeText } from '../utils/roundResult';
import { tileAt } from '../utils/tourCity';
import { useRoomStore } from '../store/roomStore';
import tourUiEs from '../data/tour-ui.es.json';

const TOUR_STOPS = 21;
// Plays unheard inside the OK press: some TVs only give sound to a player that has already played.
const UNLOCK_SOUND = '/sounds/whoosh.wav';
const UNLOCK_VOLUME = 0.01;
/** When nobody gets it, the answer is read first and B-SIDE waits its turn. */
const ANSWER_FIRST_MS = 5000;
const MISS_VOLUME = 0.5;
const isBlocked = (error: unknown) => (error as Error)?.name === 'NotAllowedError';

function AnswerLog({ lastAnswer, players, resolved, winnerName, answererName, news }: any) {
  const { t, lang } = useI18n();
  const answers = lastAnswer.answers || [];
  return (
    <div className="hb-stack">
      <p role="status" className={`hb-h3${resolved && winnerName ? ' hb-ok' : ''}`} style={{ fontWeight: 700 }}>
        {!resolved ? fill(t('display.answered'), { player: answererName })
          : winnerName ? fill(t('display.correct'), { player: winnerName, points: lastAnswer.pointsAwarded || 0 })
            : t('player.noWinner')}
      </p>
      {news.map((line: string) => <p key={line} className={resolved && !winnerName ? 'hb-question' : 'hb-lead'} style={{ fontWeight: resolved && !winnerName ? 800 : undefined }}>{line}</p>)}
      {answers.length > 0 && (
        <ol className="hb-well hb-tight" style={{ listStyle: 'none' }} aria-label={t('display.answers')}>
          {answers.map((a: any) => (
            <li key={a.playerId} className="hb-between">
              <b style={{ flex: 1 }}>{players.find((p: any) => p.id === a.playerId)?.name}</b>
              {a.elapsedMs !== undefined && <span style={{ fontVariantNumeric: 'tabular-nums' }}>{timeText(lang, a.elapsedMs)}</span>}
              <span className={a.isCorrect ? 'hb-ok' : 'hb-bad'}>{a.optionId} {a.isCorrect ? t('display.right') : t('display.wrong')}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function GameDisplay() {
  const { t, lang } = useI18n();
  const { connected, roomCode, publicState, lastError, lastAnswer } = useRoomStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [arrival, setArrival] = useState<{ key: string; playerId: string; position: number; game: string; round: number } | null>(null);
  const [bSide, setBSide] = useState<{ key: string; game: string; moments: BSideMoment[]; waits: boolean } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioTimerRef = useRef<number | null>(null);
  const AUDIO_LIMIT_MS = 8000;

  useTvRoom();
  const fitRef = useFitScreen<HTMLDivElement>();
  useEffect(() => { setRoomLang(publicState?.language ?? null); }, [publicState?.language]);
  useEffect(() => () => setRoomLang(null), []);

  const round = publicState?.currentRound;
  const question = round?.question;
  const options = (question?.options || []) as any[];
  const players = (publicState?.players || []) as any[];
  const audioUrl = round?.track?.audioUrl || null;
  const roundKey = `${publicState?.sessionId || ''}-${round?.roundNumber || ''}-${audioUrl || ''}`;

  const playSong = () => {
    audioRef.current?.play().catch((error) => { if (isBlocked(error)) setAudioUnlocked(false); });
  };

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
      setTimeout(playSong, 250);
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
    const handler = () => {
      const a = audioRef.current;
      if (!a || !audioUrl) return;
      a.currentTime = 0;
      playSong();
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
    const t = window.setTimeout(playSong, 150);
    return () => window.clearTimeout(t);
  }, [audioUnlocked, audioUrl, roundKey]);

  const unlockAudio = async () => {
    const a = audioRef.current;
    if (!a) return;
    const warmUp = !audioUrl;
    a.volume = warmUp ? UNLOCK_VOLUME : 1;
    if (warmUp) a.src = UNLOCK_SOUND;
    try {
      await a.play();
    } catch (error) {
      // Interrupted tells nothing, so ask again. Any other failure is about the song, not the permission.
      if (isBlocked(error) || (error as Error)?.name === 'AbortError') return;
    }
    // A round may have started meanwhile: then the player already has its song.
    if (warmUp && a.src.endsWith(UNLOCK_SOUND)) a.pause();
    a.volume = 1;
    setAudioUnlocked(true);
  };

  // Some screens give sound without asking, and then there is nothing to press.
  useEffect(() => { void unlockAudio(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

  const isRoundResolved = !!lastAnswer?.roundResolved;
  const answererName = players.find((p:any) => p.id === lastAnswer?.playerId)?.name || lastAnswer?.playerName || t('player.someone');
  // The winner is the first correct answer, not whoever answered last.
  const winnerPlayer = (isRoundResolved && lastAnswer?.winnerId)
    ? (players.find((p:any) => p.id === lastAnswer.winnerId) || null)
    : null;
  const winnerName = winnerPlayer?.name || null;
  const pendingCityDecision = publicState?.pendingCityDecision || null;
  const decisionPlayer = pendingCityDecision ? players.find((p:any)=>p.id===pendingCityDecision.playerId) : null;
  const backstageCard = publicState?.backstageCard || null;
  const isFinished = publicState?.status === 'finished' || !!lastAnswer?.gameOver;
  const nameOf = (id: string) => players.find((p: any) => p.id === id)?.name || '';
  const news = isRoundResolved ? [solutionText(t, lastAnswer?.solution), alsoRightText(t, lang, lastAnswer?.answers, lastAnswer?.winnerId, nameOf), ...bonusTexts(t, lastAnswer?.bonuses, nameOf)].filter((line): line is string => !!line) : [];
  // The cover stays up after the player continues, now with the result, until the next round starts.
  const settledCard = !round && !publicState?.lastReaction?.automatic ? publicState?.lastReaction : null;
  const cover = isFinished ? null : backstageCard ? upcomingReaction(backstageCard) : settledCard;
  // The answer only reaches the TV when it came from a phone; the decision and the card always do.
  const landing = pendingCityDecision || backstageCard
    || (winnerPlayer ? { playerId: winnerPlayer.id, position: winnerPlayer.boardPosition ?? 0 } : null);
  // One flight per round, even if a card moves the player afterwards.
  const game = publicState?.sessionId || '';
  const tourKey = landing && landing.position > 0 ? `${game}-${landing.playerId}-${publicState?.round ?? 0}` : null;
  // Kept apart from the live state: a quick decision must not cut the flight short.
  useLayoutEffect(() => {
    if (tourKey && landing) setArrival({ key: tourKey, playerId: landing.playerId, position: landing.position, game, round: publicState?.round ?? 0 });
  }, [tourKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const arrivalTile = tileAt(publicState, arrival?.playerId, arrival?.position);
  const showArrival = !!arrival && arrival.game === game && arrival.round === (publicState?.round ?? 0) && !isFinished;
  // B-SIDE goes first: the comeback explains the points, and then the winner travels.
  const moments = bSideMoments(publicState);
  const bSideKey = moments.length > 0 ? `${publicState?.sessionId}-${publicState?.round}` : null;
  const songOn = !!round && round.status !== 'betting';
  // Kept apart from the live state: moving on to the bets must not cut the message short. Only the song does.
  useLayoutEffect(() => {
    if (songOn) setBSide(null);
    else if (bSideKey) setBSide({ key: bSideKey, game, moments, waits: !landing });
  }, [bSideKey, songOn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!bSide?.waits) return;
    const timer = window.setTimeout(() => setBSide((current) => current && { ...current, waits: false }), ANSWER_FIRST_MS);
    return () => window.clearTimeout(timer);
  }, [bSide?.key, bSide?.waits]);
  const showBSide = !!bSide && bSide.game === game && (!bSide.waits || !!round) && !songOn && !isFinished;
  // Effects never play over the song.
  const canPlaySound = () => audioUnlocked && !!audioRef.current?.paused;
  const nobodyGotIt = isRoundResolved && !lastAnswer?.winnerId && !isFinished;
  useEffect(() => {
    if (!nobodyGotIt || !canPlaySound()) return;
    const sound = new Audio('/sounds/wrong.mp3');
    sound.volume = MISS_VOLUME;
    sound.play().catch(() => {});
    return () => sound.pause();
  }, [nobodyGotIt, publicState?.sessionId, publicState?.round]); // eslint-disable-line react-hooks/exhaustive-deps
  const isBetting = (round as any)?.status === 'betting';
  const bets = ((round as any)?.bets || {}) as Record<string, { tokenValue: number }>;
  // Without tokens, or blocked by a card, there is no bet to wait for.
  const bettors = players.filter((p:any) => bets[p.id] !== undefined || (p.availableTokens?.length > 0 && !p.isFrozen));
  const betDecisions = bettors.filter((p:any) => bets[p.id] !== undefined).length;
  const rankedPlayers = [...players].sort((a:any,b:any)=>(b.score ?? 0) - (a.score ?? 0));

  const joinUrl = `${window.location.origin}/join?code=${encodeURIComponent(roomCode || '')}`;
  const inRoom = players.filter((p: any) => p.connected).length;
  const started = publicState?.status === 'playing';
  const answerLog = lastAnswer && (
    <AnswerLog lastAnswer={lastAnswer} players={players} resolved={isRoundResolved} winnerName={winnerName} answererName={answererName} news={news} />
  );

  return (
    <div className="hb-stack">
      <Stage hot={(isRoundResolved && !!winnerPlayer) || isFinished} />
      <audio ref={audioRef} preload="auto" playsInline />

      <div ref={fitRef} className="hb-stack">
        {!roomCode ? (
          <section className="hb-glass hb-panel hb-stack hb-center hb-waiting" style={{ padding: '40px 24px' }}>
            <Vinyl />
            <h1 className="hb-h1" role="status">{t('display.preparing')}</h1>
          </section>
        ) : !started && !isFinished ? (
          <section className="hb-glass hb-panel hb-lobby">
            <div className="hb-stack">
              <p className="hb-lead">{t('display.code')}</p>
              <h1 className="hb-code">{roomCode}</h1>
              <p className="hb-lead">{t('display.lobbyHint')}</p>
              <p className="hb-muted">{players.length > 0 ? fill(t('display.inRoom'), { n: inRoom, total: players.length }) : t('display.waitingPlayers')}</p>
            </div>
            <div className="hb-tight hb-center">
              <img className="hb-qr" alt={t('display.qrAlt')} src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(joinUrl)}`} />
              <p className="hb-muted">{t('display.scan')}</p>
            </div>
          </section>
        ) : (
          <div className="hb-between" style={{ padding: '0 6px' }}>
            <h1 className="hb-h2">{fill(t('display.round'), { n: publicState?.round ?? 0 })}</h1>
            <div className="hb-row hb-muted">
              <span className={`hb-dot${connected ? ' on' : ''}`} role="img" aria-label={connected ? t('display.connected') : t('display.disconnected')} />
              {fill(t('display.roomLabel'), { code: roomCode })}
            </div>
          </div>
        )}

        {publicState?.lastReaction && !cover && !isFinished && <ReactionResult event={publicState.lastReaction} players={publicState.players} />}

        {roomCode && publicState?.sessionId && (
          <div className="hb-board">
            <section className="hb-glass hb-panel hb-stack">
              {question ? (
                <>
                  <div className="hb-between" style={{ alignItems: 'flex-start' }}>
                    <h2 className="hb-question">{question.text}</h2>
                    {isPlaying && <span className="hb-chip lit">{t('display.listening')}</span>}
                  </div>
                  {options.length > 0 ? (
                    <div className="hb-options">
                      {options.map((opt: any) => {
                        const picked = isRoundResolved && lastAnswer?.optionId === opt.id;
                        const state = picked ? (lastAnswer?.correct ? ' right' : ' wrong') : '';
                        return <div key={opt.id} className={`hb-option${state}`} style={{ fontSize: 'clamp(18px,2vw,27px)' }}><span className="letter">{opt.id}</span>{opt.text}</div>;
                      })}
                    </div>
                  ) : <p className="hb-well">{t('display.openQuestion')}</p>}
                  {answerLog}
                  <Equalizer playing={isPlaying} />
                </>
              ) : isBetting ? (
                <>
                  <div className="hb-between">
                    <div><h2 className="hb-h2">{t('display.bettingTitle')}</h2><p className="hb-muted">{t('display.bettingDesc')}</p></div>
                    <span className="hb-chip">{fill(t('display.bettingReady'), { n: betDecisions, total: bettors.length })}</span>
                  </div>
                  <div className="hb-tight">
                    {bettors.map((p: any) => {
                      const bet = bets[p.id];
                      const text = bet === undefined ? t('display.bettingThinking')
                        : Number(bet.tokenValue) === 0 ? t('display.betNo') : fill(t('display.betToken'), { n: bet.tokenValue });
                      return (
                        <div key={p.id} className={`hb-ticket small${Number(bet?.tokenValue) > 0 ? '' : ' plain'}`}>
                          <div><b>{p.name}</b><span>{text}</span></div>
                          <div className="stub"><b>{Number(bet?.tokenValue) > 0 ? `+${bet.tokenValue}` : bet === undefined ? '…' : '0'}</b></div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  {answerLog}
                  {!nobodyGotIt && <div className="hb-stack hb-center hb-waiting">
                    {!answerLog && <Vinyl />}
                    <h2 className="hb-h2">{started ? t('display.nextTrack') : t('display.waitingShow')}</h2>
                    <p className="hb-muted">{decisionPlayer ? fill(t('display.cityWho'), { player: decisionPlayer.name }) : started ? t('display.nextTrackDesc') : t('display.waitingShowDesc')}</p>
                  </div>}
                </>
              )}
            </section>

            <section className="hb-glass hb-panel hb-stack">
              <h2 className="hb-h3">{t('display.players')}</h2>
              {rankedPlayers.map((p: any, index: number) => {
                const pos = Number(p.boardPosition ?? 0);
                const streak = p?.effects?.lossStreak ?? 0;
                const badges: string[] = [];
                if (p?.effects?.bSideActive) badges.push(t('player.bside'));
                else if (streak > 0) badges.push(fill(t('player.streak'), { n: streak }));
                badges.push(...effectBadges(t, p.effects, players));
                if (isNextStopBackstage(pos, publicState?.config?.backstageInterval)) badges.push(t('player.oneHitAway'));
                const leads = index === 0 && (p.score ?? 0) > 0;
                return (
                  <div key={p.id} className="hb-tight">
                    <div className="hb-between">
                      <div className="hb-row" style={{ flexWrap: 'nowrap', minWidth: 0 }}>
                        <div className="hb-avatar" aria-hidden="true">{(p.name || '?').slice(0, 1).toUpperCase()}</div>
                        <div>
                          <b style={{ fontSize: 20 }}>{p.name}</b>
                          <p className="hb-muted hb-small">{fill(t('display.stop'), { n: pos })}, {fill(t('display.hype'), { n: p.hype ?? 0 }).toLowerCase()}{p.connected ? '' : `, ${t('display.away').toLowerCase()}`}</p>
                        </div>
                      </div>
                      <b style={{ fontSize: 36, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: leads ? 'var(--lamp)' : undefined }}>{p.score ?? 0}</b>
                    </div>
                    <div className="hb-track"><span className={leads ? 'lead' : ''} style={{ width: `${Math.min(100, (pos / TOUR_STOPS) * 100)}%` }} /></div>
                    {badges.length > 0 && <div className="hb-row" style={{ gap: 6 }}>{badges.map((b) => <span key={b} className="hb-chip">{b}</span>)}</div>}
                  </div>
                );
              })}
            </section>
          </div>
        )}
      </div>

      {showBSide && <BSideScreen key={bSide.key} moments={bSide.moments} nameOf={nameOf} canPlaySound={canPlaySound} onDone={() => setBSide(null)} />}

      {showArrival && !showBSide && (
        <CityArrival
          key={arrival.key}
          cityId={arrivalTile?.cityId || ''}
          fromCityId={tileAt(publicState, arrival.playerId, arrival.position - 1)?.cityId}
          position={arrival.position}
          actName={arrivalTile?.act ? (tourUiEs as any).tour.acts[arrivalTile.act]?.name : null}
          playerName={nameOf(arrival.playerId)}
          news={news}
          deciding={!!decisionPlayer}
          toBackstage={!!cover}
          canPlaySound={canPlaySound}
          onDone={() => setArrival(null)}
        />
      )}

      {cover && !showArrival && !showBSide && (
        <ReactionCover
          event={cover}
          players={players}
          status={backstageCard ? fill(t('cards.waiting'), { player: nameOf(backstageCard.playerId) })
            : decisionPlayer ? fill(t('display.cityWho'), { player: decisionPlayer.name }) : t('display.nextTrackDesc')}
        />
      )}

      {isFinished && <AwardsGala ranking={rankedPlayers} awards={publicState?.awards || []} canPlaySound={canPlaySound} />}

      {roomCode && !audioUnlocked && <button autoFocus className="hb-btn primary hb-sound" onClick={() => { void unlockAudio(); }}>{t('display.sound')}</button>}
      <ErrorNote error={lastError} />
    </div>
  );
}
