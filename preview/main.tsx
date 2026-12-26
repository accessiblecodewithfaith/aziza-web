import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import Home from '@/components/Home';
import Sell from '@/components/Sell';
import Track, { Find, Help } from '@/components/Track';
import Admin, { type Page } from '@/components/Admin';
import { take, useHash } from './nav';

const HOME = ['', 'home', 'cards', 'how', 'safety', 'questions'];
function App() {
  const h = useHash(), home = HOME.includes(h), view = home ? 'home' : h, last = useRef('');
  useEffect(() => { if (last.current !== view) { last.current = view; const e = home && document.getElementById(h); if (e) e.scrollIntoView(); else scrollTo(0, 0); } }, [view, h, home]);
  if (home) return <Home />;
  if (h === 'sell') return <Sell {...take()} />;
  if (h === 'help') return <Help {...take()} />;
  if (h === 'track') return <Find />;
  if (h.startsWith('track-')) return <Track id={h.slice(6)} />;
  if (h.startsWith('admin-trade-')) return <Admin page="trade" id={h.slice(12)} />;
  if (h === 'admin') return <Admin page="overview" />;
  if (h.startsWith('admin-')) { const p = h.slice(6) as Page; if (['trades', 'rates', 'payouts', 'support', 'team'].includes(p)) return <Admin page={p} />; }
  return <Home />;
}
createRoot(document.getElementById('root')!).render(<App />);
