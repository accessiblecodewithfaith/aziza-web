'use client';
import { useEffect, useState } from 'react';
import { Link, PREVIEW, useGo } from '@/lib/nav';
import { api, clock, naira, payout, useStore, type Trade } from '@/lib/store';
import { calm } from '@/lib/hooks';
import { Mascot, type Mood } from './Mascot';
import { PhoneTop, WebTop } from './Sell';
import { Arrow, Rows, Tick } from './ui';

function Steps({ t }: { t: Trade }) {
  const at = t.status === 'Paid' || t.status === 'Failed' ? 4 : t.status === 'Approved' ? 3 : 1;
  const L: [string, string][] = [['Card received', clock(t.at)], ['Checking the card', at === 1 ? 'Happening now' : ''], ['Approved', ''], ['Sent to your bank', at === 4 && t.paidAt ? clock(t.paidAt) : at === 3 ? 'Sending' : '']];
  return <ol className="track-steps">{L.map(([a, b], i) => <li key={a} className={i < at ? 'done' : i === at ? 'now' : ''}><i>{i < at && <Tick />}</i><span>{a}</span><small>{b}</small></li>)}</ol>;
}

function Rain() {
  const [on, set] = useState(false);
  useEffect(() => { if (!calm()) set(true); const i = setTimeout(() => set(false), 5200); return () => clearTimeout(i); }, []);
  return on ? <div className="rain" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <svg key={i} viewBox="-60 -32 120 64" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.23) % 2.2}s`, animationDuration: `${2.4 + (i % 4) * 0.35}s` }}><rect x="-57" y="-29" width="114" height="58" rx="5" fill={i % 3 ? '#0f6b3f' : '#c9f73a'} stroke="#0b1a12" strokeWidth="5" /><ellipse rx="18" ry="16" fill="#f6f3eb" /><path d="M-6 9V-9L6 9V-9M-11 -3H11M-11 3H11" fill="none" stroke="#0b1a12" strokeWidth="3" /></svg>)}</div> : null;
}

export default function Track({ id }: { id: string }) {
  const t = useStore().trades.find((x) => x.id === id), [way, setWay] = useState('BVN'), [saved, setSaved] = useState(false), [copied, setCopied] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { setBusy(false); }, [t?.status]);
  if (!t) return <Find missing={id} />;
  const amount = naira(payout(t)), offer = t.offer ?? t.value;
  const View: Record<string, { mood: Mood; say: string; h: string; p?: string }> = {
    Checking: { mood: 'chew', say: 'Checking', h: 'We’re checking your card', p: 'You can close this page. We will message you when it moves.' },
    Approved: { mood: 'loop', say: amount, h: 'Approved, sending your money', p: 'Your bank usually shows it within minutes.' },
    Paid: { mood: 'cash', say: amount, h: `${amount} is on its way to your bank` },
    Failed: { mood: 'doubt', say: 'Bank?', h: 'Your bank sent the money back', p: 'Nothing is lost. We are checking the account details and will message you.' },
    'New offer': { mood: 'doubt', say: `$${offer}?`, h: `This card is $${offer}, not $${t.value}`, p: 'We checked the balance and it holds less than you told us. Here is what we can pay.' },
    'On hold': { mood: 'id', say: 'ID?', h: 'One more check before we pay', p: payout(t) > 150000 ? 'This trade is above the guest limit, so we need to confirm who you are. Your card is safe with us.' : 'We need to confirm who you are before we pay. Your card is safe with us.' },
    Rejected: { mood: 'sad', say: 'Sorry', h: t.reason === 'Seller kept the card' ? 'You kept your card' : 'We can’t buy this card', p: t.reason === 'Seller kept the card' ? 'We deleted the code. You can still use the card yourself.' : `Reason: ${(t.reason ?? 'not given').toLowerCase()}. If you think this is wrong, reply and we will look again.` },
  };
  const v = View[t.status], paid = t.status === 'Paid';
  const copy = async () => { const txt = `AZIZA receipt\nTrade ${t.id}\n${t.card} $${t.value}\nPaid ${amount}`; if (navigator.share && !PREVIEW) { navigator.share({ title: 'AZIZA receipt', text: txt }).catch(() => {}); return; } try { await navigator.clipboard.writeText(txt); setCopied('Receipt copied'); } catch { setCopied('Could not copy here'); } setTimeout(() => setCopied(''), 2500); };
  const facts: [string, string][] = [['Trade', t.id], ['Card', `${t.card} $${t.value}, ${t.country}`], ['Payout', amount], ['Paid to', `${t.bank}, ending ${t.acct}`]];
  return (
    <div className={'trk s-' + t.status.replace(' ', '').toLowerCase()}>
      {paid && <Rain />}
      <div className="only-wide"><WebTop to="/sell">Sell another card</WebTop></div>
      <main className="wrap tg">
        <div className="only-phone"><PhoneTop /></div>
        <div className="a" key={t.status} aria-live="polite">
          <h1>{v.h}</h1>{v.p && <p>{v.p}</p>}
          <div className="art"><Mascot mood={v.mood} say={v.say} label={v.h} /></div>
        </div>
        <div className="b">
          <h2 className="only-wide">Trade {t.id}</h2>
          {['Checking', 'Approved', 'Paid', 'Failed'].includes(t.status) && <Steps t={t} />}
          {t.status === 'New offer' && <><div className="offers"><div><span>First payout</span><s>{amount}</s></div><div><span>New payout</span><strong>{naira(t.rate * offer)}</strong></div></div><Rows rows={[['Balance found', '$' + offer], ['Rate', naira(t.rate) + ' per $1']]} /><p>If you say no, we delete the code and you keep your card.</p><button type="button" className="btn lime" onClick={() => api.accept(t.id)}>Accept {naira(t.rate * offer)}</button><button type="button" className="btn line" onClick={() => api.decline(t.id)}>No, keep my card</button></>}
          {t.status === 'On hold' && <><div className="ways" role="group" aria-label="How to confirm">{[['BVN', 'Use my BVN', 'Name check only'], ['NIN', 'Use my NIN', 'Name check only'], ['R', 'Upload the receipt', 'From where the card was bought']].map(([k, a, b]) => <button key={k} type="button" aria-pressed={way === k} onClick={() => setWay(k)}><span><strong>{a}</strong><br />{b}</span><Arrow /></button>)}</div><div className="alert"><strong>Selling this for someone else?</strong> It could be a scam. Tell us first.</div><button type="button" className="btn lime" disabled={busy} onClick={() => { setBusy(true); setTimeout(() => api.sendId(t.id), 1200); }}>{busy ? 'Confirming…' : 'Continue'}</button>{PREVIEW && <p className="small">Preview only: we don’t ask for a real number here.</p>}</>}
          {!['New offer', 'On hold'].includes(t.status) && <Rows rows={facts} />}
          {paid && <>{saved ? <p role="status">Saving details switches on once the site is connected to your server.</p> : <p>Want the next one to be faster? We can save your phone and bank details.</p>}{!saved && <button type="button" className="btn lime" onClick={() => setSaved(true)}>Save my details</button>}<button type="button" className="btn line" onClick={copy}>{copied || 'Share receipt'}</button></>}
          {!paid && <Link to={'/help?trade=' + t.id} className="btn line">Message support</Link>}
          {t.status === 'Rejected' && <Link to="/sell" className="btn lime">Sell another card</Link>}
        </div>
      </main>
      {PREVIEW && !paid && <div className="demo"><span>Preview only. Play the staff side:</span><button type="button" onClick={() => api.approve(t.id)}>Approve</button><button type="button" onClick={() => { api.recheck(t.id); api.offer(t.id, Math.max(10, Math.round(t.value / 2))); }}>Card is worth less</button><button type="button" onClick={() => api.hold(t.id)}>Ask for ID</button><button type="button" onClick={() => api.reject(t.id, 'Already used')}>Reject</button></div>}
    </div>
  );
}

export function Find({ missing }: { missing?: string }) {
  const go = useGo(), s = useStore(), [v, set] = useState(''), [e, setE] = useState(missing ? `We can’t find ${missing}.` : '');
  const latest = s.trades[0]?.id ?? 'AZ-2041';
  return (
    <div className="trk"><WebTop to="/sell">Sell a card</WebTop><main className="wrap tg"><div className="a"><h1>Track a trade</h1><p>Use the trade number we sent to your phone.</p><div className="art"><Mascot mood="wave" say="Hello" label="The AZIZA character waving" /></div></div>
      <form className="b" onSubmit={(x) => { x.preventDefault(); const n = v.replace(/\D/g, ''), id = 'AZ-' + n; if (s.trades.some((t) => t.id === id)) go('/track/' + id); else setE('We can’t find that number. Check the message we sent you.'); }}>
        <div className="field"><label htmlFor="tn">Trade number</label><input id="tn" value={v} placeholder={latest} onChange={(x) => { set(x.target.value); setE(''); }} />{e && <span className="err" role="alert">{e}</span>}</div><button className="btn lime">Find it</button>{PREVIEW && <button type="button" className="txt" onClick={() => go('/track/' + latest)}>Preview: open {latest}</button>}</form></main></div>
  );
}

export function Help({ trade }: { trade?: string }) {
  const [text, set] = useState(''), [who, setWho] = useState(''), [done, setDone] = useState(false), [e, setE] = useState('');
  return (
    <div className="trk"><WebTop to="/track">Track a trade</WebTop><main className="wrap tg"><div className="a"><h1>{done ? 'We’ve got your message' : 'Talk to someone'}</h1><p>{done ? 'We will reply to the phone number you gave.' : 'If someone asked you to pay with a gift card, don’t send them the code. Tell us what happened.'}</p><div className="art"><Mascot mood={done ? 'wave' : 'stop'} say={done ? 'Got it' : 'Stop!'} label="The AZIZA character" /></div></div>
      {done ? <div className="b"><p>{PREVIEW ? 'Preview only: you can see this message in Support on the staff side.' : 'Keep your phone close.'}</p><Link to={trade ? '/track/' + trade : '/'} className="btn lime">{trade ? 'Back to my trade' : 'Back to home'}</Link></div>
        : <form className="b" onSubmit={(x) => { x.preventDefault(); if (!/^0[789]\d{9}$/.test(who)) return setE('Enter an 11-digit Nigerian number.'); if (text.trim().length < 5) return setE('Tell us a little about what happened.'); api.ask((trade ? 'Seller, ' + trade : 'Visitor'), text.trim(), trade); setDone(true); }}>
          <div className="field"><label htmlFor="hp">Phone number</label><input id="hp" type="tel" inputMode="numeric" maxLength={11} placeholder="08030000000" value={who} onChange={(x) => { setWho(x.target.value.replace(/\D/g, '')); setE(''); }} /></div>
          <div className="field"><label htmlFor="hm">What happened?</label><textarea id="hm" rows={5} value={text} onChange={(x) => { set(x.target.value); setE(''); }} /><span className="hint">Never write a card code here.</span></div>{e && <span className="err" role="alert">{e}</span>}<button className="btn lime">Send message</button></form>}</main></div>
  );
}
