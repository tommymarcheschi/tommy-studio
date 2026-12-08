<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine TV (concept demo).
	   BMTV is one show, live every weekday at 9:30 AM ET (8:30 CT).
	   This page: the player (the live stream while it's on, the
	   latest episode otherwise), this week's five shows, each past
	   one linking to its episode, the sponsors, the clips and the
	   recent episodes. All real: the episodes and clips come from
	   Bitcoin Magazine's YouTube channel (data.ts, cms.ts).
	   ?bmtv=live or ?bmtv=off shows either state, for a demo.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import BmHead from '$lib/bm/BmHead.svelte';
	import { getLive } from '$lib/bm/live.svelte';
	import { longDate } from '$lib/bm/snapshot';
	import { EPISODE_LIST, episodeHref } from '$lib/bm/cms';
	import BmtvPlayer from '$lib/bm/BmtvPlayer.svelte';
	import BmtvPartners from '$lib/bm/BmtvPartners.svelte';
	import BmtvClips from '$lib/bm/BmtvClips.svelte';
	import BmtvEpisodes from '$lib/bm/BmtvEpisodes.svelte';
	import { BMTV_TIME, BMTV_TAGLINE, BMTV_WHERE, bmtvStatus, bmtvForce, untilLabel, icsHref } from '$lib/bm/bmtv';
	import { BMTV_PATH } from '$lib/data/bm-articles';
	import { page } from '$app/state';

	const live = getLive();
	const at = live.snap.now;
	const status = $derived(bmtvStatus(live.now, bmtvForce(page.url)));
	const ics = $derived(icsHref(at, page.url.origin + BMTV_PATH));

	// this week's shows, Monday to Friday, New York time (next week's, at the weekend)
	const DAY = 86_400_000;
	const nyDay = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
	const nyLabel = (ms: number) => new Date(ms).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/New_York' });
	const today = nyDay(at);
	const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Date(at).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/New_York' }));
	const monday = at + (dow === 0 ? 1 : dow === 6 ? 2 : 1 - dow) * DAY;
	const week = $derived(
		[0, 1, 2, 3, 4].map((i) => {
			const ms = monday + i * DAY;
			const day = nyDay(ms);
			const ep = EPISODE_LIST.find((e) => nyDay(e.at) === day);
			const isToday = day === today;
			const state: 'live' | 'aired' | 'later' = isToday && status.live ? 'live' : ep ? 'aired' : 'later';
			return { label: nyLabel(ms), isToday, ep, state };
		})
	);
	// the next show to come, marked in the week
	const nextIdx = $derived(status.live ? -1 : week.findIndex((d) => d.state === 'later'));
</script>

<BmHead
	title="BMTV — Bitcoin Magazine TV, Live Every Weekday at 9:30 AM ET"
	share="BMTV: live every weekday at 9:30 AM ET"
	description="{BMTV_TAGLINE} Live every weekday at 9:30 AM ET (8:30 CT). This week’s shows, clips and every recent episode."
	image="/b27/b25-ross.webp"
/>

<BmShell kind="magazine" on="BMTV" note="Real BMTV episodes and clips from Bitcoin Magazine’s YouTube channel. Partner logos are samples. Add ?bmtv=live or ?bmtv=off to see either state.">
	<header class="thead wrap">
		<p class="eyebrow">Bitcoin Magazine TV</p>
		<h1>BMTV</h1>
		<p class="sub"><span>Live every weekday at <b class="mono">{BMTV_TIME.et}</b> · <b class="mono">{BMTV_TIME.ct}</b></span><span class="count">{longDate(at)}</span></p>
	</header>

	<section class="now wrap" aria-label="BMTV, on air and this week">
		<BmtvPlayer live={status.live} forced={!!status.forced} link={false} />

		<div class="sched" id="schedule">
			<h2>This week</h2>
			<p class="next" role="status">
				{#if status.live}<span class="onair sm"><i></i>On air now</span> Live from the newsroom until about noon ET.{:else}Next live {status.when === 'Today' ? 'today' : status.when === 'Tomorrow' ? 'tomorrow' : status.when} at 9:30 ET, in <b class="mono">{untilLabel(status.inMin)}</b>.{/if}
			</p>
			<ol>
				{#each week as d, i}
					<li class:on={d.state === 'live'} class:today={d.isToday}>
						<span class="mono t">{d.label}</span>
						{#if d.state === 'live'}
							<span class="s-text"><b>BMTV, live now</b><span>9:30 AM ET · until about noon</span></span>
							<span class="onair sm"><i></i>Live</span>
						{:else if d.ep}
							<a class="s-text" href={episodeHref(d.ep)}><b class="u">{d.ep.title}</b><span>{d.isToday ? 'Today’s show · watch the replay' : 'Watch the episode'}</span></a>
							<span class="tag">Aired</span>
						{:else}
							<span class="s-text"><b>BMTV</b><span>9:30 AM ET · 8:30 AM CT</span></span>
							<span class="tag" class:nxt={i === nextIdx}>{i === nextIdx ? 'Next' : 'Upcoming'}</span>
						{/if}
					</li>
				{/each}
			</ol>
			<a class="cal" href={ics} download="bmtv-weekdays.ics">Add BMTV to your calendar <span aria-hidden="true">→</span></a>
			<p class="note">All times Eastern. Live on {BMTV_WHERE.map((w) => w.t).join(', ')}, and syndicated everywhere.</p>
		</div>
	</section>

	<section class="studio" aria-label="BMTV’s sponsors">
		<div class="wrap"><BmtvPartners /></div>
	</section>

	<section class="clips wrap" id="clips" aria-label="Clips">
		<BmtvClips heading="Clips from the show" />
	</section>

	<section class="eps wrap" id="episodes" aria-labelledby="ep-h">
		<div class="sec-head"><h2 id="ep-h">Recent episodes</h2><span class="count">{EPISODE_LIST.length} episodes · every weekday at 9:30 ET</span></div>
		<div class="ep-grid"><BmtvEpisodes shape="grid" limit={EPISODE_LIST.length} /></div>
	</section>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes blink { 50% { opacity: .25; } }
	h1, h2, p, ol { margin: 0; }
	ol { list-style: none; padding: 0; }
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
	.sched li .tag { font: 700 9px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); padding: 5px 6px 4px; border: 1px solid var(--line2); border-radius: 3px; white-space: nowrap; }
	.sched li .tag.nxt { color: var(--accent-text); border-color: var(--accent); }
	.sched li.today .t { color: var(--fg); font-weight: 600; }
	.sched a.s-text:hover b { color: var(--accent-text); }
	.sched .u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease), color .2s; }
	.sched a.s-text:hover .u { background-size: 100% 1px; }
	.clips { margin-top: clamp(40px, 5vw, 64px); }
	.eps { margin-top: clamp(48px, 6vw, 88px); padding-bottom: clamp(48px, 6vw, 88px); scroll-margin-top: 90px; }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--fg); }
	.ep-grid { margin-top: 24px; }

	@media (max-width: 760px) {
		.now { grid-template-columns: 1fr; }
	}
	@media (prefers-reduced-motion: reduce) { .thead *, .now > :global(.btp), .sched { animation: none; } .onair i { animation: none; } }
</style>
