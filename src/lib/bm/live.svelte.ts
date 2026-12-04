/* ============================================================
   Bitcoin Magazine (concept demo) — what moves after the page
   has loaded.

   One object per page view, created by the demo's +layout.svelte
   from the server's `now` and reached with getLive(). It starts
   as the snapshot (snapshot.ts), so the first paint is exactly
   the server HTML. After that:
   • the clock ticks once a second from the server's `now`
     (never the visitor's own clock)
   • the price chart writes mock ticks to `price`
   • the block strip writes mock blocks to `tip` and `fee`
   Everything else only reads, so a change shows everywhere at
   once: the utility strip, the compact bar, the chain band, the
   markets table, the newsletter preview, the footer.
   Real build: the two writers become one websocket subscription.
   ============================================================ */
import { getContext, setContext } from 'svelte';
import { snapshotAt, change, type Snapshot } from './snapshot';

export class BmLive {
	/** the snapshot the page was rendered from; never changes */
	readonly snap: Snapshot;
	now = $state(0);
	price = $state(0);
	/** which way the last price tick went, for the brief green / red flash */
	dir = $state<'up' | 'dn' | ''>('');
	tip = $state(0);
	fee = $state(0);
	updated = $state(0);

	constructor(now: number) {
		this.snap = snapshotAt(now);
		this.now = now;
		this.price = this.snap.price;
		this.tip = this.snap.tip;
		this.fee = this.snap.fee;
		this.updated = this.snap.updated;
	}

	/** 24h change, from the live price */
	get change24() { return change(this.price, this.snap.open24); }
	get satsPerDollar() { return Math.round(1e8 / this.price); }

	/** Start the clock (browser only). Returns the stop function. */
	start() {
		const t0 = performance.now();
		const iv = setInterval(() => (this.now = this.snap.now + (performance.now() - t0)), 1000);
		return () => clearInterval(iv);
	}
}

const KEY = Symbol('bm-live');
export const provideLive = (now: number) => setContext(KEY, new BmLive(now));
export const getLive = () => getContext<BmLive>(KEY);
