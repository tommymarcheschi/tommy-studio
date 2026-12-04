<script lang="ts">
	/* ============================================================
	   THE CHAIN — a live strip of the most recent blocks.
	   The paper is dated in blocks; this is where that clock lives.
	   Mock cadence: a block "arrives" ~20s after load, then ~70s.
	   Real build: subscribe to the BM Pro / mempool websocket.
	   ============================================================ */
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import BlockDetail from './BlockDetail.svelte';
	import { getLive } from './live.svelte';

	// the tip and the fee rate live in the page's shared state: this strip is
	// what moves them, and everything else on the page reads the same values
	const live = getLive();
	const tip = $derived(live.tip);

	type Block = { h: number; fee: number; tx: number; mb: number; pool: string; ago: number };
	const pools = ['Foundry USA', 'AntPool', 'ViaBTC', 'F2Pool', 'MARA Pool', 'SpiderPool', 'OCEAN', 'Luxor'];

	let seed = 977;
	const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
	function make(h: number, ago: number): Block {
		return {
			h,
			ago,
			fee: Math.round(3 + rnd() * 9),
			tx: Math.round(2900 + rnd() * 1900),
			mb: +(1.45 + rnd() * 0.18).toFixed(2),
			pool: pools[Math.floor(rnd() * pools.length)]
		};
	}
	// SSR-stable initial chain
	let blocks = $state<Block[]>([0, 1, 2, 3, 4, 5].map((i) => make(live.snap.tip - i, [2, 11, 19, 31, 38, 52][i])));

	let pending = $state(0.18); // 0..1 fill of the next block
	const pendingFee = $derived(live.fee);
	let arrived = $state<number | null>(null);

	// ---- open a block: number = that height, 'next' = the mempool template ----
	let sel = $state<number | 'next' | null>(null);
	const open = $derived(sel === 'next' ? null : blocks.find((b) => b.h === sel) ?? null);
	const nextBlock = $derived<Block>({ h: tip + 1, ago: 0, fee: pendingFee, tx: Math.round(900 + pending * 2900), mb: +(0.4 + pending * 1.15).toFixed(2), pool: 'Mempool' });
	const toggle = (v: number | 'next') => (sel = sel === v ? null : v);
	// a block that scrolls off the strip closes itself
	$effect(() => { if (typeof sel === 'number' && !blocks.some((b) => b.h === sel)) sel = null; });

	function feeTone(fee: number) {
		// low fees → deep, high fees → bright orange
		return Math.min(1, Math.max(0.15, (fee - 2) / 11));
	}
	const agoTxt = (m: number) => (m < 1 ? 'just now' : `${m} min ago`);

	onMount(() => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let next = 20; // seconds until the first mock block
		let secs = 0;
		const iv = window.setInterval(() => {
			if (document.hidden) return;
			next -= 1;
			secs += 1;
			pending = Math.min(0.97, pending + (reduced ? 0 : 0.012 + rnd() * 0.01));
			if (rnd() > 0.85) live.fee = Math.max(2, Math.min(14, live.fee + (rnd() > 0.5 ? 1 : -1)));
			// age the chain once a minute
			if (secs % 60 === 0) blocks = blocks.map((b) => ({ ...b, ago: b.ago + 1 }));
			if (next <= 0) {
				live.tip += 1;
				const nb = make(live.tip, 0);
				nb.fee = pendingFee;
				blocks = [nb, ...blocks.slice(0, 5)];
				arrived = live.tip;
				pending = 0.04;
				next = 65 + Math.round(rnd() * 20);
				window.setTimeout(() => (arrived = null), 2400);
			}
		}, 1000);
		return () => clearInterval(iv);
	});
</script>

<div class="chain">
	<div class="ch-intro">
		<span class="eyebrow">The Chain</span>
		<p class="ch-tip">
			<span class="ch-tip-n">{tip.toLocaleString('en-US')}</span>
			<span class="ch-tip-l">Block height</span>
		</p>
		<p class="ch-hint">Tap any block to open it</p>
		<p class="ch-note" aria-live="polite">
			{#if arrived}<b>New block {arrived.toLocaleString('en-US')}</b> just found{:else}Next block ≈ {Math.max(1, Math.round((1 - pending) * 10))} min · {pendingFee} sat/vB{/if}
		</p>
	</div>

	<ol class="ch-blocks" aria-label="Most recent Bitcoin blocks">
		<li class="blk pending" class:sel={sel === 'next'}>
			<button onclick={() => toggle('next')} aria-expanded={sel === 'next'} aria-controls="blk-detail" aria-label="Next block, filling from the mempool — open">
				<div class="blk-face" style="--fill:{pending}">
					<span class="blk-fee">~{pendingFee}<small>sat/vB</small></span>
					<span class="blk-sub">Mempool</span>
				</div>
				<span class="blk-h">Next</span>
			</button>
		</li>
		{#each blocks as b (b.h)}
			<li class="blk" class:new={arrived === b.h} class:sel={sel === b.h} animate:flip={{ duration: 700 }} style="--tone:{feeTone(b.fee)}">
				<button onclick={() => toggle(b.h)} aria-expanded={sel === b.h} aria-controls="blk-detail" aria-label="Block {b.h.toLocaleString('en-US')}, mined by {b.pool} — open">
					<div class="blk-face">
						<span class="blk-fee">{b.fee}<small>sat/vB</small></span>
						<span class="blk-sub">{b.tx.toLocaleString('en-US')} txs</span>
						<span class="blk-pool">{b.pool}</span>
						<span class="blk-ago">{agoTxt(b.ago)}</span>
					</div>
					<span class="blk-h">{b.h.toLocaleString('en-US')}</span>
				</button>
			</li>
		{/each}
	</ol>

	{#if sel === 'next'}
		<BlockDetail block={nextBlock} pending onclose={() => (sel = null)} />
	{:else if open}
		{#key open.h}<BlockDetail block={open} onclose={() => (sel = null)} />{/key}
	{/if}
</div>

<style>
	.chain { display: grid; grid-template-columns: 210px minmax(0, 1fr); gap: 20px 36px; align-items: stretch; }
	.eyebrow { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
	.ch-intro { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
	.ch-tip { margin: 0; display: flex; flex-direction: column; gap: 6px; }
	.ch-tip-n { font: 500 44px/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
	.ch-tip-l { font: 500 10px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .1em; }
	.ch-note { margin: 0; font: 500 11.5px/1.4 var(--mono); color: var(--fg2); min-height: 2.8em; }
	.ch-note b { color: var(--accent); font-weight: 700; }
	.ch-hint { margin: 0; font: 500 10.5px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .1em; }

	.ch-blocks { list-style: none; margin: 0; padding: 0 0 4px; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(128px, 1fr); gap: 14px; padding-top: 6px; overflow-x: auto; scrollbar-width: none; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
	.ch-blocks::-webkit-scrollbar { display: none; }
	.blk { min-width: 0; }
	.blk button { all: unset; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; width: 100%; cursor: pointer; border-radius: 8px; }
	.blk button:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
	.blk.sel .blk-face { box-shadow: 0 0 0 2px var(--bg2, var(--bg)), 0 0 0 4px var(--accent); }
	.blk.sel .blk-h { color: var(--accent); }
	.blk.sel .blk-h::after { content: ' ▾'; }
	.blk-face {
		position: relative; aspect-ratio: 1; border-radius: 6px; padding: 12px; overflow: hidden;
		display: flex; flex-direction: column; gap: 4px; justify-content: flex-start;
		background:
			linear-gradient(to top, color-mix(in srgb, var(--accent) calc(var(--tone, .3) * 100%), #3a2408) 0%, color-mix(in srgb, var(--accent) calc(var(--tone, .3) * 55%), #1d140a) 100%);
		color: #fff7ea;
		box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px -14px rgba(0,0,0,.6);
		transition: transform .35s cubic-bezier(.3,1.4,.5,1);
	}
	.blk:hover .blk-face { transform: translateY(-3px); }
	.blk-fee { font: 600 22px/1 var(--mono); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
	.blk-fee small { font-size: 9.5px; margin-left: 3px; opacity: .7; letter-spacing: 0; font-weight: 500; }
	.blk-sub { font: 500 9.5px/1.3 var(--mono); opacity: .8; }
	.blk-pool { margin-top: auto; font: 700 10px/1 var(--sans); letter-spacing: .04em; }
	.blk-ago { font: 500 9.5px/1 var(--mono); opacity: .7; }
	.blk-h { font: 600 11px/1 var(--mono); color: var(--fg2); font-variant-numeric: tabular-nums; text-align: center; }

	.pending .blk-face { background: transparent; color: var(--fg); box-shadow: inset 0 0 0 1px var(--line2); }
	.pending .blk-face::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--fill) * 100%); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--accent) 22%, transparent) 0 6px, color-mix(in srgb, var(--accent) 10%, transparent) 6px 12px); transition: height 1s linear; z-index: -1; }
	.pending .blk-face { isolation: isolate; }
	.pending .blk-face::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px dashed color-mix(in srgb, var(--accent) 55%, transparent); animation: ch-dash 1.6s linear infinite; pointer-events: none; }
	@keyframes ch-dash { 50% { opacity: .35; } }
	.pending .blk-h { color: var(--accent); }

	.blk.new .blk-face { animation: ch-land .9s cubic-bezier(.2,1.4,.4,1); }
	@keyframes ch-land { 0% { transform: translateY(-14px) scale(.9); box-shadow: 0 0 0 0 var(--accent); } 60% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 30%, transparent); } 100% { transform: none; } }

	@media (max-width: 900px) {
		.chain { grid-template-columns: 1fr; }
		.ch-intro { flex-direction: row; flex-wrap: wrap; align-items: baseline; gap: 8px 20px; }
		.ch-intro .eyebrow { flex-basis: 100%; }
		.ch-note { min-height: 0; }
		.ch-blocks { grid-auto-columns: 124px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.blk.new .blk-face, .pending .blk-face::after { animation: none; }
		.pending .blk-face::before { transition: none; }
	}
</style>
