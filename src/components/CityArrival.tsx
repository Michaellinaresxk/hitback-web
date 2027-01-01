import { useEffect, useState } from 'react';
import { cityPhoto } from '../data/cityPhotos';
import { useI18n } from '../i18n/useI18n';
import { fill } from '../utils/reactionEffects';
import { getCity } from '../utils/tourCity';

export const FLIGHT_MS = 5000;
const CITY_MS = 10000;
const EFFECT_VOLUME = 0.3;
const ROUTE = 'M90 250 Q500 10 910 250';

type Props = {
  cityId: string;
  fromCityId?: string;
  position: number;
  actName?: string | null;
  playerName: string;
  /** What everybody wants to know about the round: the right answer and who else got points. */
  news: string[];
  /** The player still has to choose what to do in the city. */
  deciding: boolean;
  /** The plane lands backstage: its card comes next, without the city poster. */
  toBackstage: boolean;
  /** False while a song plays: effects never cover the music. */
  canPlaySound: () => boolean;
  onDone: () => void;
};

/** The flight to the next city and its poster. Nobody has to touch the TV. */
export default function CityArrival({ cityId, fromCityId, position, actName, playerName, news, deciding, toBackstage, canPlaySound, onDone }: Props) {
  const { t, lang } = useI18n();
  const [landed, setLanded] = useState(false);

  // Remounted for every arrival, so the sequence runs once.
  useEffect(() => {
    let sound: HTMLAudioElement | null = null;
    const play = (file: string) => {
      if (!canPlaySound()) return;
      sound = new Audio(`/sounds/${file}.wav`);
      sound.volume = EFFECT_VOLUME;
      sound.play().catch(() => {});
    };
    play('whoosh');
    const landing = window.setTimeout(() => { setLanded(true); play('crowd'); }, FLIGHT_MS);
    const end = window.setTimeout(onDone, FLIGHT_MS + CITY_MS);
    return () => { window.clearTimeout(landing); window.clearTimeout(end); sound?.pause(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const skipPoster = landed && toBackstage;
  useEffect(() => { if (skipPoster) onDone(); }, [skipPoster]); // eslint-disable-line react-hooks/exhaustive-deps

  const place = getCity(lang, cityId);
  const city = place.city || fill(t('cards.stop'), { n: position });
  const venue = place.venue || city;
  const from = getCity(lang, fromCityId).city || t('display.tourStart');
  const photo = cityPhoto(cityId);

  return (
    <div className="hb-arrival" role="dialog" aria-label={city}>
      <img className={`hb-arrival-photo${landed ? ' is-landed' : ''}`} src={photo} alt="" />
      {!landed ? (
        <div className="hb-flight">
          <div className="hb-tight hb-center">
            <p className="hb-lead">{fill(t('display.travel'), { player: playerName })}</p>
            <h2 className="hb-h1">{city}</h2>
            {news.map((line) => <p key={line} className="hb-lead">{line}</p>)}
          </div>
          <div className="hb-sky" aria-hidden="true">
            <i className="hb-cloud" /><i className="hb-cloud" /><i className="hb-cloud" />
            <svg viewBox="0 0 1000 300">
              <path className="route" d={ROUTE} />
              <path className="route flown" d={ROUTE} />
              <circle cx="90" cy="250" r="9" /><circle className="goal" cx="910" cy="250" r="12" />
              <g className="plane-x"><g className="plane-y"><g className="plane-tilt">
                <path className="plane" d="M44 0c0-5-9-8-19-8H10L-9-37h-10l9 29h-20l-9-12h-8l5 20-5 20h8l9-12h20l-9 29h10L10 8h15c10 0 19-3 19-8z" />
              </g></g></g>
            </svg>
            <b className="from">{from}</b><b className="to">{city}</b>
          </div>
          <div className="hb-ticket">
            <div><span>{t('display.tourPass')}</span><b>{playerName}</b></div>
            <div><span>{t('display.venue')}</span><b>{venue}</b></div>
            <div className="stub"><b>{position}</b><span>{t('display.stopOf')}</span></div>
          </div>
        </div>
      ) : (
        <div className="hb-poster">
          <div className="hb-tight">
            <p className="hb-poster-name">{fill(t('display.arrived'), { player: playerName })}</p>
            <h2>{city}</h2>
            <p className="hb-poster-venue">{venue !== city ? `${venue}, ` : ''}{place.country}</p>
          </div>
          <div className="hb-poster-foot">
            {news.length > 0 && <p>{news.join(' ')}</p>}
            <p><b>{t('display.fact')}</b> {place.realFact || place.story || t('display.factFallback')}</p>
            <div className="hb-ticket small">
              <div>{actName && <span>{actName}</span>}<b>{deciding ? fill(t('display.cityWho'), { player: playerName }) : t('display.nextTrack')}</b></div>
              <div className="stub"><b>{position}</b><span>{t('display.stopOf')}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
