'use client';
// SAMPLE DATA ONLY. This keeps trades in the visitor's own browser so every screen can be used.
// Replace the functions at the bottom with calls to your server. Card codes and photos are never saved.
import { useSyncExternalStore } from 'react';

export type Status = 'Checking' | 'On hold' | 'New offer' | 'Approved' | 'Paid' | 'Rejected' | 'Failed';
export type Card = { name: string; pay: number; buyer: number; active: boolean };
export type Trade = {
  id: string; card: string; country: string; kind: string; value: number; rate: number; buyer: number;
  seller: string; phone: string; bank: string; acct: string; trust: 'Guest' | 'ID checked';
  status: Status; at: number; paidAt?: number; reason?: string; offer?: number; idSent?: boolean; before: number; firstValue?: number;
};
export type LogRow = { at: number; who: string; what: string; trade: string };
export type Msg = { who: string; text: string; staff?: boolean };
export type Thread = { id: string; from: string; trade?: string; title: string; preview: string; msgs: Msg[]; closed?: boolean };
type State = { v: 2; cards: Card[]; trades: Trade[]; log: LogRow[]; threads: Thread[]; cash: number; next: number };

export const GUEST_LIMIT = 150000;
export const SECOND_LIMIT = 300000;
export const LOW_CASH = 500000;
export const COUNTRIES = ['USA', 'UK', 'Canada'];
export const KINDS = ['Physical', 'E-code'];
export const VALUES = [25, 50, 100, 200, 500];
export const BANKS = ['Access Bank', 'Ecobank', 'FCMB', 'Fidelity Bank', 'First Bank', 'GTBank', 'Kuda', 'Moniepoint', 'OPay', 'PalmPay', 'Polaris Bank', 'Stanbic IBTC', 'Sterling Bank', 'UBA', 'Union Bank', 'Wema Bank', 'Zenith Bank'];

const MIN = 60000;
export const naira = (n: number) => '₦' + Math.round(n).toLocaleString('en-US');
export const clock = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
export const payout = (t: Trade) => t.rate * t.value;
export const ago = (t: number, now: number) => { const m = Math.max(0, Math.round((now - t) / MIN)); return m < 1 ? 'Just now' : m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' hr' : Math.floor(m / 1440) + ' days'; };

function seed(): State {
  const n = Date.now();
  const cards: Card[] = ([['Apple', 1000, 1060], ['Steam', 1050, 1120], ['Amazon', 900, 965], ['Google Play', 980, 1030], ['Razer Gold', 1020, 1085], ['Xbox', 880, 930], ['Visa gift card', 860, 920], ['Sephora', 940, 1000]] as [string, number, number][]).map(([name, pay, buyer]) => ({ name, pay, buyer, active: true }));
  const T = (id: string, card: string, value: number, seller: string, trust: Trade['trust'], status: Status, m: number, x: Partial<Trade> = {}): Trade => {
    const c = cards.find((k) => k.name === card)!;
    return { id, card, value, seller, trust, status, country: 'USA', kind: 'Physical', rate: c.pay, buyer: c.buyer, phone: '0000', bank: 'Sample Bank', acct: '0000', at: n - m * MIN, before: 0, ...x };
  };
  return {
    v: 2, cards, cash: 2400000, next: 2042,
    trades: [
      T('AZ-2041', 'Apple', 100, 'Tunde A.', 'Guest', 'Checking', 3, { before: 2 }),
      T('AZ-2040', 'Steam', 50, 'Ify O.', 'Guest', 'Checking', 5),
      T('AZ-2039', 'Amazon', 200, 'Kemi B.', 'ID checked', 'Approved', 9, { before: 4 }),
      T('AZ-2037', 'Razer Gold', 100, 'Musa I.', 'Guest', 'New offer', 18, { offer: 50 }),
      T('AZ-2036', 'Apple', 500, 'Femi S.', 'Guest', 'On hold', 42),
      T('AZ-2038', 'Google Play', 25, 'Zainab L.', 'Guest', 'Paid', 25, { paidAt: n - 14 * MIN }),
      T('AZ-2035', 'Xbox', 50, 'Chidi N.', 'ID checked', 'Paid', 60, { country: 'UK', paidAt: n - 50 * MIN, before: 1 }),
      T('AZ-2033', 'Google Play', 100, 'Bola K.', 'Guest', 'Failed', 70, { paidAt: n - 41 * MIN }),
      T('AZ-2034', 'Steam', 100, 'Unknown name', 'Guest', 'Rejected', 66, { reason: 'Already used' }),
    ],
    log: [
      { at: n - 4 * MIN, who: 'Sam', what: 'Opened a card code', trade: 'AZ-2040' },
      { at: n - 10 * MIN, who: 'Ada', what: 'Put trade on hold for ID', trade: 'AZ-2036' },
      { at: n - 14 * MIN, who: 'Sam', what: 'Approved and paid ₦24,500', trade: 'AZ-2038' },
      { at: n - 32 * MIN, who: 'Ada', what: 'Changed Steam rate from ₦1,040 to ₦1,050', trade: 'None' },
      { at: n - 51 * MIN, who: 'Sam', what: 'Rejected, reason: already used', trade: 'AZ-2034' },
    ],
    threads: [
      { id: 't1', from: 'Unknown seller, AZ-2034', trade: 'AZ-2034', title: 'Card marked as used', preview: 'Says the card was not used', msgs: [{ who: 'Seller', text: 'I have not used this card. Please check it again.' }, { who: 'Ada', staff: true, text: 'I am looking now. Do you have the receipt from the shop?' }, { who: 'Seller', text: 'Yes, sending it.' }] },
      { id: 't2', from: 'Bola K., AZ-2033', trade: 'AZ-2033', title: 'Payout has not arrived', preview: 'Payout has not arrived', msgs: [{ who: 'Bola K.', text: 'It says sent but I have not seen the money.' }] },
      { id: 't3', from: 'Femi S., AZ-2036', trade: 'AZ-2036', title: 'Why do you need my ID?', preview: 'Asking why ID is needed', msgs: [{ who: 'Femi S.', text: 'Why do you need my ID for this one?' }] },
      { id: 't4', from: 'Visitor', title: 'Possible scam', preview: 'Someone asked me to pay by card', msgs: [{ who: 'Visitor', text: 'Someone asked me to pay a delivery fee with a gift card. Is that normal?' }] },
    ],
  };
}

const KEY = 'aziza-sample';
let state: State | null = null;
const subs = new Set<() => void>();
const SERVER = { v: 2, cards: [], trades: [], log: [], threads: [], cash: 0, next: 0 } as State;

function get(): State {
  if (!state) {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s?.v === 2) state = s; } catch {}
    state ??= seed();
  }
  return state;
}
function set(fn: (s: State) => Partial<State>) {
  state = { ...get(), ...fn(get()) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  const on = (e: StorageEvent) => { if (e.key === KEY) { state = null; f(); } };
  window.addEventListener('storage', on);
  return () => { subs.delete(f); window.removeEventListener('storage', on); };
}
export const useStore = () => useSyncExternalStore(subscribe, get, () => SERVER);

const patch = (id: string, p: Partial<Trade>, log?: string, who = 'Ada') =>
  set((s) => ({ trades: s.trades.map((t) => (t.id === id ? { ...t, ...p } : t)), log: log ? [{ at: Date.now(), who, what: log, trade: id }, ...s.log] : s.log }));
const find = (id: string) => get().trades.find((t) => t.id === id);

// Held in memory for this tab only, so staff screens can show them. Never written to storage.
export const secrets: Record<string, { code?: string; photo?: string }> = {};

export type Draft = { card: string; country: string; kind: string; value: number; phone: string; bank: string; acct: string; name: string; code: string; photo: string };

export const api = {
  submit(d: Draft) {
    const s = get(), c = s.cards.find((k) => k.name === d.card)!, id = 'AZ-' + s.next;
    secrets[id] = { code: d.code, photo: d.photo };
    const over = c.pay * d.value > GUEST_LIMIT;
    const t: Trade = { id, card: d.card, country: d.country, kind: d.kind, value: d.value, rate: c.pay, buyer: c.buyer, seller: d.name, phone: d.phone.slice(-4), bank: d.bank, acct: d.acct.slice(-4), trust: 'Guest', status: over ? 'On hold' : 'Checking', at: Date.now(), before: 0 };
    set((x) => ({ trades: [t, ...x.trades], next: x.next + 1 }));
    return id;
  },
  opened: (id: string) => patch(id, {}, 'Opened a card code'),
  approve(id: string) {
    const t = find(id); if (!t || t.status === 'Paid' || t.status === 'Approved') return;
    patch(id, { status: 'Approved' }, 'Approved ' + naira(payout(t)));
    if (payout(t) <= SECOND_LIMIT) setTimeout(() => find(id)?.status === 'Approved' && api.pay(id), 2600);
  },
  pay(id: string) {
    const t = find(id); if (!t || payout(t) > get().cash) return false;
    set((s) => ({ cash: s.cash - payout(t) }));
    patch(id, { status: 'Paid', paidAt: Date.now() }, 'Paid ' + naira(payout(t)));
    return true;
  },
  offer: (id: string, value: number) => patch(id, { status: 'New offer', offer: value }, 'Offered a new amount, card is $' + value),
  accept(id: string) { const t = find(id); if (t?.offer) { patch(id, { value: t.offer, firstValue: t.value, offer: undefined }); api.approve(id); } },
  decline: (id: string) => { delete secrets[id]; patch(id, { status: 'Rejected', reason: 'Seller kept the card', offer: undefined }, 'Seller said no, code deleted', 'System'); },
  hold: (id: string) => patch(id, { status: 'On hold', idSent: false }, 'Put trade on hold for ID'),
  sendId: (id: string) => patch(id, { status: 'Checking', trust: 'ID checked', idSent: true }, 'ID confirmed', 'System'),
  reject: (id: string, reason: string) => patch(id, { status: 'Rejected', reason }, 'Rejected, reason: ' + reason.toLowerCase()),
  recheck: (id: string) => patch(id, { status: 'Checking', reason: undefined }, 'Opened the trade again'),
  fixBank: (id: string) => patch(id, { status: 'Approved' }, 'Bank details corrected'),
  addCash: (n: number) => set((s) => ({ cash: s.cash + n, log: [{ at: Date.now(), who: 'Ada', what: 'Added ' + naira(n), trade: 'None' }, ...s.log] })),
  rates(next: Card[]) {
    const old = get().cards, now = Date.now();
    const rows = next.flatMap((c, i) => [
      ...(c.pay !== old[i].pay ? [`Changed ${c.name} rate from ${naira(old[i].pay)} to ${naira(c.pay)}`] : []),
      ...(c.active !== old[i].active ? [`${c.active ? 'Started buying' : 'Paused'} ${c.name}`] : []),
    ]).map((what) => ({ at: now, who: 'Ada', what, trade: 'None' }));
    set((s) => ({ cards: next, log: [...rows, ...s.log] }));
  },
  reply: (id: string, text: string) => set((s) => ({ threads: s.threads.map((t) => (t.id === id ? { ...t, msgs: [...t.msgs, { who: 'Ada', text, staff: true }] } : t)) })),
  close: (id: string) => set((s) => ({ threads: s.threads.map((t) => (t.id === id ? { ...t, closed: true } : t)) })),
  ask(from: string, text: string, trade?: string) { set((s) => ({ threads: [{ id: 'm' + Date.now(), from, trade, title: 'New message', preview: text.slice(0, 48), msgs: [{ who: from.split(',')[0], text }] }, ...s.threads] })); },
  reset: () => { try { localStorage.removeItem(KEY); } catch {} state = seed(); set(() => ({})); },
};
