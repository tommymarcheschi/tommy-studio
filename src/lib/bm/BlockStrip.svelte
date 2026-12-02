<script lang="ts">
	/* ============================================================
	   THE CHAIN — a live strip of the most recent blocks.
	   The paper is dated in blocks; this is where that clock lives.
	   Mock cadence: a block "arrives" ~20s after load, then ~70s.
	   Real build: subscribe to the BM Pro / mempool websocket.
	   ============================================================ */
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { HALVING_FROM, HALVING_TO } from './data';

	let { tip = $bindable(977_614) }: { tip?: number } = $props();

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
	let blocks = $state<Block[]>([0, 1, 2, 3, 4, 5].map((i) => make(tip - i, [2, 11, 19, 31, 38, 52][i])));

	let pending = $state(0.18); // 0..1 fill of the next block
	let pendingFee = $state(6);
	let arrived = $state<number | null>(null);

	const remaining = $derived(HALVING_TO - tip);
	const progress = $derived((tip - HALVING_FROM) / (HALVING_TO - HALVING_FROM));
	const daysLeft = $derived(Math.round((remaining * 10) / 60 / 24));
	const etaLabel = $derived(() => {
		const d = new Date(2026, 11, 2);
		d.setDate(d.getDate() + daysLeft);
		return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
	});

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
			if (rnd() > 0.85) pendingFee = Math.max(2, Math.min(14, pendingFee + (rnd() > 0.5 ? 1 : -1)));
			// age the chain once a minute
			if (secs % 60 === 0) blocks = blocks.map((b) => ({ ...b, ago: b.ago + 1 }));
			if (next <= 0) {
				tip += 1;
				const nb = make(tip, 0);
				nb.fee = pendingFee;
				blocks = [nb, ...blocks.slice(0, 5)];
				arrived = tip;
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
		<p class="ch-note" aria-live="polite">
			{#if arrived}<b>New block {arrived.toLocaleString('en-US')}</b> just found{:else}Next block ≈ {Math.max(1, Math.round((1 - pending) * 10))} min · {pendingFee} sat/vB{/if}
		</p>
	</div>

	<ol class="ch-blocks" aria-label="Most recent Bitcoin blocks">
		<li class="blk pending" aria-label="Next block, filling">
			<div class="blk-face" style="--fill:{pending}">
				<span class="blk-fee">~{pendingFee}<small>sat/vB</small></span>
				<span class="blk-sub">Mempool</span>
			</div>
			<span class="blk-h">Next</span>
		</li>
		{#each blocks as b (b.h)}
			<li class="blk" class:new={arrived === b.h} animate:flip={{ duration: 700 }} style="--tone:{feeTone(b.fee)}">
				<div class="blk-face">
					<span class="blk-fee">{b.fee}<small>sat/vB</small></span>
					<span class="blk-sub">{b.tx.toLocaleString('en-US')} txs</span>
					<span class="blk-pool">{b.pool}</span>
					<span class="blk-ago">{agoTxt(b.ago)}</span>
				</div>
				<span class="blk-h">{b.h.toLocaleString('en-US')}</span>
			</li>
		{/each}
	</ol>

	<div class="ch-halving">
		<span class="eyebrow">Next halving</span>
		<p class="ch-hv-n">{remaining.toLocaleString('en-US')}<small>&nbsp;blocks</small></p>
		<div class="ch-bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin="0" aria-valuemax="100" aria-label="Halving epoch progress">
			<i style="width:{(progress * 100).toFixed(2)}%"></i>
		</div>
		<p class="ch-hv-meta"><span>{(progress * 100).toFixed(1)}% of epoch</span><span>≈ {etaLabel()}</span></p>
	</div>
</div>

<style>
	.chain { display: grid; grid-template-columns: 200px 1fr 230px; gap: 32px; align-items: stretch; }
	.eyebrow { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
	.ch-intro { display: flex; flex-direction: column; gap: 10px; justify-content: center; }
	.ch-tip { margin: 0; display: flex; flex-direction: column; gap: 6px; }
	.ch-tip-n { font: 500 34px/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
	.ch-tip-l { font: 500 10px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .1em; }
	.ch-note { margin: 0; font: 500 11.5px/1.4 var(--mono); color: var(--fg2); min-height: 2.8em; }
	.ch-note b { color: var(--accent); font-weight: 700; }

	.ch-blocks { list-style: none; margin: 0; padding: 0 0 4px; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(118px, 1fr); gap: 12px; overflow-x: auto; scrollbar-width: none; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
	.ch-blocks::-webkit-scrollbar { display: none; }
	.blk { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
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
	.blk-fee { font: 600 19px/1 var(--mono); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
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

	.ch-halving { display: flex; flex-direction: column; gap: 10px; justify-content: center; border-left: 1px solid var(--line); padding-left: 28px; }
	.ch-hv-n { margin: 0; font: 500 26px/1 var(--mono); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
	.ch-hv-n small { font-size: 11px; color: var(--muted); letter-spacing: 0; }
	.ch-bar { height: 6px; border-radius: 99px; background: var(--chip); overflow: hidden; }
	.ch-bar i { display: block; height: 100%; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 40%, transparent), var(--accent)); border-radius: inherit; }
	.ch-hv-meta { margin: 0; display: flex; justify-content: space-between; font: 500 10.5px/1 var(--mono); color: var(--muted); }

	@media (max-width: 1100px) {
		.chain { grid-template-columns: 1fr 1fr; gap: 24px; }
		.ch-blocks { grid-column: 1 / -1; grid-row: 2; }
		.ch-halving { border-left: none; padding-left: 0; }
	}
	@media (max-width: 560px) {
		.chain { grid-template-columns: 1fr; }
		.ch-blocks { grid-auto-columns: 112px; grid-row: auto; }
		.ch-halving { grid-row: auto; }
	}
	@media (prefers-reduced-motion: reduce) {
		.blk.new .blk-face, .pending .blk-face::after { animation: none; }
		.pending .blk-face::before { transition: none; }
	}
</style>
