<script lang="ts">
	/* ============================================================
	   BLOCK DETAIL — open a block and look inside.
	   Every square is a transaction: its area is the transaction's
	   size, its colour the fee rate it paid. Highest fees first,
	   the way miners fill a block.
	   Mock: transactions are generated deterministically from the
	   block height. Real build: fetch /block/:hash/txs from the
	   BM Pro / mempool API and keep this shape.
	   ============================================================ */
	import { slide } from 'svelte/transition';

	type Block = { h: number; fee: number; tx: number; mb: number; pool: string; ago: number };
	let { block, pending = false, onclose }: { block: Block; pending?: boolean; onclose: () => void } = $props();

	type Tx = { id: string; rate: number; vb: number; btc: number; span: number; coinbase?: boolean };
	const SHOWN = 360;
	const SUBSIDY = 3.125;

	function build(b: Block) {
		// mulberry32 — integer-exact, so ids and sizes never repeat within a block
		let seed = (b.h * 2654435761) >>> 0;
		const rnd = () => {
			seed = (seed + 0x6d2b79f5) >>> 0;
			let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
		const hex = (n: number) => Array.from({ length: n }, () => Math.floor(rnd() * 16).toString(16)).join('');
		const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 0.58;
		const n = Math.min(SHOWN, b.tx);
		const txs: Tx[] = [];
		for (let i = 0; i < n; i++) {
			const r = rnd();
			const span = r > 0.985 ? 4 : r > 0.93 ? 3 : r > 0.74 ? 2 : 1;
			const vb = Math.round(span * span * (110 + rnd() * 90));
			const rate = Math.max(1, Math.round(b.fee * Math.exp(gauss() * 0.75) * 10) / 10);
			const btc = +(Math.exp(gauss() * 1.6 - 2.2) * (span > 2 ? 6 : 1)).toFixed(4);
			txs.push({ id: hex(64), rate, vb, btc, span });
		}
		txs.sort((a, c) => c.rate - a.rate);
		const fees = +((b.tx * 210 * b.fee) / 1e8).toFixed(3); // whole-block estimate
		txs.unshift({ id: hex(64), rate: 0, vb: 172, btc: +(SUBSIDY + fees).toFixed(3), span: 2, coinbase: true });
		const rates = txs.filter((t) => !t.coinbase).map((t) => t.rate);
		return { txs, fees, lo: Math.min(...rates), hi: Math.max(...rates), hash: '00000000000000000000' + hex(44) };
	}

	const d = $derived(build(block));
	const top = $derived([...d.txs].filter((t) => !t.coinbase).sort((a, b) => b.btc - a.btc).slice(0, 4));
	// colour scale: log-ish, so a few very high fees don't flatten everything else
	const tone = (rate: number) => Math.min(1, Math.max(0.06, Math.log(rate / d.lo + 1) / Math.log(d.hi / d.lo + 1)));

	let hover = $state<Tx | null>(null);
	function onOver(e: PointerEvent) {
		const i = (e.target as HTMLElement).dataset?.i;
		hover = i === undefined ? null : d.txs[+i];
	}
	const short = (id: string) => `${id.slice(0, 8)}…${id.slice(-6)}`;
	const fmt = (n: number) => n.toLocaleString('en-US');
	const agoTxt = (m: number) => (m < 1 ? 'just now' : `${m} min ago`);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="bd" id="blk-detail" transition:slide={{ duration: 420 }}>
	<div class="bd-in">
		<header class="bd-head">
			<div>
				<p class="eyebrow">{pending ? 'Next block · projected from the mempool' : 'Block'}</p>
				<h3>{pending ? '~' : ''}{fmt(block.h)}</h3>
				{#if !pending}<p class="bd-hash" title="Block hash (demo)">{d.hash.slice(0, 28)}…{d.hash.slice(-8)}</p>{/if}
			</div>
			<dl class="bd-stats">
				<div><dt>{pending ? 'Template by' : 'Mined by'}</dt><dd>{pending ? 'Mempool' : block.pool}</dd></div>
				<div><dt>{pending ? 'Expected' : 'Found'}</dt><dd>{pending ? 'within ~10 min' : agoTxt(block.ago)}</dd></div>
				<div><dt>Transactions</dt><dd>{pending ? '~' : ''}{fmt(block.tx)}</dd></div>
				<div><dt>Size</dt><dd>{block.mb.toFixed(2)} MB</dd></div>
				<div><dt>Median fee</dt><dd>{block.fee} sat/vB</dd></div>
				<div><dt>Reward</dt><dd>{SUBSIDY} + {d.fees} BTC</dd></div>
			</dl>
			<button class="bd-x" onclick={onclose} aria-label="Close block {fmt(block.h)}">
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</header>

		<div class="bd-body">
			<div class="bd-map-wrap">
				<p class="bd-read" aria-live="off">
					{#if hover}
						{#if hover.coinbase}
							<b>Coinbase</b><span>the miner’s reward · {hover.btc} BTC</span>
						{:else}
							<b>{hover.rate} sat/vB</b><span>{fmt(hover.vb)} vB</span><span>{hover.btc} BTC</span><span class="bd-id">{short(hover.id)}</span>
						{/if}
					{:else}
						<span>Each square is a transaction — bigger is larger, brighter paid more. Hover to inspect.</span>
					{/if}
				</p>
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div
					class="bd-map"
					role="img"
					aria-label="{fmt(d.txs.length)} of {fmt(block.tx)} transactions in block {fmt(block.h)}, ordered by fee rate from {d.hi} down to {d.lo} sat/vB"
					onpointerover={onOver}
					onpointerleave={() => (hover = null)}
				>
					{#each d.txs as t, i (i)}
						<i class="tx" class:cb={t.coinbase} data-i={i} style="--s:{t.span}; --t:{t.coinbase ? 1 : tone(t.rate)}; --d:{Math.min(i, 240)}"></i>
					{/each}
				</div>
				<div class="bd-legend">
					<span>{d.lo} sat/vB</span><i></i><span>{d.hi} sat/vB</span>
					<span class="bd-note">Showing {fmt(d.txs.length)} of {pending ? '~' : ''}{fmt(block.tx)} transactions · demo data</span>
				</div>
			</div>

			<div class="bd-side">
				<p class="eyebrow">Largest transfers</p>
				<ol>
					{#each top as t}
						<li><b>{t.btc} BTC</b><span>{t.rate} sat/vB · {short(t.id)}</span></li>
					{/each}
				</ol>
				<p class="bd-explain">
					Miners fill a block with the transactions that pay the most per byte.
					{pending ? 'This is what the next block would look like if it were found right now.' : 'The first square is the coinbase — the new bitcoin, plus every fee in the block.'}
				</p>
			</div>
		</div>
	</div>
</div>

<style>
	.bd { grid-column: 1 / -1; }
	.bd-in { margin-top: 6px; padding: 24px; border: 1px solid var(--line2); border-radius: 12px; background: var(--card); }
	.eyebrow { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text, var(--accent)); margin: 0; }
	.bd-head { display: grid; grid-template-columns: auto 1fr auto; gap: 36px; align-items: start; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
	h3 { margin: 8px 0 0; font: 500 40px/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
	.bd-hash { margin: 8px 0 0; font: 500 11px/1 var(--mono); color: var(--muted); }
	.bd-stats { margin: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 28px; }
	.bd-stats div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
	.bd-stats dt { font: 500 10.5px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .08em; }
	.bd-stats dd { margin: 0; font: 600 14px/1.2 var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.bd-x { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s; }
	.bd-x:hover { border-color: var(--accent); }
	.bd-x svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }

	.bd-body { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 32px; padding-top: 18px; }
	.bd-read { margin: 0 0 12px; min-height: 18px; display: flex; flex-wrap: wrap; gap: 4px 14px; font: 500 11.5px/1.5 var(--mono); color: var(--muted); }
	.bd-read b { color: var(--fg); font-weight: 700; }
	.bd-id { color: var(--fg2); }
	.bd-map { display: grid; grid-template-columns: repeat(auto-fill, minmax(17px, 1fr)); grid-auto-flow: dense; gap: 2px; cursor: crosshair; }
	.tx { grid-column: span var(--s); grid-row: span var(--s); aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, var(--accent) calc(var(--t) * 100%), #3a2408); animation: tx-in .5s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(.12s + var(--d) * 2ms); }
	.tx:hover { outline: 2px solid var(--fg); outline-offset: 0; z-index: 1; position: relative; }
	.tx.cb { background: var(--fg); }
	@keyframes tx-in { from { opacity: 0; transform: scale(.4); } }
	.bd-legend { display: flex; align-items: center; gap: 10px; margin-top: 14px; font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.bd-legend i { width: 120px; height: 6px; border-radius: 99px; background: linear-gradient(90deg, #3a2408, var(--accent)); }
	.bd-note { margin-left: auto; text-align: right; }

	.bd-side { border-left: 1px solid var(--line); padding-left: 28px; }
	.bd-side ol { list-style: none; margin: 12px 0 18px; padding: 0; }
	.bd-side li { display: flex; flex-direction: column; gap: 4px; padding: 10px 0; border-bottom: 1px solid var(--line); }
	.bd-side li b { font: 600 15px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.bd-side li span { font: 500 10.5px/1.3 var(--mono); color: var(--muted); }
	.bd-explain { margin: 0; font: 400 15px/1.45 var(--serif); color: var(--fg2); }

	@media (max-width: 1000px) {
		.bd-head { grid-template-columns: 1fr auto; gap: 18px; }
		.bd-stats { grid-column: 1 / -1; grid-row: 2; }
		.bd-body { grid-template-columns: 1fr; gap: 22px; }
		.bd-side { border-left: none; padding-left: 0; border-top: 1px solid var(--line); padding-top: 18px; }
	}
	@media (max-width: 560px) {
		.bd-in { padding: 18px 16px; }
		h3 { font-size: 32px; }
		.bd-stats { grid-template-columns: 1fr 1fr; }
		.bd-map { grid-template-columns: repeat(auto-fill, minmax(11px, 1fr)); }
		.bd-note { flex-basis: 100%; margin-left: 0; text-align: left; }
		.bd-legend { flex-wrap: wrap; }
	}
	@media (prefers-reduced-motion: reduce) {
		.tx { animation: none; }
	}
</style>
