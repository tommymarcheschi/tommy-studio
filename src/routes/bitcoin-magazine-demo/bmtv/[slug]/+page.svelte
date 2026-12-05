<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine TV — one episode (concept demo).
	   Where an episode tile on BMTV leads: the player, which show it
	   is and when it aired, and more to watch. Nothing plays: the
	   player is a still, and says so. Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import { episodeHref } from '$lib/bm/cms';
	import { BMTV_PATH } from '$lib/data/bm-articles';
	import { getLive } from '$lib/bm/live.svelte';
	import { agoLabel, fullDate } from '$lib/bm/snapshot';

	let { data } = $props();
	const e = $derived(data.episode);
	const at = getLive().snap.now;
	const length = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`);
</script>

<BmHead title="{e.title} — {e.show} — BMTV" share={e.title} description="{e.show} on Bitcoin Magazine TV. {data.show?.note ?? ''}" image="/b27/b25-ross.webp" type="video.episode" />

<BmShell kind="magazine" on="BMTV" note="A still stands in for the video. Nothing here plays.">
	{#key e.slug}
		<article class="ep wrap">
			<div class="player">
				<img src="/b27/b25-ross.webp" alt="" width="750" height="938" fetchpriority="high" />
				<span class="scrim"></span>
				<span class="len mono">{length(e.mins)}</span>
				<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
			</div>
			<header>
				<p class="kick"><a class="cat" href="{BMTV_PATH}#episodes">{e.show}</a><span class="when">Aired {fullDate(at - e.ago * 60_000)}</span></p>
				<h1>{e.title}</h1>
				{#if data.show}<p class="dek">{data.show.title}: {data.show.note.toLowerCase()}. {data.show.time.includes(':') ? `Live weekdays at ${data.show.time} ET.` : `New every ${data.show.time}.`}</p>{/if}
				<p class="acts">
					<a class="btn-ghost" href={BMTV_PATH}><span aria-hidden="true">←</span> All of BMTV</a>
					<a class="btn-ghost" href="{BMTV_PATH}#schedule">Today’s schedule</a>
				</p>
			</header>
		</article>

		<section class="more wrap" aria-labelledby="more-h">
			<div class="sec-head"><h2 id="more-h">Watch next</h2><a href="{BMTV_PATH}#episodes">All episodes →</a></div>
			<ul>
				{#each data.more as m (m.slug)}
					<li>
						<a href={episodeHref(m)}>
							<span class="kick"><span class="cat">{m.show}</span><span class="when">{agoLabel(m.ago, at)} · {length(m.mins)}</span></span>
							<h3><span class="u">{m.title}</span></h3>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/key}
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	.ep { padding-top: clamp(24px, 4vw, 48px); }
	.player { position: relative; aspect-ratio: 16 / 9; max-width: 1120px; margin: 0 auto; border-radius: 10px; overflow: hidden; background: var(--bg2); color: #fff; animation: unveil 1.1s cubic-bezier(.7,0,.2,1) both .2s; }
	.player img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 10%; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35), transparent 40%, rgba(0,0,0,.5)); }
	.len { position: absolute; right: 16px; bottom: 16px; padding: 5px 8px; border-radius: 4px; background: rgba(0,0,0,.7); font-size: 11.5px; }
	.play { position: absolute; inset: 0; margin: auto; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--on-accent); }
	.play svg { width: 34px; height: 34px; fill: currentColor; margin-left: 4px; }
	header { max-width: 920px; margin: clamp(24px, 3vw, 40px) auto 0; animation: rise .9s var(--ease) both .6s; }
	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.cat { color: var(--accent-text); }
	.when { font: 500 11.5px/1.2 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); }
	h1 { font: 500 clamp(32px, 4.6vw, 62px)/1.03 var(--serif); letter-spacing: -0.028em; text-wrap: balance; margin-top: 16px; overflow-wrap: anywhere; }
	.dek { font: 400 clamp(18px, 1.6vw, 22px)/1.45 var(--serif); color: var(--fg2); margin-top: 16px; }
	.acts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
	.more { margin-top: clamp(48px, 6vw, 88px); padding-bottom: clamp(48px, 6vw, 88px); }
	.more ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: clamp(24px, 4vw, 56px); }
	.more li a { display: flex; flex-direction: column; gap: 12px; padding: 22px 0; border-bottom: 1px solid var(--line); height: 100%; }
	.more h3 { font: 500 clamp(21px, 2vw, 27px)/1.15 var(--serif); letter-spacing: -0.012em; }
	@media (max-width: 760px) { .ep { padding-left: 0; padding-right: 0; } .player { border-radius: 0; } header { padding: 0 var(--gut); } .more ul { grid-template-columns: 1fr; } .play { width: 60px; height: 60px; } }
</style>
