<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine TV (concept demo).
	   Where every "Watch BMTV" and "Full schedule" on the homepage
	   leads: what is on air, the day's schedule and recent episodes,
	   each of which opens its own page (bmtv/[slug]).
	   Built from the same programme data as the homepage block
	   (shows and episodes in src/lib/bm/data.ts). Nothing plays:
	   the player is a still, and says so.
	   An episode's tile is set in type, not a photograph: the show's
	   name, large, on the show's own tint.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import BmHead from '$lib/bm/BmHead.svelte';
	import { shows, episodes } from '$lib/bm/data';
	import { getLive } from '$lib/bm/live.svelte';
	import { agoLabel, longDate } from '$lib/bm/snapshot';
	import { episodeHref } from '$lib/bm/cms';
	import BmtvPlayer from '$lib/bm/BmtvPlayer.svelte';
	import BmtvPartners from '$lib/bm/BmtvPartners.svelte';
	import { BMTV_TIME, bmtvStatus, untilLabel, icsHref } from '$lib/bm/bmtv';
	import { BMTV_PATH } from '$lib/data/bm-articles';
	import { page } from '$app/state';

	const live = getLive();
	const at = live.snap.now;
	const onAir = shows.find((s) => s.live) ?? shows[0];
	const status = $derived(bmtvStatus(live.now));
	const ics = $derived(icsHref(at, page.url.origin + BMTV_PATH));
	// each show keeps one tint across the grid
	const tint = (show: string) => Math.max(0, shows.findIndex((s) => s.title === show));
	const length = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`);
</script>

<BmHead
	title="BMTV — Bitcoin Magazine TV, Live Every Weekday"
	share="Bitcoin Magazine TV"
	description="Markets, macro and the builders, streamed live every weekday. Today’s schedule and recent episodes from Bitcoin Magazine TV."
	image="/b27/b25-ross.webp"
/>

<BmShell kind="magazine" on="BMTV" note="The player shows a recent BMTV episode from Bitcoin Magazine’s YouTube channel. Partner logos are samples.">
	<header class="thead wrap">
		<p class="eyebrow">Bitcoin Magazine TV</p>
		<h1>BMTV</h1>
		<p class="sub"><span>Live every weekday at <b class="mono">{BMTV_TIME.et}</b> · <b class="mono">{BMTV_TIME.ct}</b></span><span class="count">{longDate(at)}</span></p>
	</header>

	<section class="now wrap" aria-label="BMTV, on air and up next">
		<BmtvPlayer live={status.live} show={status.live ? onAir.title : 'BMTV'} meta={status.live ? `${onAir.time} ET · ${onAir.note}` : 'The latest episode'} link={false} />

		<div class="sched" id="schedule">
			<h2>Today’s schedule</h2>
			<p class="next" role="status">
				{#if status.live}<span class="onair sm"><i></i>On air now</span>{:else}Next show {status.when === 'Today' ? 'today' : status.when === 'Tomorrow' ? 'tomorrow' : status.when} at 9:30 ET, in <b class="mono">{untilLabel(status.inMin)}</b>.{/if}
			</p>
			<ol>
				{#each shows as sh}
					<li class:on={sh.live && status.live}>
						<span class="mono t">{sh.time}</span>
						<span class="s-text"><b>{sh.title}</b><span>{sh.note}</span></span>
						{#if sh.live && status.live}<span class="onair sm"><i></i>Now</span>{/if}
					</li>
				{/each}
			</ol>
			<a class="cal" href={ics} download="bmtv-weekdays.ics">Add BMTV to your calendar <span aria-hidden="true">→</span></a>
			<p class="note">All times Eastern. Streamed on X, YouTube and Rumble, and syndicated everywhere.</p>
		</div>
	</section>

	<section class="studio" aria-label="BMTV’s sponsors">
		<div class="wrap"><BmtvPartners /></div>
	</section>

	<section class="eps wrap" id="episodes" aria-labelledby="ep-h">
		<div class="sec-head"><h2 id="ep-h">Recent episodes</h2><span class="count">{episodes.length} episodes</span></div>
		<ul class="grid">
			{#each episodes as e}
				<li><a class="ep" href={episodeHref(e)}>
					<span class="tile t{tint(e.show)}" aria-hidden="true">
						<span class="tile-show">{e.show}</span>
						<span class="tile-len mono">{length(e.mins)}</span>
						<span class="tile-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
					</span>
					<span class="kick"><span class="cat">{e.show}</span><span class="when">{agoLabel(e.ago, at)}</span></span>
					<h3><span class="u">{e.title}</span></h3>
				</a></li>
			{/each}
		</ul>
	</section>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes blink { 50% { opacity: .25; } }
	h1, h2, h3, p, ol, ul { margin: 0; }
	ol, ul { list-style: none; padding: 0; }
	.mono { font-family: var(--mono); }

	.thead { padding-top: clamp(32px, 5vw, 64px); }
	.thead .eyebrow { animation: rise .7s var(--ease) both .15s; }
	h1 { font: 500 clamp(56px, 10vw, 140px)/.92 var(--serif); letter-spacing: -0.04em; margin-top: 12px; animation: rise .9s var(--ease) both .25s; }
	.sub { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 24px; margin-top: 18px; font: 400 clamp(19px, 1.8vw, 24px)/1.35 var(--serif); color: var(--fg2); animation: rise .8s var(--ease) both .4s; }
	.count { font: 500 12.5px/1 var(--sans); color: var(--muted); white-space: nowrap; }

	.onair { display: inline-flex; align-items: center; gap: 7px; padding: 6px 9px 5px; border-radius: 4px; background: var(--down); color: #fff; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.onair i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; animation: blink 1.6s ease-in-out infinite; }
	.onair.sm { background: none; color: var(--down); padding: 0; }

	.now { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: start; margin-top: clamp(24px, 3vw, 40px); padding-top: clamp(20px, 2.6vw, 32px); border-top: 1px solid var(--fg); }
	.now > :global(.btp) { animation: unveil 1.1s cubic-bezier(.7,0,.2,1) both .45s; }
	.sub b { font-weight: 500; font-size: .82em; color: var(--fg); }
	.next { margin-top: 10px; font: 500 13.5px/1.5 var(--sans); color: var(--fg2); }
	.next b { color: var(--fg); }
	.cal { display: inline-block; margin-top: 16px; font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); }
	.cal:hover { text-decoration: underline; text-underline-offset: 4px; }
	/* the sponsors' strip: the studio's dark in Ink and Paper, as on the homepage */
	.studio { margin-top: clamp(40px, 5vw, 64px); padding: 4px 0 28px; background: #070708; }

	.sched { animation: rise .9s var(--ease) both .7s; scroll-margin-top: 90px; }
	.sched h2, .sec-head h2 { font: 500 clamp(26px, 2.6vw, 34px)/1.05 var(--serif); letter-spacing: -0.015em; }
	.sched ol { margin-top: 14px; border-top: 1px solid var(--line); }
	.sched li { display: grid; grid-template-columns: 84px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--line); }
	.sched .t { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
	.sched li.on .t { color: var(--accent-text); }
	.s-text { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
	.s-text b { font: 500 21px/1.1 var(--serif); }
	.s-text span { font: 500 12.5px/1.35 var(--sans); color: var(--fg2); }
	.note { margin-top: 14px; font: 500 11.5px/1.5 var(--mono); color: var(--muted); }

	.studio :global(.bp) { border-top: 0; }
	.eps { margin-top: clamp(48px, 6vw, 88px); padding-bottom: clamp(48px, 6vw, 88px); scroll-margin-top: 90px; }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--fg); }
	.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(20px, 2.4vw, 32px) clamp(16px, 2vw, 28px); margin-top: 24px; }
	.ep { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
	.tile { position: relative; display: block; aspect-ratio: 16 / 9; border-radius: 8px; overflow: hidden; background: var(--bg2); border: 1px solid var(--line); }
	.tile.t0 { background: color-mix(in srgb, var(--accent) 22%, var(--bg2)); }
	.tile.t1 { background: color-mix(in srgb, var(--up) 16%, var(--bg2)); }
	.tile.t2 { background: color-mix(in srgb, var(--down) 16%, var(--bg2)); }
	.tile.t3 { background: color-mix(in srgb, var(--fg) 12%, var(--bg2)); }
	.tile-show { position: absolute; left: 14px; right: 14px; bottom: 12px; font: 500 clamp(22px, 2.2vw, 30px)/.98 var(--serif); letter-spacing: -0.02em; color: var(--fg); }
	.tile-len { position: absolute; top: 12px; right: 12px; padding: 4px 6px; border-radius: 4px; background: var(--bg); color: var(--fg2); font-size: 10.5px; }
	.tile-play { position: absolute; top: 12px; left: 12px; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--fg); color: var(--bg); }
	.tile-play svg { width: 13px; height: 13px; fill: currentColor; margin-left: 1px; }
	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.cat { color: var(--accent-text); }
	.when { font: 500 11.5px/1.2 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); white-space: nowrap; }
	h3 { font: 500 clamp(19px, 1.6vw, 22px)/1.18 var(--serif); letter-spacing: -0.01em; overflow-wrap: anywhere; }

	@media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	@media (max-width: 760px) {
		.now { grid-template-columns: 1fr; }
	}
	@media (max-width: 460px) { .grid { grid-template-columns: 1fr; } }
	@media (prefers-reduced-motion: reduce) { .thead *, .now > :global(.btp), .sched { animation: none; } .onair i { animation: none; } }
</style>
