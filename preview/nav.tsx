import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
export const PREVIEW = true;
export const asset = (path: string) => path.replace(/^\//, '');
// Hash routes: /track/AZ-2041 -> #track-AZ-2041. Query values are kept in memory.
let query: Record<string, string> = {};
export const toHash = (to: string) => { const [p, h] = to.split('#'); if (h) return '#' + h; const path = p.split('?')[0].replace(/^\//, '').replace(/\//g, '-'); return '#' + (path || 'home'); };
export const take = () => query;
export const go = (to: string) => { query = Object.fromEntries(new URLSearchParams(to.split('?')[1] ?? '')); const h = toHash(to); if (location.hash === h) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };
export const Link = ({ to, onClick, ...p }: { to: string; children: ReactNode } & Omit<ComponentProps<'a'>, 'href'>) => <a href={toHash(to)} {...p} onClick={(e) => { onClick?.(e); e.preventDefault(); go(to); }} />;
export const useGo = () => go;
export function useHash() { const [h, set] = useState(() => location.hash.slice(1)); useEffect(() => { const f = () => set(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h; }
