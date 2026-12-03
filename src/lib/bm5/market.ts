/* ============================================================
   BTC / USD mock series — the single source for every price on
   the page (chart, tape, "since you were last here", and the
   then → now line on markets stories).
   Deterministic, so server and client render the same numbers.
   Real build: replace `base` with the BM Pro index history and
   feed the last point from the price websocket.
   ============================================================ */

export const N = 96;
export const SPOT = 60940;

function series(seed0: number, drift: number, amp: number, vol: number): number[] {
	let seed = seed0;
	const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
	const out: number[] = [];
	let noise = 0;
	for (let i = 0; i < N; i++) {
		const t = i / (N - 1);
		const b = SPOT - drift + drift * (0.32 * t + 0.68 * t * t);
		noise = noise * 0.74 + (rnd() - 0.5) * vol;
		const wave = Math.sin(t * Math.PI * (1.2 + amp)) * amp * 90;
		out.push(Math.round(b + noise + wave));
	}
	out[N - 1] = SPOT;
	return out;
}

export const base: Record<string, number[]> = {
	'1H': series(733, 480, 1.4, 150),
	'1D': series(1337, 1840, 2.0, 420),
	'1W': series(911, 5200, 2.6, 900),
	'1M': series(421, 9800, 1.8, 1500),
	'1Y': series(2027, 41200, 1.2, 2600)
};

/** The 24-hour open — every "% today" on the page is measured from here. */
export const OPEN_24H = base['1D'][0];

/** BTC price `min` minutes ago, from the 24h series (15 minutes per point). Clamped to 24h. */
export function priceAgo(min: number): number {
	const i = Math.max(0, Math.min(N - 1, N - 1 - Math.round(min / 15)));
	return base['1D'][i];
}
