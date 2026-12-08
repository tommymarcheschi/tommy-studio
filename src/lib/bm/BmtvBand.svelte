<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — BMTV on the homepage: the first thing
	   below the fold. Always the dark studio, in Ink and Paper.
	   BMTV is one show, live every weekday at 9:30 ET (8:30 CT).
	   On air: the live stream, "BMTV is live", the way to watch.
	   Off air: the latest episode playing, a count to the next show,
	   the previous episodes beside it and the clips below, so the
	   band is worth stopping at whatever the hour. Along the foot,
	   the presenting sponsor and the partner seats (BmtvPartners).
	   ?bmtv=live or ?bmtv=off shows either state, for a demo.
	   ============================================================ */
	import BmtvPlayer from './BmtvPlayer.svelte';
	import BmtvPartners from './BmtvPartners.svelte';
	import BmtvEpisodes from './BmtvEpisodes.svelte';
	import BmtvClips from './BmtvClips.svelte';
	import { getLive } from './live.svelte';
	import { BMTV_TIME, BMTV_TAGLINE, BMTV_WHERE, bmtvStatus, bmtvForce, untilLabel, icsHref } from './bmtv';
	import { BMTV_PATH } from '$lib/data/bm-articles';
	import { page } from '$app/state';

	const live = getLive();
	const status = $derived(bmtvStatus(live.now, bmtvForce(page.url)));
	const ics = $derived(icsHref(live.snap.now, page.url.origin + BMTV_PATH));
	const next = $derived(status.when === 'Today' ? 'today' : status.when === 'Tomorrow' ? 'tomorrow' : status.when);
</script>

<section class="tvb" id="bmtv" aria-labelledby="tvb-h" data-spy="bmtv">
	<div class="tvb-in">
		<div class="tvb-grid">
			<BmtvPlayer live={status.live} forced={!!status.forced} />

			<div class="tvb-side">
				<p class="tvb-k"><span class="tvb-dot" class:on={status.live} aria-hidden="true"></span>Bitcoin Magazine TV{status.live ? ' · Live now' : ''}</p>
				{#if status.live}
					<h2 id="tvb-h">BMTV is <em>live.</em></h2>
				{:else}
					<h2 id="tvb-h">Don’t miss <em>BMTV.</em></h2>
				{/if}
				<p class="tvb-when">
					<span class="tvb-days">{BMTV_TIME.days}</span>
					<span class="tvb-t"><b>{BMTV_TIME.et.replace(' ET', '')}</b> ET</span>
					<span class="tvb-sep" aria-hidden="true">/</span>
					<span class="tvb-t"><b>{BMTV_TIME.ct.replace(' CT', '')}</b> CT</span>
				</p>
				<p class="tvb-status" role="status">
					{#if status.live}
						<span class="tvb-live"><i></i>On air now</span> Live from the newsroom until about noon ET.
					{:else}
						Next live <b>{next}</b> at 9:30 ET, in <b class="mono">{untilLabel(status.inMin)}</b>. Until then, the latest show is playing.
					{/if}
				</p>

				{#if status.live}
					<p class="tvb-dek">{BMTV_TAGLINE} Markets, macro and the builders, live every weekday from the newsroom.</p>
					<div class="tvb-cta">
						<a class="tvb-btn solid" href={BMTV_PATH}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>Watch live</a>
						<a class="tvb-btn" href="{BMTV_PATH}#episodes">Previous episodes</a>
					</div>
				{:else}
					<div class="tvb-eps">
						<div class="tvb-eps-h"><h3>Previous episodes</h3><a href="{BMTV_PATH}#episodes">All episodes →</a></div>
						<BmtvEpisodes skip={1} limit={3} dark />
					</div>
					<div class="tvb-cta">
						<a class="tvb-btn" href={ics} download="bmtv-weekdays.ics"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>Add BMTV to your calendar</a>
					</div>
				{/if}
				<p class="tvb-where">Live on {#each BMTV_WHERE as w, i}<a href={w.href} target="_blank" rel="noopener">{w.t}</a>{i < BMTV_WHERE.length - 2 ? ', ' : i === BMTV_WHERE.length - 2 ? ' and ' : ''}{/each} too.</p>
			</div>
		</div>

		{#if !status.live}<BmtvClips dark />{/if}

		<BmtvPartners />
	</div>
</section>

<style>
	/* the studio: dark in Ink and Paper, so the theme tokens are set again here */
	.tvb {
		--fg: #f3eee5; --fg2: #b8b3aa; --muted: #8a867f; --line: rgba(255,255,255,.1); --line2: rgba(255,255,255,.2); --accent-text: #f7931a; --chip: rgba(255,255,255,.06);
		position: relative; overflow: hidden; background: #070708; color: var(--fg); padding: clamp(48px, 6vw, 84px) 0 clamp(36px, 4vw, 52px); scroll-margin-top: 70px;
	}
	.tvb::before { content: ''; position: absolute; inset: -40% -10% auto auto; width: 70%; height: 120%; background: radial-gradient(closest-side, rgba(224,53,43,.16), transparent); pointer-events: none; }
	.tvb-in { position: relative; max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); display: flex; flex-direction: column; gap: clamp(28px, 3vw, 40px); }
	.tvb-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: clamp(28px, 4vw, 56px); align-items: center; }

	.tvb-k { display: flex; align-items: center; gap: 9px; margin: 0; font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #f7931a; }
	.tvb-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--muted); }
	.tvb-dot.on { background: #ff5a4d; animation: tvb-blink 1.6s ease-in-out infinite; }
	@keyframes tvb-blink { 50% { opacity: .3; } }
	h2 { margin: 14px 0 0; font: 500 clamp(44px, 5vw, 76px)/.95 var(--serif); letter-spacing: -0.035em; }
	h2 em { font-style: italic; color: #f7931a; }
	.tvb-when { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 12px; margin: 22px 0 0; padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); font: 500 13px/1 var(--mono); color: var(--fg2); }
	.tvb-days { font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--fg); margin-right: 6px; }
	.tvb-t b { font: 500 clamp(26px, 2.4vw, 34px)/1 var(--mono); letter-spacing: -0.04em; color: var(--fg); }
	.tvb-sep { color: var(--muted); font-size: 22px; }
	.tvb-status { margin: 14px 0 0; font: 500 14px/1.5 var(--sans); color: var(--fg2); }
	.tvb-status b { color: var(--fg); font-weight: 700; }
	.tvb-status .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
	.tvb-live { display: inline-flex; align-items: center; gap: 7px; margin-right: 6px; color: #ff6b5f; font: 800 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.tvb-live i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: tvb-blink 1.6s ease-in-out infinite; }
	.tvb-dek { margin: 10px 0 0; font: 400 15px/1.55 var(--sans); color: var(--fg2); max-width: 46ch; }

	.tvb-eps { margin-top: 18px; }
	.tvb-eps-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 6px; border-bottom: 1px solid var(--line); }
	.tvb-eps-h h3 { margin: 0; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--fg); }
	.tvb-eps-h a { font: 700 10.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: #f7931a; }
	.tvb-eps-h a:hover { text-decoration: underline; text-underline-offset: 3px; }

	.tvb-cta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
	.tvb-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--line2); color: var(--fg) !important; font: 700 13px/1 var(--sans); text-decoration: none; transition: border-color .2s, transform .2s, filter .2s; }
	.tvb-btn:hover { border-color: #f7931a; }
	.tvb-btn.solid { background: #f7931a; border-color: #f7931a; color: #1a1206 !important; }
	.tvb-btn.solid:hover { transform: translateY(-1px); filter: brightness(1.06); }
	.tvb-btn svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
	.tvb-btn.solid svg { fill: currentColor; stroke: none; }
	.tvb-where { margin: 14px 0 0; font: 500 12px/1.5 var(--sans); color: var(--muted); }
	.tvb-where a { color: var(--fg2); text-decoration: underline; text-decoration-color: var(--line2); text-underline-offset: 3px; }
	.tvb-where a:hover { color: var(--fg); }

	@media (max-width: 1080px) { .tvb-grid { grid-template-columns: 1fr; } }
	@media (max-width: 760px) {
		.tvb-days { flex-basis: 100%; margin: 0 0 4px; }
		.tvb-t b { font-size: 26px; }
	}
	@media (prefers-reduced-motion: reduce) { .tvb-dot.on, .tvb-live i { animation: none; } }
</style>
