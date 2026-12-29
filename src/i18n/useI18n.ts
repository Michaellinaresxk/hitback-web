import { useEffect, useState } from 'react';
import { getLang, setLang, type Lang } from './index';
import { messages } from './messages';

export function useI18n() {
  const [lang, setLangState] = useState<Lang>(getLang());
  useEffect(() => {
    const h = () => setLangState(getLang());
    window.addEventListener('hitback:lang', h);
    window.addEventListener('storage', h);
    return () => { window.removeEventListener('hitback:lang', h); window.removeEventListener('storage', h); };
  }, []);
  const t = (path: string): string => {
    const parts = path.split('.');
    let cur: any = messages[lang];
    for (const p of parts) cur = cur?.[p];
    if (typeof cur === 'string') return cur;
    // fallback es
    let fb: any = messages.es;
    for (const p of parts) fb = fb?.[p];
    return typeof fb === 'string' ? fb : path;
  };
  return { lang, setLang: (l:Lang) => { setLang(l); setLangState(l); }, t };
}
