'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, PREVIEW } from '@/lib/nav';
import { naira, useStore } from '@/lib/store';
import { calm, useReveal } from '@/lib/hooks';
import { Mascot } from './Mascot';
import { CardFace, Logo, Roll } from './ui';

const FAQ = [
  ['Do I need an account?', 'No. A phone number and your bank account are enough for small trades. After you are paid, you can save your details so the next one is quicker.'],
  ['Can the amount change after I send my card?', 'Only if the card is not what you told us. Then we show you the new amount and you decide.'],
  ['What if you reject my card?', 'We tell you why in plain words, and you can reply on the same page.'],
  ['Can I use my friend’s bank account?', 'No, the account name has to be yours. It protects people whose cards were stolen.'],
];
const BAND = ['No account needed', 'See your payout first', 'Paid to your own bank', 'Track every step'];
const Star = () => <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 0c1 7 4 10 11 11-7 1-10 4-11 11C10 15 7 12 0 11 7 10 10 7 11 0z" fill="#c9f73a" /></svg>;

export default function Home() {
  const s = useStore(), root = useReveal<HTMLDivElement>(), stage = useRef<HTMLDivElement>(null);
  const cards = s.cards.filter((c) => c.active);
  const [pick, setPick] = useState('Apple'), [amt, setAmt] = useState(100), [open, setOpen] = useState(0);
  const card = cards.find((c) => c.name === pick) ?? cards[0];
  const total = card ? naira(card.pay * amt) : '₦0';

  // The loose cards drift a little with the pointer and with scroll.
  useEffect(() => {
    if (calm()) return;
    let f = 0, x = 0, y = 0;
    const draw = () => { f = 0; const e = stage.current; if (!e) return; e.style.setProperty('--px', String(x)); e.style.setProperty('--py', String(y)); e.style.setProperty('--sy', String(Math.min(scrollY, 900))); };
    const q = () => { f ||= requestAnimationFrame(draw); };
    const move = (e: PointerEvent) => { x = e.clientX / innerWidth - 0.5; y = e.clientY / innerHeight - 0.5; q(); };
    addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', q, { passive: true });
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', q); cancelAnimationFrame(f); };
  }, []);

  return (
    <div ref={root} className="home">
      <header className="wrap top">
        <Link to="/" aria-label="AZIZA home" className="brand"><Logo /></Link>
        <nav aria-label="Main"><a href="#cards">Rates</a><a href="#how">How it works</a><a href="#safety">Safety</a><a href="#questions">Questions</a></nav>
        <Link to="/track" className="btn line">Track a trade</Link>
      </header>
      <main>
        <section className="wrap hero">
          <div className="say">
            <h1 aria-label="Feed him a gift card. Get naira.">{'Feed him a gift card. Get naira.'.split(' ').map((w, i) => <span key={i} aria-hidden="true" className="word" style={{ '--i': i } as CSSProperties}>{w} </span>)}</h1>
            <p>Sell the card you will never use and get paid to your own bank account. You don’t need to sign up.</p>
            <Link to="/sell" className="btn">Sell your card</Link>
          </div>
          <div className="stage" ref={stage}>
            <div className="arch" aria-hidden="true" />
            <div className="fan f1" aria-hidden="true"><CardFace name="Steam" size={20} lift /></div>
            <div className="fan f2" aria-hidden="true"><CardFace name="Apple" size={20} lift /></div>
            <div className="fan f3" aria-hidden="true"><CardFace name="Amazon" size={20} lift /></div>
            <div className="star"><Mascot follow say={total} stretch={0.95 + (amt / 500) * 0.13} label="A cheerful cash machine eating a gift card and pushing out naira notes" /></div>
          </div>
        </section>

        <section className="wrap" aria-label="Payout calculator">
          <div className="calc">
            <div className="c1"><label htmlFor="ct">I have</label><select id="ct" value={card?.name ?? ''} onChange={(e) => setPick(e.target.value)}>{cards.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
            <div className="c2"><label htmlFor="amt"><span>Worth</span><strong>${amt}</strong></label><input id="amt" type="range" min={25} max={500} step={25} value={amt} onChange={(e) => setAmt(+e.target.value)} /></div>
            <div className="c3"><div>You get <span>(sample rate {naira(card?.pay ?? 0)})</span></div><div className="big"><Roll text={total} /></div></div>
            <Link to={`/sell?card=${encodeURIComponent(card?.name ?? '')}&value=${amt}`} className="btn lime">Sell it</Link>
          </div>
        </section>

        <section id="cards" className="wrap pad">
          <div className="head"><h2>What we’re buying</h2><p>Naira for every $1. Sample rates.</p></div>
          <div className="wall">
            {cards.map((c, i) => <Link key={c.name} to={`/sell?card=${encodeURIComponent(c.name)}`} data-in="toss" style={{ '--i': i % 4, '--d': i % 2 ? 1 : -1 } as CSSProperties}><CardFace name={c.name} size={22} lift /><span className="tag"><span>{c.name}</span><strong>{naira(c.pay)}</strong></span></Link>)}
          </div>
        </section>

        <div className="band"><div>{[0, 1, 2, 3].map((k) => <div key={k} aria-hidden={k > 0}>{BAND.map((t) => <span key={t} className="bit">{t}<Star /></span>)}</div>)}</div></div>

        <section id="how" className="wrap pad">
          <h2 className="narrow">Three steps, then you’re paid</h2>
          <div className="steps">
            <div className="step cream" data-in="rise"><h3>Snap the card</h3><p>Pick the brand and value, then send a photo or type the code.</p>
              <div className="mini"><strong>Your card</strong><div className="scan"><CardFace name="Apple" size={22} /><i /></div><div><span>Value</span><strong>$100</strong></div><div><span>You get</span><strong>₦100,000</strong></div></div></div>
            <div className="step sage" data-in="rise" style={{ '--i': 1 } as CSSProperties}><h3>Watch it being checked</h3><p>A real person checks the balance. You follow along from a link, no password.</p><div className="who"><Mascot mood="chew" say="Checking" label="The character chewing while the card is checked" /></div></div>
            <div className="step forest" data-in="rise" style={{ '--i': 2 } as CSSProperties}><h3>Get the alert</h3><p>Once it is approved, naira goes to the bank account in your name.</p><div className="plate"><Mascot mood="cash" label="The character dancing with naira notes" /></div></div>
          </div>
        </section>

        <section id="safety" className="cream"><div className="wrap safe">
          <div data-in="slam"><Mascot mood="stop" say="Stop!" label="The character holding up a hand to say stop" /></div>
          <div><h2>Did someone tell you to pay them with a gift card?</h2><p>It is almost always a scam. Don’t send them the code. Talk to us first, even if you are not selling anything.</p><Link to="/help" className="btn">Talk to someone</Link></div>
        </div></section>

        <section id="questions" className="wrap pad faq"><h2>Things people ask us</h2>
          <div>{FAQ.map(([q, a], i) => <div key={q} className={'qa' + (open === i ? ' open' : '')}><button type="button" aria-expanded={open === i} aria-controls={'a' + i} onClick={() => setOpen(open === i ? -1 : i)}><span>{q}</span><i aria-hidden="true" /></button><div id={'a' + i} className="ans" inert={open !== i}><div><p>{a}</p></div></div></div>)}</div>
        </section>
      </main>
      <footer>
        <div className="wrap last"><div><h2>Got a card lying around?</h2><Link to="/sell" className="btn lime">Sell your card</Link></div><div className="peek" data-in="pop"><Mascot mood="wave" limb="#f6f3eb" label="The character waving" /></div></div>
        <div className="base"><div className="wrap"><span>AZIZA, Nigeria</span><div><Link to="/track">Track a trade</Link><Link to="/help">Report a scam</Link>{PREVIEW && <Link to="/admin">Staff side (preview only)</Link>}</div></div></div>
      </footer>
    </div>
  );
}
