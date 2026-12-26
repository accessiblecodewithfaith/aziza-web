'use client';
import { useState, type ReactNode } from 'react';
import { Link, PREVIEW, useGo } from '@/lib/nav';
import { ago, api, clock, GUEST_LIMIT, LOW_CASH, naira, payout, SECOND_LIMIT, secrets, useStore, type Card, type Status } from '@/lib/store';
import { useNow } from '@/lib/hooks';
import { Chip, Logo, Rows, Tick } from './ui';

export type Page = 'overview' | 'trades' | 'trade' | 'rates' | 'payouts' | 'support' | 'team';
const NAV: [string, Page, string][] = [['Overview', 'overview', '/admin'], ['Trades', 'trades', '/admin/trades'], ['Rates', 'rates', '/admin/rates'], ['Payouts', 'payouts', '/admin/payouts'], ['Support', 'support', '/admin/support'], ['Team and log', 'team', '/admin/team']];

const Shell = ({ on, title, act, children }: { on: Page; title: ReactNode; act?: ReactNode; children: ReactNode }) => (
  <div className="adm"><aside><Link to="/admin" aria-label="AZIZA admin" className="brand"><Logo w={112} /></Link><nav aria-label="Admin">{NAV.map(([n, p, to]) => <Link key={p} to={to} aria-current={p === on || (on === 'trade' && p === 'trades') ? 'page' : undefined}>{n}</Link>)}</nav><div className="me">Signed in as Ada, manager<br />Sample data{PREVIEW && <><br /><Link to="/">Back to the website</Link></>}</div></aside>
    <main><div className="bar"><h1>{title}</h1>{act}</div>{children}</main></div>
);
const Table = ({ cols, children, min = 820 }: { cols: [string, number, ('r' | 'l')?][]; children: ReactNode; min?: number }) => (
  <div className="tbl"><table style={{ minWidth: min }}><thead><tr>{cols.map(([c, w, a]) => <th key={c} scope="col" className={a} style={{ width: w + '%' }}>{c}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
);
const DONE: Status[] = ['Paid', 'Rejected', 'Failed'];

export default function Admin({ page, id }: { page: Page; id?: string }) {
  const s = useStore();
  if (!s.cards.length) return <div className="adm" />;
  return { overview: <Overview />, trades: <Trades />, trade: <TradeView key={id} id={id ?? ''} />, rates: <Rates />, payouts: <Payouts />, support: <Support />, team: <Team /> }[page];
}

function Overview() {
  const s = useStore(), now = useNow(), go = useGo();
  const owed = s.trades.filter((t) => t.status === 'Approved' || t.status === 'Failed');
  const paidNow = s.trades.filter((t) => t.status === 'Paid').reduce((a, t) => a + payout(t), 0);
  const rank: Record<string, number> = { 'On hold': 0, Failed: 1, Approved: 2, Checking: 3, 'New offer': 4 };
  const todo = s.trades.filter((t) => t.status in rank).sort((a, b) => rank[a.status] - rank[b.status] || a.at - b.at).slice(0, 5);
  const why = (st: Status) => ({ 'On hold': 'waiting for ID', Failed: 'bank returned it', Approved: 'ready to pay', Checking: 'waiting ', 'New offer': 'offer sent, no reply yet' } as Record<string, string>)[st];
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], hist = [410, 520, 385, 610, 740];
  const days = [...hist.map((v, i) => [names[(new Date(now).getDay() - 5 + i + 7) % 7], v] as [string, number]), ['Today', Math.round((196500 + paidNow) / 1000)] as [string, number]];
  const top = Math.max(...days.map((d) => d[1])), next = [...s.trades].reverse().find((t) => t.status === 'Checking');
  return (
    <Shell on="overview" title="Overview" act={<button className="btn sm" disabled={!next} onClick={() => next && go('/admin/trade/' + next.id)}>{next ? 'Open next trade' : 'Nothing waiting'}</button>}>
      <div className="nums"><section className="box forest"><span>Cash ready to pay out</span><strong>{naira(s.cash)}</strong><small>Enough for about {Math.floor(s.cash / 740000)} busy days</small></section>
        <section className="box lime"><span>Owed to sellers now</span><strong>{naira(owed.reduce((a, t) => a + payout(t), 0))}</strong><small>{owed.length} {owed.length === 1 ? 'trade' : 'trades'} to pay</small></section>
        <section className="box"><span>Resale buyer owes us</span><strong>₦615,000</strong><small>Oldest is 2 days</small></section></div>
      <div className="cols"><section className="box grow"><h2>Do these first</h2><div className="todo">{todo.length ? todo.map((t) => <Link key={t.id} to={t.status === 'Failed' || t.status === 'Approved' ? '/admin/payouts' : '/admin/trade/' + t.id}><span><strong>{t.card} ${t.value}, {t.seller}</strong><br />{t.id}, {why(t.status)}{t.status === 'Checking' ? ago(t.at, now).toLowerCase() : ''}</span><Chip s={t.status} /></Link>) : <p>All clear. Nothing needs you right now.</p>}</div></section>
        <section className="box grow"><h2>Paid to sellers, in naira</h2><div className="bars" role="img" aria-label={'Paid per day: ' + days.map(([d, v]) => `${d} ${v} thousand`).join(', ')}>{days.map(([d, v], i) => <div key={d}><strong>{v}k</strong><i className={i === 5 ? 'on' : ''} style={{ height: (v / top) * 76 + '%' }} /><span>{d}</span></div>)}</div></section></div>
    </Shell>
  );
}

function Trades() {
  const s = useStore(), now = useNow(), [f, setF] = useState('All'), [q, setQ] = useState('');
  const groups: [string, (st: Status) => boolean][] = [['All', () => true], ['Checking', (x) => x === 'Checking'], ['On hold', (x) => x === 'On hold'], ['New offer', (x) => x === 'New offer'], ['Approved', (x) => x === 'Approved'], ['Done', (x) => DONE.includes(x)]];
  const test = groups.find((g) => g[0] === f)![1], k = q.trim().toLowerCase();
  const list = s.trades.filter((t) => test(t.status) && (!k || [t.id, t.seller, t.phone, t.card].some((x) => x.toLowerCase().includes(k))));
  return (
    <Shell on="trades" title="Trades" act={<input id="q" type="search" aria-label="Search trades" placeholder="Search trade, phone or name" value={q} onChange={(e) => setQ(e.target.value)} />}>
      <div className="tabs">{groups.map(([n, g]) => <button key={n} type="button" aria-pressed={f === n} onClick={() => setF(n)}>{n} {s.trades.filter((t) => g(t.status)).length}</button>)}</div>
      <Table min={940} cols={[['Trade', 11], ['Card', 18], ['Value', 9, 'r'], ['Payout', 13, 'r'], ['Seller', 15], ['Trust', 12], ['Waiting', 10], ['Status', 12]]}>
        {list.map((t) => <tr key={t.id}><th scope="row"><Link to={'/admin/trade/' + t.id}>{t.id}</Link></th><td>{t.card}, {t.country}</td><td className="r">${t.value}</td><td className="r">{naira(payout(t))}</td><td>{t.seller}</td><td>{t.trust}</td><td>{DONE.includes(t.status) ? 'Done' : ago(t.at, now)}</td><td><Chip s={t.status} /></td></tr>)}
        {!list.length && <tr><td colSpan={8}>No trades match that.</td></tr>}
      </Table>
    </Shell>
  );
}

const REASONS = ['Already used', 'Wrong code', 'Photo not clear', 'Looks like a scam victim’s card'];
function TradeView({ id }: { id: string }) {
  const s = useStore(), t = s.trades.find((x) => x.id === id), [show, setShow] = useState(false), [why, setWhy] = useState(''), [offer, setOffer] = useState<string | null>(null), [e, setE] = useState('');
  if (!t) return <Shell on="trade" title="Trade not found"><p><Link to="/admin/trades">Back to trades</Link></p></Shell>;
  const amt = payout(t), sec = secrets[t.id], open = !DONE.includes(t.status) && t.status !== 'Approved', limit = t.trust === 'ID checked' || amt <= GUEST_LIMIT;
  const Check = (ok: boolean, a: string, b: string) => <li key={a} className={ok ? '' : 'no'}><i>{ok ? <Tick /> : '!'}</i><span><strong>{a}</strong><br />{b}</span></li>;
  return (
    <Shell on="trade" title={`${t.card} $${t.value}, ${t.id}`} act={<Chip s={t.status} />}>
      <div className="cols top-align">
        <div className="stack grow big">
          <section className="box"><div className="dark">{sec?.photo ? <img src={sec.photo} alt="Card photo from the seller" /> : <div className="back"><strong>Gift card, back</strong><i /><span>{show ? sec?.code || 'SAMPLE CODE' : '•••• •••• ••••'}</span></div>}</div>
            <div className="line-up"><button type="button" className="btn line sm" onClick={() => { if (!show) api.opened(t.id); setShow(!show); }}>{show ? 'Hide code' : 'Show code'}</button><span>{show && sec?.photo && sec.code ? sec.code : 'Opening the code is saved to the log with your name.'}</span></div></section>
          <section className="box"><h2>Seller</h2><Rows rows={[['Name on bank account', t.seller], ['Phone', 'Confirmed, ending ' + t.phone], ['Bank', `${t.bank}, ending ${t.acct}`], ['Trades before this', t.before ? `${t.before}, all paid` : 'None yet']]} /></section>
        </div>
        <div className="stack grow">
          <section className="box"><h2>Checks</h2><ul className="checks">{Check(true, 'Code is new to us', 'Not used in any other trade')}{Check(true, 'Bank name confirmed', t.before ? 'Same account as last time' : 'First time we see this account')}{Check(limit, limit ? (t.trust === 'ID checked' ? 'ID confirmed' : 'Within guest limit') : 'Over the guest limit', t.trust === 'ID checked' ? 'Name matches the bank account' : `${naira(amt)} of ${naira(GUEST_LIMIT)} today`)}{Check(t.status !== 'New offer', t.status === 'New offer' ? `Balance is $${t.offer}` : `Balance is $${t.value}`, 'Sample result')}</ul></section>
          <section className="box forest sums"><div><span>We pay the seller</span><strong>{naira(amt)}</strong></div><div><span>Buyer pays us</span><strong>{naira(t.buyer * t.value)}</strong></div><div className="keep"><span>We keep, before costs</span><strong>{naira((t.buyer - t.rate) * t.value)}</strong></div></section>
          <section className="box acts">
            {open ? <>
              {t.status === 'New offer' ? <p>Waiting for the seller to answer your ${t.offer} offer.</p> : <button type="button" className="btn lime sm" disabled={!limit} onClick={() => api.approve(t.id)}>{!limit ? 'Needs ID before you can pay' : amt > SECOND_LIMIT ? 'Approve, then second manager' : 'Approve and pay ' + naira(amt)}</button>}
              <div className="two"><button type="button" className="btn line sm" aria-expanded={offer !== null} onClick={() => setOffer(offer === null ? String(t.value / 2) : null)}>New offer</button><button type="button" className="btn line sm" disabled={t.status === 'On hold' || t.trust === 'ID checked'} onClick={() => api.hold(t.id)}>Hold for ID</button></div>
              {offer !== null && <div className="field"><label htmlFor="of">Real balance, in dollars</label><div className="join"><input id="of" inputMode="numeric" value={offer} onChange={(x) => { setOffer(x.target.value.replace(/\D/g, '')); setE(''); }} /><button type="button" onClick={() => { const n = +offer; if (n < 1 || n >= t.value) return setE(`Enter less than $${t.value}.`); api.offer(t.id, n); setOffer(null); }}>Offer {naira(t.rate * +offer)}</button></div>{e && <span className="err" role="alert">{e}</span>}</div>}
              <div className="field"><label htmlFor="why">Reject with a reason</label><select id="why" value={why} onChange={(x) => setWhy(x.target.value)}><option value="">Choose a reason</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></div>
              <button type="button" className="btn bad sm" disabled={!why} onClick={() => api.reject(t.id, why)}>Reject trade</button></>
              : <><p>{t.status === 'Paid' ? `Paid ${naira(amt)}${t.paidAt ? ' at ' + clock(t.paidAt) : ''}.` : t.status === 'Rejected' ? `Rejected. Reason: ${t.reason?.toLowerCase()}.` : t.status === 'Failed' ? 'The bank returned this payout.' : amt > SECOND_LIMIT ? 'Approved. A second manager has to release the money.' : 'Approved. Sending the money.'}</p>
                {t.status === 'Rejected' ? <button type="button" className="btn lime sm" onClick={() => api.recheck(t.id)}>Check again</button> : <Link to="/admin/payouts" className="btn line sm">Go to payouts</Link>}</>}
            {PREVIEW && <Link to={'/track/' + t.id}>Preview: see what the seller sees</Link>}
          </section>
        </div>
      </div>
    </Shell>
  );
}

function Rates() {
  const s = useStore(), [d, setD] = useState<Card[]>(s.cards), [msg, setMsg] = useState('');
  const edit = (i: number, p: Partial<Card>) => { setD(d.map((c, k) => (k === i ? { ...c, ...p } : c))); setMsg(''); };
  const changed = JSON.stringify(d) !== JSON.stringify(s.cards), thin = d.filter((c) => c.active && c.buyer - c.pay < 30);
  const publish = () => { if (d.some((c) => !c.pay)) return setMsg('Every card needs a rate.'); if (thin.some((c) => c.buyer <= c.pay)) return setMsg('You would lose money on ' + thin.filter((c) => c.buyer <= c.pay).map((c) => c.name).join(', ') + '.'); api.rates(d); setMsg('Published. The website shows the new rates now.'); };
  return (
    <Shell on="rates" title="Rates" act={<button type="button" className="btn lime sm" disabled={!changed} onClick={publish}>Publish rates</button>}>
      <p className="lead" role="status">{msg || 'Naira for every $1. Changes go live on the website when you publish. Trades already sent keep their old rate.'}</p>
      <Table min={920} cols={[['Card', 16], ['Country', 10], ['Type', 11], ['Buyer pays us', 14, 'r'], ['We pay seller', 16, 'r'], ['We keep', 18], ['Status', 15]]}>
        {d.map((c, i) => { const k = c.buyer - c.pay; return <tr key={c.name}><th scope="row">{c.name}</th><td>All</td><td>All</td><td className="r">{naira(c.buyer)}</td><td className="r"><input id={'r' + i} className="rate" aria-label={c.name + ' payout per $1'} inputMode="numeric" value={c.pay || ''} onChange={(e) => edit(i, { pay: +e.target.value.replace(/\D/g, '').slice(0, 5) })} /></td><td><div className={'keepbar' + (k < 30 ? ' low' : '')}><i style={{ width: Math.max(4, Math.min(k, 110)) }} /><strong>{k < 0 ? '−' : ''}{naira(Math.abs(k))}</strong></div></td><td><label className="tog"><input id={'s' + i} type="checkbox" checked={c.active} onChange={(e) => edit(i, { active: e.target.checked })} />{c.active ? 'Buying' : 'Paused'}</label></td></tr>; })}
      </Table>
      <div className="cols"><section className="box amber grow"><h2>{thin.length ? 'Check these before you publish' : 'Safety stop'}</h2><p>{thin.length ? `${thin.map((c) => c.name).join(', ')} would leave you less than ₦30 for every $1.` : 'If a change leaves us keeping less than ₦30 for every $1, we warn you here.'}</p></section><section className="box grow"><h2>Guest limit</h2><strong className="mid">{naira(GUEST_LIMIT)} a day</strong><br />Above this, we ask for ID.</section></div>
    </Shell>
  );
}

function Payouts() {
  const s = useStore(), [add, setAdd] = useState<string | null>(null);
  const list = s.trades.filter((t) => ['Approved', 'Failed', 'Paid'].includes(t.status)).sort((a, b) => ['Approved', 'Failed', 'Paid'].indexOf(a.status) - ['Approved', 'Failed', 'Paid'].indexOf(b.status));
  const max = Math.max(3000000, s.cash);
  return (
    <Shell on="payouts" title="Payouts" act={<button type="button" className="btn line sm" aria-expanded={add !== null} onClick={() => setAdd(add === null ? '' : null)}>Add cash</button>}>
      {add !== null && <section className="box"><div className="field"><label htmlFor="cash">Amount added, in naira</label><div className="join"><input id="cash" inputMode="numeric" placeholder="500000" value={add} onChange={(e) => setAdd(e.target.value.replace(/\D/g, '').slice(0, 9))} /><button type="button" disabled={!+add} onClick={() => { api.addCash(+add); setAdd(null); }}>Add {naira(+add)}</button></div></div></section>}
      <section className="box forest cash"><div><div>Cash ready to pay out<strong>{naira(s.cash)}</strong></div><span>{s.cash < LOW_CASH ? 'Running low, add cash' : 'Warn us below ' + naira(LOW_CASH)}</span></div><div className="meter"><i style={{ width: (s.cash / max) * 100 + '%' }} /><b style={{ left: (LOW_CASH / max) * 100 + '%' }} /></div><div><span>₦0</span><span>{naira(max)}</span></div></section>
      <Table min={900} cols={[['Trade', 12], ['Seller', 16], ['Bank', 20], ['Amount', 14, 'r'], ['Sent', 11], ['Status', 12], ['Action', 15]]}>
        {list.map((t) => { const a = payout(t); return <tr key={t.id}><th scope="row"><Link to={'/admin/trade/' + t.id}>{t.id}</Link></th><td>{t.seller}</td><td>{t.bank}, {t.acct}</td><td className="r">{naira(a)}</td><td>{t.status === 'Approved' || !t.paidAt ? 'Not sent' : clock(t.paidAt)}</td><td><Chip s={t.status === 'Approved' ? 'Ready' : t.status === 'Paid' ? 'Sent' : 'Failed'} /></td><td>{t.status === 'Approved' ? <button type="button" className="btn sm" disabled={a > s.cash} onClick={() => api.pay(t.id)}>{a > s.cash ? 'Not enough cash' : a > SECOND_LIMIT ? 'Second approval' : 'Pay now'}</button> : t.status === 'Failed' ? <button type="button" className="btn line sm" onClick={() => api.fixBank(t.id)}>Fix bank</button> : 'Done'}</td></tr>; })}
      </Table>
      <section className="box sage"><strong>Two people for big payouts.</strong> Anything above {naira(SECOND_LIMIT)} needs a second manager to approve it.</section>
    </Shell>
  );
}

function Support() {
  const s = useStore(), live = s.threads.filter((t) => !t.closed), [on, setOn] = useState(''), [v, setV] = useState('');
  const c = live.find((t) => t.id === on) ?? live[0], t = c?.trade ? s.trades.find((x) => x.id === c.trade) : undefined;
  return (
    <Shell on="support" title="Support">
      {!c ? <section className="box"><p>No open messages.</p></section> : <div className="cols stretch">
        <section className="box inbox">{live.map((x) => <button key={x.id} type="button" aria-pressed={x.id === c.id} onClick={() => { setOn(x.id); setV(''); }}><strong>{x.from}</strong><br />{x.preview}</button>)}</section>
        <section className="box chat"><h2>{c.title}</h2><div className="msgs">{c.msgs.map((m, i) => <div key={i} className={m.staff ? 'me' : ''}><strong>{m.who}</strong><br />{m.text}</div>)}</div><form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { api.reply(c.id, v.trim()); setV(''); } }}><input id="rep" aria-label="Reply" placeholder="Write a reply" value={v} onChange={(e) => setV(e.target.value)} /><button className="btn sm">Send</button></form></section>
        <section className="box side"><h2>{t ? 'Trade ' + t.id : 'Not a trade'}</h2>{t ? <><Rows rows={[['Card', `${t.card} $${t.value}`], ['Payout', naira(payout(t))], ['Result', t.status], ...(t.reason ? [['Reason', t.reason] as [string, string]] : [])]} /><Link to={'/admin/trade/' + t.id} className="btn lime sm">Open the trade</Link></> : <p>Tell them not to share the code, and who to report it to.</p>}<button type="button" className="btn line sm" onClick={() => api.close(c.id)}>Close this chat</button></section>
      </div>}
    </Shell>
  );
}

function Team() {
  const s = useStore(), [inv, setInv] = useState(false), [name, setName] = useState(''), [team, setTeam] = useState<[string, string][]>([['Ada, manager', 'Everything, including rates and big payouts'], ['Sam, card checker', 'Opens codes and decides on trades'], ['Joy, support', 'Talks to sellers, cannot see codes']]);
  const [role, setRole] = useState('card checker'), can: Record<string, string> = { manager: team[0][1], 'card checker': 'Opens codes and decides on trades', support: 'Talks to sellers, cannot see codes' };
  return (
    <Shell on="team" title="Team and log" act={<button type="button" className="btn sm" aria-expanded={inv} onClick={() => setInv(!inv)}>Invite someone</button>}>
      {inv && <form className="box invite" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { setTeam([...team, [`${name.trim()}, ${role}`, can[role]]]); setName(''); setInv(false); } }}><div className="field"><label htmlFor="nm">Name</label><input id="nm" value={name} onChange={(e) => setName(e.target.value)} /></div><div className="field"><label htmlFor="rl">Role</label><select id="rl" value={role} onChange={(e) => setRole(e.target.value)}>{Object.keys(can).map((r) => <option key={r}>{r}</option>)}</select></div><button className="btn lime sm">Add to sample team</button></form>}
      <div className="nums">{team.map(([n, r]) => <section key={n} className="box"><b>{n}</b><small>{r}</small></section>)}</div>
      <Table min={720} cols={[['Time', 15], ['Who', 15], ['What they did', 52], ['Trade', 18]]}>{s.log.slice(0, 40).map((l, i) => <tr key={i}><th scope="row">{clock(l.at)}</th><td>{l.who}</td><td>{l.what}</td><td>{l.trade}</td></tr>)}</Table>
      <section className="box sage"><strong>Nobody should be able to edit or delete this log,</strong> including managers.</section>
    </Shell>
  );
}
