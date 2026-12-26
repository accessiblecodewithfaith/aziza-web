'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, PREVIEW, useGo } from '@/lib/nav';
import { api, BANKS, COUNTRIES, KINDS, naira, useStore, VALUES, type Draft } from '@/lib/store';
import { usePhone } from '@/lib/hooks';
import { Mascot } from './Mascot';
import { CardFace, Field, Logo, Roll, Rows } from './ui';

const EMPTY: Draft = { card: 'Apple', country: 'USA', kind: 'Physical', value: 100, phone: '', bank: '', acct: '', name: '', code: '', photo: '' };
type Errs = Partial<Record<'code' | 'phone' | 'otp' | 'bank' | 'acct' | 'mine', string>>;

export default function Sell({ card, value }: { card?: string; value?: string }) {
  const s = useStore(), go = useGo(), phone = usePhone();
  const cards = s.cards.filter((c) => c.active);
  const [d, setD] = useState<Draft>(EMPTY), [step, setStep] = useState(1), [err, setErr] = useState<Errs>({}), [typing, setTyping] = useState(false);
  const [otp, setOtp] = useState(''), [sent, setSent] = useState(false), [wait, setWait] = useState(0), [mine, setMine] = useState(false), [via, setVia] = useState('WhatsApp'), [find, setFind] = useState('');
  const file = useRef<HTMLInputElement>(null), head = useRef<HTMLHeadingElement>(null), first = useRef(true);
  const put = (p: Partial<Draft>) => { setD((x) => ({ ...x, ...p })); setErr({}); };

  useEffect(() => { const v = Number(value); setD((x) => ({ ...x, ...(card ? { card } : {}), ...(v >= 25 && v <= 500 ? { value: v } : {}) })); }, [card, value]);
  useEffect(() => { if (!wait) return; const i = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(i); }, [wait]);
  // A real build asks the bank network for the account name here.
  useEffect(() => { if (d.bank && /^\d{10}$/.test(d.acct)) { const i = setTimeout(() => setD((x) => ({ ...x, name: 'Tunde Adeyemi' })), 500); return () => clearTimeout(i); } setD((x) => (x.name ? { ...x, name: '' } : x)); }, [d.bank, d.acct]);
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); head.current?.focus({ preventScroll: true }); }, [step]);

  if (phone === null || !cards.length) return <div className="hold-page" />;
  const cur = cards.find((c) => c.name === d.card) ?? cards[0], total = naira(cur.pay * d.value);
  const values = VALUES.includes(d.value) ? VALUES : [...VALUES, d.value].sort((a, b) => a - b);

  const check = (n: number): Errs => {
    const e: Errs = {};
    if (n === 3 && !d.photo && d.code.trim().length < 8) e.code = typing ? 'Enter the full code from the card.' : 'Add a photo of the card, or type the code.';
    if (n === 4) { if (!/^0[789]\d{9}$/.test(d.phone)) e.phone = 'Enter an 11-digit Nigerian number, like 0803 000 0000.'; else if (!sent) e.otp = 'Get the SMS code first.'; else if (!/^\d{6}$/.test(otp)) e.otp = 'Enter the 6 digits from the SMS.'; }
    if (n === 5) { if (!d.bank) e.bank = 'Choose your bank.'; if (!/^\d{10}$/.test(d.acct)) e.acct = 'Account numbers have 10 digits.'; else if (!d.name) e.acct = 'We are still checking the name.'; if (!mine) e.mine = 'We can only pay your own account.'; }
    return e;
  };
  const send = () => { const c = cur.name; go('/track/' + api.submit({ ...d, card: c })); };
  const next = () => { const e = check(step); setErr(e); if (!Object.keys(e).length) { if (step === 6) send(); else setStep(step + 1); } };
  const all = () => { const e = { ...check(3), ...check(4), ...check(5) }; setErr(e); const k = Object.keys(e)[0]; if (!k) return send(); requestAnimationFrame(() => document.querySelector('.err')?.closest('section, .field')?.scrollIntoView({ behavior: 'smooth', block: 'center' })); };
  const text = () => { if (!/^0[789]\d{9}$/.test(d.phone)) return setErr({ phone: 'Enter an 11-digit Nigerian number, like 0803 000 0000.' }); setErr({}); setSent(true); setWait(30); };
  const photo = (f?: File) => { if (f && f.type.startsWith('image/')) { if (d.photo) URL.revokeObjectURL(d.photo); put({ photo: URL.createObjectURL(f) }); setTyping(false); } };

  const seg = <T extends string | number>(label: string, list: T[], on: T, pick: (v: T) => void, show: (v: T) => string = String) => (
    <div className="seg" role="group" aria-label={label}><strong>{label}</strong><div>{list.map((o) => <button key={o} type="button" aria-pressed={o === on} onClick={() => pick(o)}>{show(o)}</button>)}</div></div>
  );
  const picker = (list = cards) => <div className="picker">{list.map((c) => <button key={c.name} type="button" aria-pressed={c.name === cur.name} onClick={() => put({ card: c.name })}><CardFace name={c.name} size={phone ? 17 : 20} /><span className="tag"><span>{c.name}</span><strong>{naira(c.pay)}</strong></span></button>)}</div>;
  const input = <input ref={file} id="up" className="sr" type="file" accept="image/*" aria-label="Photo of your card" onChange={(e) => { photo(e.target.files?.[0]); e.target.value = ''; }} />;
  const codeBox = <Field id="code" label="Card code" error={err.code} hint={PREVIEW ? 'Preview only. Please don’t type a real code.' : 'Scratch the panel gently and type every character.'}><input id="code" autoComplete="off" value={d.code} onChange={(e) => put({ code: e.target.value.toUpperCase() })} placeholder="XXXX XXXX XXXX" /></Field>;
  const phoneField = <Field id="ph" label="Phone number" hint={phone ? 'We send your tracking link here.' : undefined} error={err.phone}><div className="join"><input id="ph" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={11} placeholder="08030000000" value={d.phone} onChange={(e) => { put({ phone: e.target.value.replace(/\D/g, '') }); setSent(false); setOtp(''); setWait(0); }} />{!sent && <button type="button" onClick={text}>Get code</button>}</div></Field>;
  const otpField = sent && <Otp value={otp} set={(v) => { setOtp(v); setErr({}); }} error={err.otp} wait={wait} again={() => setWait(30)} />;
  const bankFields = <>
    <Field id="bk" label="Bank" error={err.bank}><select id="bk" value={d.bank} onChange={(e) => put({ bank: e.target.value })}><option value="">Choose your bank</option>{BANKS.map((b) => <option key={b}>{b}</option>)}</select></Field>
    <Field id="ac" label="Account number" error={err.acct} hint={PREVIEW ? 'Preview only. Any 10 digits will do.' : undefined}><input id="ac" inputMode="numeric" autoComplete="off" maxLength={10} placeholder="0000000000" value={d.acct} onChange={(e) => put({ acct: e.target.value.replace(/\D/g, '') })} /></Field>
  </>;
  const found = d.name && <div className="found" role="status"><svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="19" fill="#04331c" /><path d="m11 20 6 6 11-13" fill="none" stroke="#c9f73a" strokeWidth="4" /></svg><div><div>Account name found{PREVIEW && ' (sample)'}</div><strong>{d.name.toUpperCase()}</strong></div></div>;
  const own = <div><label className="own"><input id="mine" type="checkbox" checked={mine} onChange={(e) => { setMine(e.target.checked); setErr({}); }} />This is my own account</label>{err.mine && <span className="err" role="alert">{err.mine}</span>}</div>;
  const pay = <div className="pay"><span>You receive</span><strong><Roll text={total} /></strong></div>;
  const camera = (
    <div className="camera">{d.photo ? <img src={d.photo} alt="Your card photo" /> : <div className="back"><strong>Gift card, back</strong><i /><span>XXXX XXXX XXXX</span></div>}
      <svg viewBox="0 0 350 270" preserveAspectRatio="none" aria-hidden="true"><path d="M24 62V26h36M290 26h36v36M326 208v36h-36M60 244H24v-36" fill="none" stroke="#c9f73a" strokeWidth="5" /></svg><b /></div>
  );

  if (phone) {
    const T = ['', 'Which card do you have?', 'Tell us about it', 'Show us the card', 'Where should we reach you?', 'Where should we pay you?', 'Check it, then send'];
    const shown = cards.filter((c) => c.name.toLowerCase().includes(find.trim().toLowerCase()));
    const cta = ['', 'Continue with ' + cur.name, 'Continue', d.photo || typing ? 'Continue' : 'Add a photo', 'Confirm number', 'Review trade', 'Send card'][step];
    const act = step === 3 && !d.photo && !typing ? () => file.current?.click() : step === 4 && !sent ? text : next;
    return (
      <main className="ph">
        <PhoneTop back={step === 1 ? undefined : () => { setErr({}); setStep(step - 1); }} />
        <div className="prog" role="img" aria-label={`Step ${Math.min(step, 5)} of 5`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= step ? 'on' : ''} />)}</div>
        <div className="screen" key={step}>
          <h1 ref={head} tabIndex={-1}>{T[step]}</h1>
          {step === 1 && <><input id="find" className="find" type="search" aria-label="Search cards" placeholder="Search cards, sample rates per $1" value={find} onChange={(e) => setFind(e.target.value)} />{picker(shown)}{!shown.length && <p>We don’t buy that card yet.</p>}</>}
          {step === 2 && <><div className="tilt"><CardFace name={cur.name} size={20} /></div>{seg('Country', COUNTRIES, d.country, (country) => put({ country }))}{seg('Type', KINDS, d.kind, (kind) => put({ kind }), (k) => (k === 'Physical' ? 'Physical card' : k))}{seg('Value', values, d.value, (v) => put({ value: v }), (v) => '$' + v)}{pay}</>}
          {step === 3 && <>{typing ? codeBox : camera}{input}<div className="two"><button type="button" className="btn line" onClick={() => file.current?.click()}>{d.photo ? 'Take again' : 'Take photo'}</button><button type="button" className="btn line" onClick={() => { setTyping(!typing); setErr({}); }}>{typing ? 'Use a photo' : 'Type the code'}</button></div>{!typing && err.code && <span className="err" role="alert">{err.code}</span>}<div className="note"><strong>Check before you go on</strong><p>All of the code is showing. The photo is sharp. You have not used the card.</p></div><p className="small">{PREVIEW ? 'Preview only: photos stay on your phone and are not sent.' : 'Your code is encrypted. Only the person checking it can open it, and each view is logged.'}</p></>}
          {step === 4 && <>{phoneField}{otpField}{seg('Send updates by', ['SMS', 'WhatsApp'], via, setVia)}<div className="note sage"><strong>No account made</strong><p>We only use this number to update you and keep your trade safe.</p></div></>}
          {step === 5 && <>{bankFields}{found}{own}{pay}</>}
          {step === 6 && <><div className="sum"><div><CardFace name={cur.name} /></div><Rows rows={[['Card', `${cur.name} $${d.value}, ${d.country}`], ['Type', d.kind], ['Rate', naira(cur.pay) + ' per $1'], ['Fee', '₦0'], ['Paid to', `${d.bank}, ending ${d.acct.slice(-4)}`], ['Name', d.name]]} /></div>{pay}<p className="small">If the card is not what you described, we will show you a new amount before anything is paid.</p></>}
        </div>
        <div className="foot"><button type="button" className="btn lime" onClick={act}>{step === 4 && !sent ? 'Text me a code' : cta}</button></div>
      </main>
    );
  }
  const Panel = (t: string, c: ReactNode) => <section className="panel"><h2>{t}</h2>{c}</section>;
  return (
    <div className="desk">
      <WebTop to="/track">Track a trade</WebTop>
      <main className="wrap">
        <h1>Sell your card</h1>
        <div className="split">
          <div className="left">
            {Panel('Your card', picker())}
            {Panel('Details', <><div className="pair">{seg('Country', COUNTRIES, d.country, (country) => put({ country }))}{seg('Type', KINDS, d.kind, (kind) => put({ kind }))}</div>{seg('Value', values, d.value, (v) => put({ value: v }), (v) => '$' + v)}</>)}
            {Panel('Photo or code', <>{typing ? codeBox : <div className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); photo(e.dataTransfer.files[0]); }}>{d.photo ? <img src={d.photo} alt="Your card photo" /> : <svg width="96" height="72" viewBox="0 0 96 72" aria-hidden="true"><rect x="8" y="10" width="80" height="52" rx="8" fill="#04331c" /><path d="M48 50V24M36 35l12-12 12 12" fill="none" stroke="#c9f73a" strokeWidth="6" /></svg>}<div><strong>{d.photo ? 'Looks good' : 'Drop a clear photo here'}</strong><br /><button type="button" onClick={() => file.current?.click()}>{d.photo ? 'Choose another' : 'Choose a photo'}</button> or <button type="button" onClick={() => setTyping(true)}>type the code</button></div></div>}{input}{typing && <button type="button" className="txt" onClick={() => setTyping(false)}>Use a photo instead</button>}{!typing && err.code && <span className="err" role="alert">{err.code}</span>}<span className="small">{PREVIEW ? 'Preview only: photos stay on your device and are not sent.' : 'Your code is encrypted. Every staff view is logged.'}</span></>)}
            {Panel('Where to pay you', <><div className="trio">{phoneField}{bankFields}</div>{!sent && err.otp && <span className="err" role="alert">{err.otp}</span>}{otpField}{found}{own}</>)}
          </div>
          <div className="right">
            <aside className="bill"><div className="plate"><Mascot say={total} label="The AZIZA character eating a gift card and handing out naira" style={{ width: 230 }} /></div>
              <div><div>You receive for your {cur.name} ${d.value}</div><div className="huge"><Roll text={total} /></div></div>
              <Rows rows={[['Card', d.country + ', ' + d.kind.toLowerCase()], ['Rate', naira(cur.pay) + ' per $1'], ['Fee', '₦0']]} />
              <button type="button" className="btn lime" onClick={all}>Send card</button>
              <span className="small">Sample rates. If the card turns out different, you see a new amount before anything is paid.</span></aside>
            <section className="warn"><h2>Did someone tell you to pay with this card?</h2>Stop, it is almost always a scam. <Link to="/help">Talk to us first</Link></section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Otp({ value, set, error, wait, again }: { value: string; set: (v: string) => void; error?: string; wait: number; again: () => void }) {
  return <div className="field"><label htmlFor="otp">Code from your SMS</label>
    <div className="otp"><input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={value} onChange={(e) => set(e.target.value.replace(/\D/g, ''))} aria-describedby="otp-h" />{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} aria-hidden="true" className={(value[i] ? 'on' : '') + (i === value.length ? ' now' : '')}>{value[i]}</span>)}</div>
    {error && <span className="err" role="alert">{error}</span>}
    <span id="otp-h" className="hint">{PREVIEW ? 'Preview only: no SMS is sent, type any 6 digits. ' : ''}{wait ? `Send again in 0:${String(wait).padStart(2, '0')}` : <button type="button" className="txt" onClick={again}>Send again</button>}</span></div>;
}

export const PhoneTop = ({ back }: { back?: () => void }) => (
  <header className="pt">{back ? <button type="button" aria-label="Back" onClick={back}><Back /></button> : <Link to="/" aria-label="Back to home"><Back /></Link>}<Link to="/" aria-label="AZIZA home"><Logo w={92} /></Link><Link to="/help" className="help">Help</Link></header>
);
const Back = () => <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M22 13H5M12 5l-8 8 8 8" /></svg>;
export const WebTop = ({ to, children }: { to: string; children: ReactNode }) => <header className="wt"><div className="wrap"><Link to="/" aria-label="AZIZA home" className="brand"><Logo w={122} /></Link><Link to={to}>{children}</Link></div></header>;
