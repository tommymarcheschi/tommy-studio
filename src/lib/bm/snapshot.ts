/* ============================================================
   Bitcoin Magazine (concept demo) — the one clock and the one
   data snapshot.

   Every date, countdown, block height, price and fee on the
   magazine and the store comes from here, so no two widgets can
   disagree. `snapshotAt(now)` is the shape a market / chain feed
   would return; the real build swaps its body for that call and
   nothing downstream changes.

   `now` is taken once per request on the server
   (+layout.server.ts) and sent to the browser with the page, so
   the server HTML and the hydrated page print the same values.
   Dates are always formatted in the newsroom's timezone, never
   the visitor's, for the same reason.

   Live values after load (the ticking clock, mock price ticks,
   mock blocks) are in live.svelte.ts, which starts from this.
   ============================================================ */

/** The newsroom's timezone. Dates and times read the same for every visitor and on the server. */
export const TZ = 'America/New_York';

export interface Snapshot {
	/** when the snapshot was taken, ms since epoch */
	now: number;
	/** BTC / USD spot */
	price: number;
	/** the price 24 hours ago; the 24h change is always worked out from this, never stored */
	open24: number;
	/** height of the chain tip */
	tip: number;
	/** next-block fee rate, sat/vB */
	fee: number;
	/** network hashrate, ZH/s */
	hashrate: number;
	/** block subsidy, BTC */
	reward: number;
	/** when the Latest feed last changed, ms since epoch */
	updated: number;
}

/** Fourth halving at 840,000; fifth at 1,050,000. */
export const HALVING_FROM = 840_000;
export const HALVING_TO = 1_050_000;
const BLOCK_MS = 10 * 60_000;

// A known block and the moment it was the tip. The mock chain adds a block every
// ten minutes from there, so the height always agrees with the date on the page.
const ANCHOR = { tip: 977_614, at: Date.UTC(2026, 11, 2, 19, 34) };

export function snapshotAt(now: number): Snapshot {
	const price = 60_940;
	return {
		now,
		price,
		open24: 59_108, // +3.1% on the day
		tip: ANCHOR.tip + Math.floor((now - ANCHOR.at) / BLOCK_MS),
		fee: 6,
		hashrate: 1.02,
		reward: 3.125,
		updated: Math.floor(now / 60_000) * 60_000
	};
}

/** Percentage move from `from` to `to`. */
export const change = (to: number, from: number) => ((to - from) / from) * 100;
/** "+3.10%" / "−0.42%" */
export const pct = (n: number, dp = 2) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(dp)}%`;

/* ---------- dates, always in the newsroom's timezone ---------- */
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...o });
const LONG = f({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const SHORT = f({ weekday: 'short', month: 'short', day: 'numeric' });
const DAY = f({ month: 'short', day: 'numeric' });
const FULL = f({ month: 'long', day: 'numeric', year: 'numeric' });
const MONTH = f({ month: 'short', year: 'numeric' });
const DATED = f({ month: 'short', day: 'numeric', year: 'numeric' });
const CLOCK = f({ hour: 'numeric', minute: '2-digit' });
const TIME24 = f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const ISO = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

/** "Friday, December 4, 2026" */
export const longDate = (t: number) => LONG.format(t);
/** "Fri, Dec 4" */
export const shortDate = (t: number) => SHORT.format(t);
/** "Dec 4" */
export const dayLabel = (t: number) => DAY.format(t);
/** "December 4, 2026" */
export const fullDate = (t: number) => FULL.format(t);
/** "Dec 2026" */
export const monthYear = (t: number) => MONTH.format(t);
/** "Dec 4, 2026" */
export const datedLabel = (t: number) => DATED.format(t);
/** "2026-12-04", for <time datetime> */
export const isoDate = (t: number) => ISO.format(t);
/** "2:34 PM ET" */
export const clockLabel = (t: number) => `${CLOCK.format(t).replace(/\u202f/g, ' ')} ET`; // some engines put a narrow space before PM
/** "Dec 4, 2026 14:32", the way a block header's timestamp is usually printed */
export const stampLabel = (t: number) => `${DATED.format(t)} ${TIME24.format(t)}`;
export const yearOf = (t: number) => Number(isoDate(t).slice(0, 4));

/** "14m ago" within the hour, "3h ago" within the day, then "Yesterday", then the date. */
export function agoLabel(min: number, now: number): string {
	if (min < 1) return 'Just now';
	if (min < 60) return `${min}m ago`;
	if (min < 1440) return `${Math.floor(min / 60)}h ago`;
	return min < 2880 ? 'Yesterday' : dayLabel(now - min * 60_000);
}

/** When and at which block a story filed `ago` minutes back went out. */
export function filedAt(ago: number, snap: Pick<Snapshot, 'now' | 'tip'>) {
	const t = snap.now - ago * 60_000;
	return { date: fullDate(t), iso: isoDate(t), block: snap.tip - Math.round(ago / 10) };
}

/** The date a block `blocks` ahead of the tip is due, at ten minutes a block. */
export const blocksAhead = (blocks: number, now: number) => now + blocks * BLOCK_MS;

/** Days, hours, minutes and seconds from `now` until `until`. */
export function countdown(until: number, now: number) {
	const ms = Math.max(0, until - now);
	return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
}
