<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine TV — one episode (concept demo).
	   Where an episode link leads: the full show, playing here
	   (the real episode, from Bitcoin Magazine's YouTube channel),
	   when it aired and how long it runs, then more episodes and
	   the clips. Nothing plays until asked, and then with sound.
	   Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import CashApp from '$lib/bm/CashApp.svelte';
	import BmtvClips from '$lib/bm/BmtvClips.svelte';
	import { episodeHref } from '$lib/bm/cms';
	import { BMTV_PATH } from '$lib/data/bm-articles';
	import { BMTV_TIME, BMTV_TAGLINE, ytThumb, ytWatch, lengthLabel } from '$lib/bm/bmtv';
	import { fullDate } from '$lib/bm/snapshot';

	let { data } = $props();
	const e = $derived(data.episode);
	let playing = $state<string | null>(null);
	const aired = (ms: number) => new Date(ms).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
</script>

<BmHead title="{e.title} — BMTV" share={e.title} description="BMTV, {fullDate(e.at)}. {BMTV_TAGLINE}" image={ytThumb(e.video)} type="video.episode" />

<BmShell kind="magazine" on="BMTV" note="A real BMTV episode, played from Bitcoin Magazine’s YouTube channel.">
	{#key e.slug}
		<article class="ep wrap">
			<div class="player">
				{#if playing === e.video}
					<iframe
						src="https://www.youtube-nocookie.com/embed/{e.video}?autoplay=1&playsinline=1&rel=0&modestbranding=1"
						title="BMTV: {e.title}"
						allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
						referrerpolicy="strict-origin-when-cross-origin"
						allowfullscreen
					></iframe>
				{:else}
					<button class="poster" type="button" onclick={() => (playing = e.video)} aria-label="Play the episode: {e.title}">
						<img src={ytThumb(e.video)} alt="" width="480" height="360" fetchpriority="high" />
						<span class="scrim"></span>
						<span class="len mono">{lengthLabel(e.secs)}</span>
						<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
						<span class="bug"><CashApp label="Presented by" light /></span>
					</button>
				{/if}
			</div>
			<header>
				<p class="kick"><a class="cat" href="{BMTV_PATH}#episodes">BMTV</a><span class="when">Aired live {aired(e.at)} · {lengthLabel(e.secs)}</span></p>
				<h1>{e.title}</h1>
				<p class="dek">{BMTV_TAGLINE} Live every weekday at {BMTV_TIME.et} ({BMTV_TIME.ct}).</p>
				<p class="acts">
					<a class="btn-ghost" href={BMTV_PATH}><span aria-hidden="true">←</span> All of BMTV</a>
					<a class="btn-ghost" href="{BMTV_PATH}#schedule">This week’s shows</a>
					<a class="btn-ghost" href={ytWatch(e.video)} target="_blank" rel="noopener">Watch on YouTube ↗</a>
				</p>
			</header>
		</article>

		<section class="more wrap" aria-labelledby="more-h">
			<div class="sec-head"><h2 id="more-h">More episodes</h2><a href="{BMTV_PATH}#episodes">All episodes →</a></div>
			<ul>
				{#each data.more as m (m.slug)}
					<li>
						<a href={episodeHref(m)}>
							<span class="thumb"><img src={ytThumb(m.video)} alt="" loading="lazy" width="480" height="360" /><span class="mono">{lengthLabel(m.secs)}</span></span>
							<span class="m-txt">
								<span class="when">{fullDate(m.at)}</span>
								<h3><span class="u">{m.title}</span></h3>
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>

		<section class="clipwrap wrap" aria-label="Clips"><BmtvClips /></section>
	{/key}
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	.ep { padding-top: clamp(24px, 4vw, 48px); }
	.player { position: relative; aspect-ratio: 16 / 9; max-width: 1120px; margin: 0 auto; border-radius: 10px; overflow: hidden; background: #070708; color: #fff; animation: unveil 1.1s cubic-bezier(.7,0,.2,1) both .2s; }
	.player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
	.poster { position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
	.poster img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35), transparent 40%, rgba(0,0,0,.5)); }
	.len { position: absolute; right: 16px; bottom: 16px; padding: 5px 8px; border-radius: 4px; background: rgba(0,0,0,.75); font-size: 11.5px; }
	.play { position: absolute; inset: 0; margin: auto; width: 84px; height: 84px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--on-accent); transition: transform .35s cubic-bezier(.3,1.5,.5,1); }
	.poster:hover .play { transform: scale(1.08); }
	.play svg { width: 34px; height: 34px; fill: currentColor; margin-left: 4px; }
	.bug { position: absolute; top: 14px; right: 16px; padding: 7px 10px; border-radius: 6px; background: rgba(10,10,11,.6); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,.12); }
	header { max-width: 920px; margin: clamp(24px, 3vw, 40px) auto 0; animation: rise .9s var(--ease) both .6s; }
	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.cat { color: var(--accent-text); }
	.when { font: 500 11.5px/1.2 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); }
	h1 { font: 500 clamp(32px, 4.6vw, 62px)/1.03 var(--serif); letter-spacing: -0.028em; text-wrap: balance; margin-top: 16px; overflow-wrap: anywhere; }
	.dek { font: 400 clamp(18px, 1.6vw, 22px)/1.45 var(--serif); color: var(--fg2); margin-top: 16px; }
	.acts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
	.more { margin-top: clamp(48px, 6vw, 88px); }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding-bottom: 14px; border-bottom: 1px solid var(--fg); }
	.sec-head h2 { margin: 0; font: 500 clamp(26px, 2.6vw, 34px)/1.05 var(--serif); letter-spacing: -0.015em; }
	.sec-head a { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); }
	.more ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: clamp(24px, 4vw, 56px); }
	.more li a { display: grid; grid-template-columns: 168px minmax(0, 1fr); gap: 18px; align-items: center; padding: 18px 0; border-bottom: 1px solid var(--line); height: 100%; }
	.thumb { position: relative; display: block; aspect-ratio: 16 / 9; border-radius: 6px; overflow: hidden; background: var(--bg2); }
	.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.thumb .mono { position: absolute; right: 6px; bottom: 6px; padding: 3px 5px; border-radius: 3px; background: rgba(0,0,0,.78); color: #fff; font-size: 10px; }
	.m-txt { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.more h3 { margin: 0; font: 500 clamp(19px, 1.7vw, 23px)/1.18 var(--serif); letter-spacing: -0.012em; }
	.clipwrap { margin-top: clamp(40px, 5vw, 64px); padding-bottom: clamp(48px, 6vw, 88px); }
	@media (max-width: 760px) {
		.ep { padding-left: 0; padding-right: 0; }
		.player { border-radius: 0; }
		header { padding: 0 var(--gut); }
		.more ul { grid-template-columns: 1fr; }
		.more li a { grid-template-columns: 120px minmax(0, 1fr); gap: 14px; }
		.play { width: 60px; height: 60px; }
		.bug :global(.ca-by) { display: none; }
	}
	@media (prefers-reduced-motion: reduce) { .player, header { animation: none; } }
</style>
