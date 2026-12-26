'use client';
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { calm } from '@/lib/hooks';

export type Mood = 'loop' | 'chew' | 'cash' | 'doubt' | 'id' | 'stop' | 'wave' | 'sad';
const INK = '#0b1a12', LIME = '#c9f73a', GREEN = '#0f6b3f', FOREST = '#04331c', CORAL = '#ff7d55', PAPER = '#f6f3eb';
const FONT = 'var(--display)';

const Note = ({ x, y, r = 0, s = 1, c = GREEN }: { x: number; y: number; r?: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-58" y="-30" width="116" height="60" rx="5" fill={c} stroke={INK} strokeWidth="5" />
    <rect x="-47" y="-20" width="94" height="40" rx="3" fill="none" stroke={PAPER} strokeWidth="2" />
    <ellipse rx="19" ry="17" fill={PAPER} />
    <path d="M-6 9V-9L6 9V-9M-11 -3H11M-11 3H11" fill="none" stroke={INK} strokeWidth="2.8" />
  </g>
);
const Gift = ({ x, y, r = 0, s = 1, t = '' }: { x: number; y: number; r?: number; s?: number; t?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x="-60" y="-38" width="120" height="76" rx="9" fill="#fff" stroke={INK} strokeWidth="5" />
    <path d="M24-36h13v72H24z" fill={CORAL} />
    <path d="M30-4C14-26 2-20 6-9c3 7 14 7 24 5 10 2 22 2 25-5 4-11-9-17-25 5z" fill={CORAL} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    {t && <text x="-46" y="25" fontFamily={FONT} fontSize="17" fontWeight="600" fill={INK}>{t}</text>}
  </g>
);

type Arm = [string, number, number];
const L0: Arm = ['M112 236Q62 252 64 306', 64, 310];
const ARMS: Record<string, [Arm, Arm]> = {
  rest: [['M112 236Q62 252 64 306', 64, 310], ['M333 232Q386 250 380 302', 380, 306]],
  up: [['M112 232Q52 214 50 146', 50, 142], ['M333 228Q392 208 394 142', 394, 138]],
  hold: [L0, ['M333 236Q372 262 392 226', 394, 222]],
  stop: [L0, ['M333 228Q388 220 392 150', 392, 142]],
  wave: [L0, ['M333 228Q392 214 390 142', 390, 136]],
};
const POSE: Record<Mood, { arm: string; pupil: [number, number]; brow: string }> = {
  loop: { arm: 'rest', pupil: [0, 6], brow: '' }, chew: { arm: 'rest', pupil: [6, 3], brow: '' }, cash: { arm: 'up', pupil: [0, 2], brow: '' },
  wave: { arm: 'wave', pupil: [4, 0], brow: '' },
  doubt: { arm: 'hold', pupil: [12, 3], brow: 'M150 112Q176 108 204 122M232 102Q262 86 292 104' },
  id: { arm: 'hold', pupil: [12, 4], brow: 'M150 118Q176 108 204 116M232 102Q262 86 292 104' },
  stop: { arm: 'stop', pupil: [0, 0], brow: 'M152 108l50 14M288 100l-50 18' },
  sad: { arm: 'rest', pupil: [-3, 8], brow: 'M152 122l46-14M292 116l-48-14' },
};

/** The AZIZA character. `mood` sets what he is doing; `say` is the text on his screen. */
export function Mascot({ mood = 'loop', say = '₦100,000', label, limb = INK, follow, stretch = 1, className, style }: {
  mood?: Mood; say?: string; label: string; limb?: string; follow?: boolean; stretch?: number; className?: string; style?: CSSProperties;
}) {
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const svg = useRef<SVGSVGElement>(null), eyes = useRef<SVGGElement>(null);
  const loop = mood === 'loop', p = POSE[mood], [l, r] = ARMS[p.arm];

  useEffect(() => {
    if (!follow || calm()) return;
    let f = 0;
    const move = (e: PointerEvent) => { cancelAnimationFrame(f); f = requestAnimationFrame(() => {
      const b = svg.current?.getBoundingClientRect(); if (!b || !eyes.current) return;
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * 0.43), d = Math.hypot(dx, dy) || 1, k = Math.min(9, d / 40);
      eyes.current.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
    }); };
    addEventListener('pointermove', move, { passive: true });
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(f); };
  }, [follow]);

  const smile = !['doubt', 'id', 'stop', 'sad'].includes(mood);
  const arm = (a: Arm, side: 'l' | 'r') => (
    <g className={`m-arm-${side}`}>
      <path d={a[0]} fill="none" stroke={limb} strokeWidth="12" strokeLinecap="round" />
      <circle cx={a[1]} cy={a[2]} r="16" fill="#fff" stroke={INK} strokeWidth="6" />
    </g>
  );
  return (
    <svg ref={svg} viewBox="0 -70 460 520" role="img" aria-label={label} className={`mascot m-${mood} ${className ?? ''}`} style={style}>
      <ellipse cx="220" cy="438" rx="128" ry="9" fill={INK} opacity=".14" />
      <path d="M178 370L172 420M266 370l6 48" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <g fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round"><path d="M130 437q-2-23 24-25l26-3 4 28z" /><path d="M262 437l2-28 26 3q26 2 25 25z" /></g>
      <g className="m-stretch" style={{ transform: `scale(${1 + (1 - stretch) * 0.35}, ${stretch})` }}>
        <g className="m-body">
          {arm(l, 'l')}{arm(r, 'r')}
          <path d="M222 82Q216 54 236 40" fill="none" stroke={limb} strokeWidth="6" strokeLinecap="round" />
          <circle cx="240" cy="32" r="11" fill={CORAL} stroke={INK} strokeWidth="5" />
          <path d="M111 122Q109 84 148 82L292 78Q330 77 331 114L338 340Q339 378 300 380L146 383Q105 384 106 344Z" fill={LIME} stroke={INK} strokeWidth="7" strokeLinejoin="round" />
          <path d="M303 82Q327 83 327 114L334 340Q334 374 300 376L292 376Q312 366 311 338L305 112Q304 92 292 82Z" fill="#a5d31b" />
          <circle cx="179" cy="160" r="31" fill="#fff" stroke={INK} strokeWidth="6" />
          <circle cx="260" cy="157" r="35" fill="#fff" stroke={INK} strokeWidth="6" />
          <g ref={eyes} style={{ transform: `translate(${p.pupil[0]}px, ${p.pupil[1]}px)`, transition: 'transform .15s' }}>
            <g className="m-pupils" fill={INK}><circle cx="181" cy="160" r="13" /><circle cx="260" cy="158" r="14" /><circle cx="186" cy="154" r="4.5" fill="#fff" /><circle cx="266" cy="152" r="4.5" fill="#fff" /></g>
          </g>
          <path d={p.brow || 'M154 112Q178 98 202 110M234 106Q262 90 288 104'} fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <g className="m-mouth">
            {smile && <><path d="M158 214Q218 205 284 212Q287 264 222 267Q158 265 158 214Z" fill={INK} /><path d="M184 252Q222 232 260 251Q243 266 222 266Q200 266 184 252Z" fill={CORAL} /></>}
            {(mood === 'doubt' || mood === 'id') && <path d="M176 240Q206 228 224 240T272 236" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />}
            {mood === 'stop' && <ellipse cx="222" cy="238" rx="25" ry="20" fill={INK} />}
            {mood === 'sad' && <path d="M180 252Q222 220 266 250" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />}
          </g>
          <rect x="146" y="284" width="150" height="42" rx="7" fill={FOREST} stroke={INK} strokeWidth="5" />
          <text x="221" y="313" textAnchor="middle" fontFamily={FONT} fontSize={say.length > 8 ? 21 : 23} fontWeight="600" fill={LIME}>{say}</text>
          <rect x="152" y="339" width="136" height="13" rx="6" fill={INK} />
          {(loop || mood === 'cash' || mood === 'wave') && <>
            <clipPath id={id + 'a'}><rect x="60" y="346" width="320" height="320" /></clipPath>
            <g clipPath={`url(#${id}a)`}><g className="m-cash"><Note x={224} y={392} r={4} s={1.02} c={FOREST} /><Note x={218} y={376} r={-2} s={1.05} /></g></g>
          </>}
          {loop && <>
            <clipPath id={id + 'b'}><rect x="-300" y="-300" width="1000" height="548" /></clipPath>
            <g clipPath={`url(#${id}b)`}><g className="m-gift"><Gift x={221} y={214} s={0.98} /></g></g>
          </>}
          {mood === 'doubt' && <Gift x={392} y={182} r={8} s={0.95} t={say.replace('?', '')} />}
          {mood === 'id' && <g><path d="M394 214L404 178" stroke={INK} strokeWidth="13" strokeLinecap="round" /><circle cx="414" cy="140" r="38" fill="#fff" stroke={INK} strokeWidth="9" /><path d="M394 132q8-16 24-16" fill="none" stroke="#dce5e1" strokeWidth="7" strokeLinecap="round" /></g>}
          {mood === 'stop' && <path className="m-palm" fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" d="M368 150V108q0-9 8-9t8 9V96q0-9 8-9t8 9v12q0-9 8-9t8 9v40q0 26-24 26-20 0-32-20l-12-20q6-10 16-1z" />}
          {mood === 'cash' && <><Note x={50} y={120} r={-16} s={0.95} /><Note x={394} y={116} r={14} s={0.95} /></>}
        </g>
      </g>
    </svg>
  );
}
