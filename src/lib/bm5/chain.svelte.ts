/* ============================================================
   THE CHAIN — shared live block state.
   The paper is dated in blocks, so the chain is page-level state:
   the masthead, the river's block rules and the network card all
   read from here.
   Mock cadence: a block "arrives" ~20s after load, then ~70s.
   Real build: subscribe to the BM Pro / mempool websocket in
   startChain() and keep the same shape.
   ============================================================ */
import { TIP_HEIGHT, HALVING_FROM, HALVING_TO } from './data';

export type Block = { h: number; fee: number; tx: number; pool: string; ago: number };

const pools = ['Foundry USA', 'AntPool', 'ViaBTC', 'F2Pool', 'MARA Pool', 'SpiderPool', 'OCEAN', 'Luxor'];
let seed = 977;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const make = (h: number, ago: number): Block => ({
	h,
	ago,
	fee: Math.round(3 + rnd() * 9),
	tx: Math.round(2900 + rnd() * 1900),
	pool: pools[Math.floor(rnd() * pools.length)]
});

const AGES = [2, 11, 19, 31, 38, 52, 61, 74, 83, 95];
const KEEP = 14;

export const chain = $state({
	tip: TIP_HEIGHT,
	/** newest first */
	blocks: AGES.map((ago, i) => make(TIP_HEIGHT - i, ago)),
	/** 0..1 fill of the next block */
	pending: 0.18,
	pendingFee: 6,
	arrived: null as number | null
});

/** Height of the chain tip `ago` minutes back — "published at block N". */
export function heightAt(ago: number): number {
	for (const b of chain.blocks) if (b.ago >= ago) return b.h;
	const last = chain.blocks[chain.blocks.length - 1];
	return last.h - Math.max(1, Math.round((ago - last.ago) / 10));
}

export const halving = {
	get remaining() { return HALVING_TO - chain.tip; },
	get progress() { return (chain.tip - HALVING_FROM) / (HALVING_TO - HALVING_FROM); },
	get eta() {
		const d = new Date(2026, 11, 2);
		d.setDate(d.getDate() + Math.round(((HALVING_TO - chain.tip) * 10) / 60 / 24));
		return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
	}
};

/** One word a reader can act on. */
export function feeSignal(fee: number): 'low' | 'normal' | 'high' {
	return fee < 8 ? 'low' : fee < 25 ? 'normal' : 'high';
}

export function startChain(): () => void {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let next = 20; // seconds until the first mock block
	let secs = 0;
	let clear = 0;
	const iv = window.setInterval(() => {
		if (document.hidden) return;
		next -= 1;
		secs += 1;
		chain.pending = Math.min(0.97, chain.pending + (reduced ? 0 : 0.012 + rnd() * 0.01));
		if (rnd() > 0.85) chain.pendingFee = Math.max(2, Math.min(14, chain.pendingFee + (rnd() > 0.5 ? 1 : -1)));
		if (secs % 60 === 0) chain.blocks = chain.blocks.map((b) => ({ ...b, ago: b.ago + 1 }));
		if (next <= 0) {
			chain.tip += 1;
			const nb = make(chain.tip, 0);
			nb.fee = chain.pendingFee;
			chain.blocks = [nb, ...chain.blocks.slice(0, KEEP - 1)];
			chain.arrived = chain.tip;
			chain.pending = 0.04;
			next = 65 + Math.round(rnd() * 20);
			clearTimeout(clear);
			clear = window.setTimeout(() => (chain.arrived = null), 2400);
		}
	}, 1000);
	return () => { clearInterval(iv); clearTimeout(clear); };
}
