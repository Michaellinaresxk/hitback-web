import { useLayoutEffect, useRef } from 'react';

// Narrower screens are not TVs: there you can scroll.
const TV_MIN_WIDTH = 981;

/** Nobody can scroll a TV: when the content is taller than the screen, it shrinks just enough to fit. */
export function useFitScreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const content = ref.current;
    const frame = content?.closest('main');
    if (!content || !frame) return;
    const fit = () => {
      content.style.setProperty('zoom', '1');
      if (window.innerWidth < TV_MIN_WIDTH) return;
      const { paddingTop, paddingBottom } = getComputedStyle(frame);
      const room = window.innerHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
      const height = content.offsetHeight;
      if (height > room) content.style.setProperty('zoom', String(room / height));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(content);
    window.addEventListener('resize', fit);
    return () => { observer.disconnect(); window.removeEventListener('resize', fit); };
  }, []);
  return ref;
}
