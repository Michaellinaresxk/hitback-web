export type Lang = 'es' | 'en' | 'pl';
export const LANGS: {id:Lang; label:string; flag:string}[] = [
  {id:'es', label:'ES', flag:'🇪🇸'},
  {id:'en', label:'EN', flag:'🇬🇧'},
  {id:'pl', label:'PL', flag:'🇵🇱'},
];
const KEY = 'hitback_lang';
// The TV speaks the language of the GM's app. Not saved: without a GM it goes back to its own.
let roomLang: Lang | null = null;
export function setRoomLang(l: Lang | null) {
  if (l === roomLang) return;
  roomLang = l;
  window.dispatchEvent(new Event('hitback:lang'));
}
export function getLang(): Lang {
  if (roomLang) return roomLang;
  const v = localStorage.getItem(KEY);
  if (v === 'en' || v === 'pl' || v === 'es') return v;
  const n = (navigator.language || 'es').toLowerCase();
  if (n.startsWith('pl')) return 'pl';
  if (n.startsWith('en')) return 'en';
  return 'es';
}
export function setLang(l: Lang) { localStorage.setItem(KEY, l); window.dispatchEvent(new Event('hitback:lang')); }
export function useLang(): Lang {
  // lightweight: components can listen to event; for now read directly
  return getLang();
}
