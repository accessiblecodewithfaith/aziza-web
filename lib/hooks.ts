'use client';
import { useEffect, useRef, useState } from 'react';

export const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays an entrance once when the element scrolls into view. Without script or motion, everything is simply visible. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current; if (!root || calm()) return;
    const els = [...root.querySelectorAll<HTMLElement>('[data-in]')];
    const below = els.filter((e) => e.getBoundingClientRect().top > innerHeight * 0.92);
    below.forEach((e) => e.classList.add('wait'));
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      const e = x.target as HTMLElement; io.unobserve(e);
      e.classList.remove('wait'); e.classList.add('in-' + e.dataset.in);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    below.forEach((e) => io.observe(e));
    return () => { io.disconnect(); below.forEach((e) => e.classList.remove('wait')); };
  }, []);
  return ref;
}

export function useNow(ms = 20000) {
  const [now, set] = useState(() => Date.now());
  useEffect(() => { const i = setInterval(() => set(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return now;
}

export function usePhone() {
  const [phone, set] = useState<boolean | null>(null);
  useEffect(() => { const m = matchMedia('(max-width: 759px)'); const f = () => set(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return phone;
}
