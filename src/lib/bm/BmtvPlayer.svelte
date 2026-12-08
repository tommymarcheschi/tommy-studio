<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the BMTV player.
	   On air (weekdays 9:30 ET), it shows Bitcoin Magazine's live
	   stream; if the stream hasn't started (or the state is forced
	   with ?bmtv=live), it falls back to the latest episode. Off air
	   it plays the latest episode (bmtv.ts). Either way it starts
	   muted once the player scrolls near, and pauses again when it
	   scrolls away. The still stays underneath until YouTube reports
	   the video playing, so a slow or blocked embed never shows a
	   black box. "Sound on" unmutes it; with reduced motion nothing
	   starts until asked, and then it starts with sound.
	   Over the picture: live or the latest episode's date, the
	   presenting sponsor's bug (as on a broadcast) and the way to
	   the BMTV page.
	   ============================================================ */
	import { onMount } from 'svelte';
	import CashApp from './CashApp.svelte';
	import { BMTV_STREAM, BMTV_CHANNEL, airedLabel } from './bmtv';
	import { BMTV_PATH } from '$lib/data/bm-articles';

	let {
		live = false,
		forced = false,
		poster = '/b27/b25-ross.webp',
		meta = '',
		link = true
	}: {
		/** the show is on air now (bmtvStatus) */
		live?: boolean;
		/** the state comes from ?bmtv=, not the clock: never try the live stream */
		forced?: boolean;
		poster?: string;
		/** a line under the show's name */
		meta?: string;
		/** the way through to the BMTV page (off on the BMTV page itself) */
		link?: boolean;
	} = $props();

	const latest = BMTV_STREAM.latest;
	let box = $state<HTMLDivElement | null>(null);
	let frame = $state<HTMLIFrameElement | null>(null);
	let load = $state(false);
	let playing = $state(false);
	let muted = $state(true);
	let withSound = $state(false);
	let origin = $state('');
	// try the live stream only when the clock says the show is on
	let tryLive = $state(false);
	$effect(() => { tryLive = live && !forced; });
	let heard = false;

	const params = $derived(
		`autoplay=1&mute=${withSound ? 0 : 1}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1&origin=${encodeURIComponent(origin)}`
	);
	const src = $derived(
		tryLive
			? `https://www.youtube.com/embed/live_stream?channel=${BMTV_CHANNEL}&${params}`
			: `https://www.youtube-nocookie.com/embed/${latest.video}?start=${BMTV_STREAM.start}&${params}`
	);

	const post = (o: object) => frame?.contentWindow?.postMessage(JSON.stringify({ ...o, id: 'bmtv', channel: 'widget' }), '*');
	const cmd = (func: string, args: unknown[] = []) => post({ event: 'command', func, args });

	let liveTimer = 0;
	function onLoad() {
		heard = false;
		post({ event: 'listening' });
		// the live stream gets a few seconds to start before the latest episode takes over
		clearTimeout(liveTimer);
		if (tryLive) liveTimer = window.setTimeout(() => { if (!playing) tryLive = false; }, 8000);
		// an embed that never answers (an old browser, a blocker that allows the frame) still shows
		else setTimeout(() => { if (!heard) playing = true; }, 4500);
	}
	function onMessage(e: MessageEvent) {
		if (e.source !== frame?.contentWindow) return;
		let d: { event?: string; info?: unknown };
		try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
		heard = true;
		if (d.event === 'onError' && tryLive) { tryLive = false; return; }
		const state = d.event === 'onStateChange' ? d.info : (d.info as { playerState?: number } | undefined)?.playerState;
		if (state === 1) playing = true;
	}
	function sound() {
		if (!load) { withSound = true; muted = false; load = true; return; }
		if (muted) { cmd('unMute'); cmd('setVolume', [70]); cmd('playVideo'); muted = false; }
		else { cmd('mute'); muted = true; }
	}

	onMount(() => {
		origin = location.origin;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		addEventListener('message', onMessage);
		const io = new IntersectionObserver(
			([en]) => {
				if (en.isIntersecting && !load && !reduced) load = true;
				else if (load && playing) cmd(en.isIntersecting ? 'playVideo' : 'pauseVideo');
			},
			{ rootMargin: '240px 0px' }
		);
		if (box) io.observe(box);
		return () => { io.disconnect(); removeEventListener('message', onMessage); clearTimeout(liveTimer); };
	});
</script>

<div class="btp" class:playing bind:this={box}>
	<img class="btp-poster" src={poster} alt="" width="750" height="938" loading="lazy" />
	{#if load}
		{#key src}
			<iframe
				bind:this={frame}
				{src}
				title={tryLive ? 'BMTV, live' : `BMTV: ${latest.title}`}
				allow="autoplay; encrypted-media; picture-in-picture"
				referrerpolicy="strict-origin-when-cross-origin"
				tabindex="-1"
				onload={onLoad}
			></iframe>
		{/key}
	{/if}
	<span class="btp-scrim" aria-hidden="true"></span>

	<span class="btp-top">
		{#if live}
			<span class="btp-onair"><i></i>Live</span>
		{:else}
			<span class="btp-onair rec">Latest episode · {airedLabel(latest.at)}</span>
		{/if}
	</span>

	{#if !load}
		<button class="btp-play" type="button" onclick={sound} aria-label="Play BMTV with sound">
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
		</button>
	{/if}

	<span class="btp-bot">
		<span class="btp-id">
			<span class="btp-k">Bitcoin Magazine TV</span>
			<span class="btp-show">BMTV</span>
			<span class="btp-meta">{meta || (live ? 'Live markets show · weekdays 9:30 AM ET' : latest.title)}</span>
		</span>
		<span class="btp-acts">
			{#if load}
				<button class="btp-btn" type="button" onclick={sound} aria-pressed={!muted}>
					{#if muted}
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="m16 9 5 6m0-6-5 6" /></svg>Sound on
					{:else}
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>Mute
					{/if}
				</button>
			{/if}
			{#if link}<a class="btp-btn solid" href={BMTV_PATH}>{live ? 'Watch live' : 'Watch BMTV'} <span aria-hidden="true">→</span></a>{/if}
		</span>
	</span>

	<span class="btp-bug" aria-label="BMTV is presented by Cash App"><CashApp label="Presented by" light /></span>
</div>

<style>
	.btp { position: relative; aspect-ratio: 16 / 9; border-radius: 10px; overflow: hidden; isolation: isolate; background: #070708; color: #f3eee5; box-shadow: 0 40px 100px -40px rgba(247, 147, 26, .3); }
	.btp-poster { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 18%; z-index: -3; transition: opacity .8s ease; }
	iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; z-index: -2; pointer-events: none; opacity: 0; transition: opacity .8s ease; }
	.playing iframe { opacity: 1; }
	.playing .btp-poster { opacity: 0; }
	.btp-scrim { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: linear-gradient(0deg, rgba(5,5,6,.92) 0%, rgba(5,5,6,.35) 32%, rgba(5,5,6,0) 55%, rgba(5,5,6,0) 78%, rgba(5,5,6,.55) 100%); }
	/* once the show plays it carries its own lower thirds: ours steps back to the controls */
	.btp-id, .btp-scrim { transition: opacity .6s ease; }
	.playing .btp-id { opacity: 0; }
	.playing .btp-scrim { opacity: .45; }
	.playing .btp-bot { justify-content: flex-end; }

	.btp-top { position: absolute; top: 16px; left: 18px; right: 18px; display: flex; align-items: center; gap: 12px; font: 500 11px/1 var(--mono); color: #d8d3ca; }
	.btp-onair { display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; border-radius: 4px; background: #e0352b; color: #fff; font: 800 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; }
	.btp-onair i { width: 7px; height: 7px; border-radius: 50%; background: #fff; animation: btp-blink 1.6s ease-in-out infinite; }
	.btp-onair.rec { background: rgba(10, 10, 11, .6); border: 1px solid rgba(255,255,255,.22); backdrop-filter: blur(6px); }
	@keyframes btp-blink { 50% { opacity: .3; } }

	.btp-play { position: absolute; top: 50%; left: 50%; width: 76px; height: 76px; margin: -38px 0 0 -38px; border-radius: 50%; border: 0; display: grid; place-items: center; background: #f7931a; cursor: pointer; transition: transform .35s cubic-bezier(.3,1.5,.5,1); }
	.btp-play svg { width: 28px; height: 28px; fill: #1a1206; margin-left: 4px; }
	.btp-play:hover { transform: scale(1.08); }

	.btp-bot { position: absolute; left: 20px; right: 20px; bottom: 18px; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; }
	.btp-id { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.btp-k { font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #f7931a; }
	.btp-show { font: 500 clamp(28px, 3vw, 44px)/1 var(--serif); letter-spacing: -0.02em; }
	.btp-meta { font: 500 12px/1.35 var(--sans); color: #c9c4bb; max-width: 46ch; }
	.btp-acts { display: flex; gap: 8px; flex-shrink: 0; }
	.btp-btn { display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid rgba(255,255,255,.28); background: rgba(10,10,11,.55); backdrop-filter: blur(8px); color: #f3eee5 !important; font: 700 12px/1 var(--sans); cursor: pointer; text-decoration: none; transition: border-color .2s, background-color .2s; }
	.btp-btn:hover { border-color: #f7931a; }
	.btp-btn.solid { background: #f7931a; border-color: #f7931a; color: #1a1206 !important; }
	.btp-btn svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
	.btp-btn svg path:first-child { fill: currentColor; stroke: none; }

	/* the presenting sponsor, where a broadcast puts its bug */
	.btp-bug { position: absolute; top: 14px; right: 16px; padding: 7px 10px; border-radius: 6px; background: rgba(10,10,11,.6); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,.12); }

	@media (max-width: 760px) {
		.btp { aspect-ratio: 4 / 3; }
		.btp-play { width: 58px; height: 58px; margin: -29px 0 0 -29px; }
		.btp-bot { left: 14px; right: 14px; bottom: 14px; flex-direction: column; align-items: flex-start; gap: 12px; }
		.btp-k { display: none; }
		.btp-meta { display: none; }
		.btp-bug { top: 12px; right: 12px; padding: 5px 8px; }
		.btp-bug :global(.ca-by) { display: none; }
	}
	@media (prefers-reduced-motion: reduce) { .btp-onair i { animation: none; } }
</style>
