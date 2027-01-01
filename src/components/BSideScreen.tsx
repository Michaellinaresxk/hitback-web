import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import { BSIDE_MS, type BSideMoment } from '../utils/bSide';
import { fill } from '../utils/reactionEffects';

const EFFECT_VOLUME = 0.3;

type Props = {
  moments: BSideMoment[];
  nameOf: (playerId: string) => string;
  /** False while a song plays: effects never cover the music. */
  canPlaySound: () => boolean;
  onDone: () => void;
};

/** The record flips: somebody enters B-SIDE, or comes back from it with +1. */
export default function BSideScreen({ moments, nameOf, canPlaySound, onDone }: Props) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const moment = moments[step];
  const kind = moment?.kind;

  useEffect(() => {
    if (!kind) { onDone(); return; }
    let sound: HTMLAudioElement | null = null;
    if (canPlaySound()) {
      sound = new Audio(`/sounds/${kind === 'back' ? 'crowd' : 'whoosh'}.wav`);
      sound.volume = EFFECT_VOLUME;
      sound.play().catch(() => {});
    }
    const timer = window.setTimeout(() => setStep((current) => current + 1), BSIDE_MS);
    return () => { window.clearTimeout(timer); sound?.pause(); };
  }, [step, kind]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!moment) return null;
  const names = moment.playerIds.map(nameOf).join(', ');
  const back = moment.kind === 'back';
  return (
    <div className="hb-overlay hb-bside" role="status">
      <div key={step} className="hb-bside-scene">
        <div className="hb-flip" aria-hidden="true">
          <i><b>{back ? '+1' : 'A'}</b></i>
          <i className="side-b"><b>{back ? '+1' : 'B'}</b></i>
        </div>
        <div>
          <h2>{fill(t(back ? 'display.bsideBack' : 'display.bsideIn'), { player: names, players: names })}</h2>
          <p>{t(back ? 'display.bsideBackText' : 'display.bsideInText')}</p>
        </div>
      </div>
    </div>
  );
}
