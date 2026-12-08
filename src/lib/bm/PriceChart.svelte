<script lang="ts">
	/* ============================================================
	   BTC / USD — the signature data module.
	   • Deterministic series per timeframe (SSR == client, no
	     hydration mismatch).
	   • Line MORPHS between timeframes (same N points, tweened).
	   • Clip-path draw-in on load (robust vs non-scaling strokes).
	   • Pointer + keyboard scrubbing with an exact readout.
	   • Gentle live ticks once settled; paused when tab hidden.
	   ============================================================ */
	import { onMount } from 'svelte';
	import CashApp from './CashApp.svelte';
	import Placement from './Placement.svelte';
	import { getLive } from './live.svelte';
	import { pct } from './snapshot';

	/** the "Market data presented by" line; off where the page sets it in a header of its own (the homepage's market dashboard) */
	let { credit = true }: { credit?: boolean } = $props();

	// the spot price and the 24h open come from the page's snapshot; ticks are
	// written back to the shared live state, so every other figure follows
	const liveData = getLive();
	let dir = $state<'up' | 'dn' | ''>('');

	const W = 600;
	const H = 200;
	const N = 96;
	const SPOT = liveData.snap.price;

	function series(seed0: number, drift: number, amp: number, vol: number): number[] {
		let seed = seed0;
		const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
		const out: number[] = [];
		let noise = 0;
		for (let i = 0; i < N; i++) {
			const t = i / (N - 1);
			const base = SPOT - drift + drift * (0.32 * t + 0.68 * t * t);
			noise = noise * 0.74 + (rnd() - 0.5) * vol;
			const wave = Math.sin(t * Math.PI * (1.2 + amp)) * amp * 90;
			out.push(Math.round(base + noise + wave));
		}
		out[N - 1] = SPOT;
		return out;
	}
	const base: Record<string, number[]> = {
		'1H': series(733, 480, 1.4, 150),
		'1D': series(1337, SPOT - liveData.snap.open24, 2.0, 420),
		'1W': series(911, 5200, 2.6, 900),
		'1M': series(421, 9800, 1.8, 1500),
		'1Y': series(2027, 41200, 1.2, 2600)
	};
	base['1D'][0] = liveData.snap.open24; // the 24h line opens exactly where the snapshot says the day did
	const tfs = ['1H', '1D', '1W', '1M', '1Y'];
	const tfLong: Record<string, string> = { '1H': 'past hour', '1D': 'past 24 hours', '1W': 'past week', '1M': 'past month', '1Y': 'past year' };

	let tf = $state('1D');
	let disp = $state<number[]>(base['1D'].slice());
	let live = $state(0); // live offset applied to the last point

	const pts = $derived(disp.map((v, i) => (i === N - 1 ? v + live : v)));
	const lo = $derived(Math.min(...pts));
	const hi = $derived(Math.max(...pts));
	const open = $derived(pts[0]);
	const last = $derived(pts[N - 1]);
	const delta = $derived(((last - open) / open) * 100);

	const X = (i: number) => (i / (N - 1)) * W;
	const Y = (v: number) => {
		const pad = (hi - lo) * 0.12 || 1;
		return H - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * H;
	};
	const line = $derived(pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p).toFixed(1)}`).join(' '));
	const area = $derived(`${line} L${W},${H} L0,${H} Z`);

	// ---- scrub ----
	let hover = $state<number | null>(null);
	let svgEl = $state<SVGSVGElement | null>(null);
	let kbd = $state(false);
	function onMove(e: PointerEvent) {
		if (!svgEl) return;
		const r = svgEl.getBoundingClientRect();
		hover = Math.max(0, Math.min(N - 1, Math.round(((e.clientX - r.left) / r.width) * (N - 1))));
		kbd = false;
	}
	function onKey(e: KeyboardEvent) {
		const step = e.shiftKey ? 8 : 1;
		if (e.key === 'ArrowLeft') { hover = Math.max(0, (hover ?? N - 1) - step); kbd = true; e.preventDefault(); }
		else if (e.key === 'ArrowRight') { hover = Math.min(N - 1, (hover ?? N - 1) + step); kbd = true; e.preventDefault(); }
		else if (e.key === 'Home') { hover = 0; kbd = true; e.preventDefault(); }
		else if (e.key === 'End' || e.key === 'Escape') { hover = null; }
	}
	const idx = $derived(hover ?? N - 1);
	const ax = $derived(X(idx));
	const ay = $derived(Y(pts[idx]));
	const scrubDelta = $derived(((pts[idx] - open) / open) * 100);
	// label the scrubbed point with a plausible timestamp for the frame
	function stamp(i: number): string {
		const back = N - 1 - i;
		if (back === 0) return 'Now';
		const unit: Record<string, [number, string]> = { '1H': [0.625, 'min'], '1D': [15, 'min'], '1W': [105, 'min'], '1M': [7.5, 'h'], '1Y': [3.8, 'd'] };
		const [k, u] = unit[tf];
		let v = back * k;
		if (u === 'min' && v >= 60) return `${Math.round(v / 60)}h ago`;
		if (u === 'h' && v >= 24) return `${Math.round(v / 24)}d ago`;
		return `${Math.round(v)}${u === 'min' ? 'm' : u} ago`;
	}

	// ---- headline figure: tweened, exact while scrubbing ----
	let shown = $state(SPOT);
	let raf = 0;
	let reduced = false;
	function tweenTo(target: number, dur = 600) {
		if (reduced || typeof requestAnimationFrame === 'undefined') { shown = target; return; }
		cancelAnimationFrame(raf);
		const from = shown, a = Math.min(from, target), b = Math.max(from, target);
		let t0 = -1;
		const step = (t: number) => {
			if (t0 < 0) t0 = t;
			const k = Math.min(1, Math.max(0, (t - t0) / dur));
			const e = 1 - Math.pow(1 - k, 3);
			shown = Math.min(b, Math.max(a, from + (target - from) * e));
			if (k < 1) raf = requestAnimationFrame(step); else shown = target;
		};
		raf = requestAnimationFrame(step);
	}
	const headline = $derived(hover !== null ? pts[hover] : shown);
	// the settled figure, not the load-in count-up: the rest of the page never shows a price the server didn't
	$effect(() => { liveData.price = Math.round(last); });
	$effect(() => { liveData.dir = dir; });

	// ---- timeframe morph ----
	let morphRaf = 0;
	function setTf(next: string) {
		if (next === tf) return;
		tf = next;
		const from = disp.slice();
		const to = base[next];
		if (reduced) { disp = to.slice(); return; }
		cancelAnimationFrame(morphRaf);
		let t0 = -1;
		const dur = 680;
		const step = (t: number) => {
			if (t0 < 0) t0 = t;
			const k = Math.min(1, (t - t0) / dur);
			const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; // easeInOutCubic
			// stagger: points further right lag slightly → a wave sweeps across
			disp = from.map((v, i) => {
				const local = Math.min(1, Math.max(0, e * 1.25 - (i / N) * 0.25));
				return v + (to[i] - v) * local;
			});
			if (k < 1) morphRaf = requestAnimationFrame(step);
			else disp = to.slice();
		};
		morphRaf = requestAnimationFrame(step);
	}
	function onTfKey(e: KeyboardEvent) {
		const i = tfs.indexOf(tf);
		if (e.key === 'ArrowRight') { setTf(tfs[(i + 1) % tfs.length]); e.preventDefault(); }
		if (e.key === 'ArrowLeft') { setTf(tfs[(i - 1 + tfs.length) % tfs.length]); e.preventDefault(); }
	}

	let drawn = $state(false);
	onMount(() => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let settle = 0, tick = 0;
		if (reduced || document.hidden) {
			drawn = true;
		} else {
			shown = open;
			requestAnimationFrame(() => { drawn = true; tweenTo(last, 1100); });
			settle = window.setTimeout(() => { drawn = true; if (hover === null) { cancelAnimationFrame(raf); shown = last; } }, 1800);
		}
		// live ticks — small, believable, mean-reverting
		let seed = 42;
		const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
		tick = window.setInterval(() => {
			if (document.hidden) return;
			const move = Math.round((rnd() - 0.47) * 70 - live * 0.08);
			if (!move) return;
			live += move;
			dir = move > 0 ? 'up' : 'dn';
			if (hover === null) tweenTo(last, 500);
			window.setTimeout(() => (dir = ''), 700);
		}, 3800);
		return () => { cancelAnimationFrame(raf); cancelAnimationFrame(morphRaf); clearTimeout(settle); clearInterval(tick); };
	});

	const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
</script>

<div class="pc">
	<div class="pc-head">
		<div class="pc-id">
			<span class="pc-sym"><i class="pc-btc" aria-hidden="true">₿</i>BTC / USD</span>
			{#if credit}<span class="pc-src"><Placement id="market-data" inline><CashApp size="md" /></Placement></span>{/if}
		</div>
		<span class="pc-state" class:live={hover === null}>
			<i></i>{hover === null ? 'Live' : stamp(idx)}
		</span>
	</div>

	<div class="pc-fig">
		<span class="pc-price" class:up={dir === 'up'} class:dn={dir === 'dn'}>
			<span class="pc-cur">$</span>{fmt(headline)}
		</span>
		<span class="pc-delta" class:neg={(hover !== null ? scrubDelta : delta) < 0}>
			{pct(hover !== null ? scrubDelta : delta)}
			<span class="pc-tfl">{hover !== null ? 'vs open' : tfLong[tf]}</span>
		</span>
	</div>

	<div class="pc-plot">
		<span class="pc-axis top">{fmt(hi)}</span>
		<span class="pc-axis bot">{fmt(lo)}</span>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<svg
			bind:this={svgEl}
			class="pc-svg"
			class:drawn
			viewBox="0 0 {W} {H}"
			preserveAspectRatio="none"
			role="img"
			tabindex="0"
			aria-label="Bitcoin price chart, {tfLong[tf]}, {pct(delta)}. Use left and right arrow keys to scrub."
			onpointermove={onMove}
			onpointerdown={onMove}
			onpointerleave={() => (hover = null)}
			onkeydown={onKey}
			onblur={() => kbd && (hover = null)}
		>
			<defs>
				<linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28" />
					<stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
				</linearGradient>
			</defs>
			{#each [0.25, 0.5, 0.75] as g}
				<line class="grid" x1="0" x2={W} y1={H * g} y2={H * g} />
			{/each}
			<line class="openline" x1="0" x2={W} y1={Y(open)} y2={Y(open)} />
			<path class="area" d={area} fill="url(#pc-fill)" />
			<path class="ln" d={line} />
			{#if hover !== null}
				<line class="cross" x1={ax} x2={ax} y1="0" y2={H} />
			{/if}
		</svg>
		<span class="pc-dot" class:show={drawn} class:scrub={hover !== null} style="left:{(ax / W) * 100}%; top:{(ay / H) * 100}%"></span>
		{#if hover !== null}
			<div class="pc-tip" class:flip={ax > W * 0.6} style="left:{(ax / W) * 100}%; top:{(ay / H) * 100}%">
				<b>${fmt(pts[hover])}</b><span>{stamp(hover)}</span>
			</div>
		{/if}
	</div>

	<div class="pc-tf" role="radiogroup" aria-label="Timeframe" style="--i:{tfs.indexOf(tf)}; --n:{tfs.length}">
		<span class="pc-pill" aria-hidden="true"></span>
		{#each tfs as t}
			<button
				role="radio"
				aria-checked={tf === t}
				tabindex={tf === t ? 0 : -1}
				class:on={tf === t}
				onclick={() => setTf(t)}
				onkeydown={onTfKey}>{t}</button
			>
		{/each}
	</div>
</div>

<style>
	.pc { display: flex; flex-direction: column; gap: 14px; }
	.pc-head { display: flex; align-items: center; justify-content: space-between; }
	.pc-id { display: flex; flex-direction: column; gap: 3px; }
	.pc-sym { display: inline-flex; align-items: center; gap: 8px; font: 700 11px/1 var(--sans); letter-spacing: .14em; }
	.pc-btc { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font-style: normal; font-size: 11px; letter-spacing: 0; }
	.pc-src { display: flex; margin-top: 4px; }
	.pc-state { display: inline-flex; align-items: center; gap: 6px; font: 600 10px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .08em; font-variant-numeric: tabular-nums; }
	.pc-state i { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); }
	.pc-state.live { color: var(--up); }
	.pc-state.live i { background: var(--up); animation: pc-pulse 2s infinite; }
	@keyframes pc-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--up) 60%, transparent); } 70% { box-shadow: 0 0 0 7px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }

	.pc-fig { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
	.pc-price { font: 500 clamp(34px, 3vw, 44px)/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; transition: color .5s ease; }
	.pc-cur { font-size: .55em; vertical-align: .55em; margin-right: 2px; color: var(--muted); }
	.pc-price.up { color: var(--up); transition: none; }
	.pc-price.dn { color: var(--down); transition: none; }
	.pc-delta { font: 700 12px/1 var(--mono); color: var(--up); font-variant-numeric: tabular-nums; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
	.pc-delta.neg { color: var(--down); }
	.pc-tfl { font-weight: 500; font-size: 10px; color: var(--muted); }

	.pc-plot { position: relative; height: var(--pc-h, 150px); }
	.pc-axis { position: absolute; right: 0; font: 500 9.5px/1 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; pointer-events: none; background: var(--card); padding: 2px 0 2px 6px; z-index: 1; }
	.pc-axis.top { top: 0; }
	.pc-axis.bot { bottom: 0; }
	.pc-svg { width: 100%; height: 100%; display: block; overflow: visible; cursor: crosshair; touch-action: pan-y; outline: none; clip-path: inset(-12px 100% -12px -12px); border-radius: 4px; }
	.pc-svg.drawn { clip-path: inset(-12px -12px -12px -12px); transition: clip-path 1.25s cubic-bezier(.65,0,.35,1); }
	.pc-svg:focus-visible { box-shadow: 0 0 0 2px var(--accent); }
	.grid { stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; opacity: .6; }
	.openline { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 2 4; vector-effect: non-scaling-stroke; opacity: .7; }
	.ln { fill: none; stroke: var(--accent); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; stroke-linecap: round; }
	.cross { stroke: var(--fg); stroke-width: 1; vector-effect: non-scaling-stroke; opacity: .35; }

	.pc-dot { position: absolute; width: 9px; height: 9px; margin: -4.5px 0 0 -4.5px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px var(--card), 0 0 0 9px color-mix(in srgb, var(--accent) 22%, transparent); opacity: 0; transition: opacity .3s ease .9s; pointer-events: none; }
	.pc-dot.show { opacity: 1; }
	.pc-dot:not(.scrub).show { animation: pc-ring 2.4s ease-out 1.4s infinite; }
	@keyframes pc-ring { 0% { box-shadow: 0 0 0 3px var(--card), 0 0 0 0 color-mix(in srgb, var(--accent) 45%, transparent); } 80%,100% { box-shadow: 0 0 0 3px var(--card), 0 0 0 14px transparent; } }
	.pc-dot.scrub { transition: none; }

	.pc-tip { position: absolute; transform: translate(12px, -120%); pointer-events: none; background: var(--fg); color: var(--bg); border-radius: 6px; padding: 6px 9px; display: flex; flex-direction: column; gap: 2px; white-space: nowrap; z-index: 3; font: 700 12.5px/1.1 var(--mono); font-variant-numeric: tabular-nums; }
	.pc-tip span { font-weight: 500; font-size: 9.5px; opacity: .65; }
	.pc-tip.flip { transform: translate(calc(-100% - 12px), -120%); }

	.pc-tf { position: relative; display: grid; grid-template-columns: repeat(var(--n), 1fr); background: var(--chip); border-radius: 999px; padding: 3px; isolation: isolate; }
	.pc-pill { position: absolute; z-index: -1; top: 3px; bottom: 3px; left: 3px; width: calc((100% - 6px) / var(--n)); border-radius: 999px; background: var(--fg); transform: translateX(calc(var(--i) * 100%)); transition: transform .45s cubic-bezier(.3,1.3,.4,1); }
	.pc-tf button { all: unset; cursor: pointer; text-align: center; font: 700 10.5px/1 var(--mono); padding: 7px 0; color: var(--muted); letter-spacing: .04em; border-radius: 999px; transition: color .25s; }
	.pc-tf button:hover { color: var(--fg); }
	.pc-tf button.on { color: var(--bg); }
	.pc-tf button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

	@media (prefers-reduced-motion: reduce) {
		.pc-svg, .pc-svg.drawn { clip-path: none; transition: none; }
		.pc-dot, .pc-dot.show { transition: none; animation: none; }
		.pc-state.live i { animation: none; }
		.pc-pill { transition: none; }
	}
</style>
