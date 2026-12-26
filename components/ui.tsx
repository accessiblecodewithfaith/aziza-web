'use client';
import type { ReactNode } from 'react';
import { asset } from '@/lib/nav';
import type { Status } from '@/lib/store';

export const Logo = ({ w = 118 }: { w?: number }) => (
  <svg viewBox="0 0 97 20" width={w} height={(w * 20) / 97} fill="currentColor" role="img" aria-label="AZIZA"><path d="M0 20 10 0 20 20zM24 0h18v5L32 15h10v5H24v-5L34 5H24zM46 0h5v20h-5zM55 0h18v5L63 15h10v5H55v-5L65 5H55zM77 20 87 0l10 20z" /></svg>
);

// To show a real photo, put it in /public/cards and add its path here, e.g. Apple: '/cards/apple.jpg'
export const CARD_PHOTOS: Record<string, string> = {
  Apple: '/cards/apple.jpg',
  Steam: '/cards/steam.jpg',
  Amazon: '/cards/amazon.jpg',
  'Google Play': '/cards/google-play.jpg',
  'Razer Gold': '/cards/razer-gold.jpg',
  Xbox: '/cards/xbox.jpg',
  'Visa gift card': '/cards/visa.jpg',
  Sephora: '/cards/sephora.jpg',
};
const TINT: Record<string, [string, string]> = { Apple: ['#e9ebee', '#0b1a12'], Steam: ['#22364a', '#fff'], Amazon: ['#ffb84d', '#0b1a12'], 'Google Play': ['#dff0ff', '#0b1a12'], 'Razer Gold': ['#15301c', '#fff'], Xbox: ['#2c7d34', '#fff'], 'Visa gift card': ['#2b3a8c', '#fff'], Sephora: ['#f4d9d3', '#0b1a12'] };
export const CardFace = ({ name, size = 17, lift }: { name: string; size?: number; lift?: boolean }) => {
  const [bg, fg] = TINT[name] ?? ['#dce5e1', '#0b1a12'], photo = CARD_PHOTOS[name], src = photo && asset(photo);
  return <span className={'face' + (lift ? ' lift' : '')} style={{ background: bg, color: fg, fontSize: size }}>{src ? <img src={src} alt={name + ' gift card'} /> : name}</span>;
};

/** Naira amount whose digits roll like a counter. */
export const Roll = ({ text }: { text: string }) => (
  <span className="roll" role="text" aria-label={text}>
    {text.split('').map((c, i) => /\d/.test(c)
      ? <span key={text.length - i} className="col" aria-hidden="true"><em>{c}</em><i style={{ transform: `translateY(${-c * 10}%)` }}>{'0123456789'.split('').map((d) => <b key={d}>{d}</b>)}</i></span>
      : <span key={'s' + (text.length - i)} aria-hidden="true">{c}</span>)}
  </span>
);

export const Chip = ({ s }: { s: Status | 'Ready' | 'Sent' }) => <span className={'chip c-' + s.replace(' ', '').toLowerCase()}>{s}</span>;
export const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <div className="rows">{rows.map(([a, b]) => <div key={a}><span>{a}</span><strong>{b}</strong></div>)}</div>;
export const Arrow = () => <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M0 8h19M12 1l7 7-7 7" /></svg>;
export const Tick = () => <svg width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="m1 6 4 4 8-9" /></svg>;
export const Field = ({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) => (
  <div className="field"><label htmlFor={id}>{label}</label>{children}{error ? <span className="err" role="alert">{error}</span> : hint ? <span className="hint">{hint}</span> : null}</div>
);
