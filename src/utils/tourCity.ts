import type { Lang } from '../i18n';
import tourCitiesEn from '../data/tour-cities.en.json';
import tourCitiesEs from '../data/tour-cities.es.json';
import tourCitiesPl from '../data/tour-cities.pl.json';
import type { PublicState } from '../types';

export type TourCity = { city?: string; country?: string; venue?: string; story?: string; realFact?: string };

const TOUR_CITIES: Record<Lang, Record<string, TourCity>> = { es: tourCitiesEs, en: tourCitiesEn, pl: tourCitiesPl };

export const getCity = (lang: Lang, cityId?: string): TourCity => (cityId && TOUR_CITIES[lang][cityId]) || {};

/** The stop a player is at, from their own route. */
export const tileAt = (state: PublicState | null, playerId?: string, position?: number) =>
  state?.worldTourRoutes?.[playerId ?? '']?.find((tile) => tile.position === position);
