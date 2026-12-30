export type Lang = 'es' | 'en' | 'pl';
export const LANGS: {id:Lang; label:string; flag:string}[] = [
  {id:'es', label:'ES', flag:'🇪🇸'},
  {id:'en', label:'EN', flag:'🇬🇧'},
  {id:'pl', label:'PL', flag:'🇵🇱'},
];
const KEY = 'hitback_lang';
export function getLang(): Lang {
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
