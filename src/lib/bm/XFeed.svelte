<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — "On X": @BitcoinMagazine's newest posts,
	   set in the paper's own type rather than X's embed, so the
	   account reads as part of the front page. Each post's card
	   opens the story on this site; the post itself, the handle
	   and Follow go to X. The row scrolls sideways on a phone.
	   Posts come from x.svelte.ts: the samples, with anything sent
	   from the admin's "Post to X" at the front.
	   ============================================================ */
	import { onMount } from 'svelte';
	import { xFeed, compact, X_URL, X_HANDLE, X_FOLLOWERS, X_BIO, type XPost } from './x.svelte';
	import { getLive } from './live.svelte';
	import { bmtvStatus, sinceLastShow } from './bmtv';

	let { limit = 4 }: { limit?: number } = $props();
	const live = getLive();
	onMount(() => xFeed.load());

	// the BMTV post went out when this morning's show went live; its Live tag only while the show is on
	const onAir = $derived(bmtvStatus(live.snap.now).live);
	const age = (p: XPost) => (p.at ? (live.now - p.at) / 60_000 : p.live ? sinceLastShow(live.snap.now) : p.ago);
	const posts = $derived([...xFeed.all].sort((a, b) => age(a) - age(b)).slice(0, limit));
	function when(p: XPost) {
		const min = age(p);
		if (min < 1) return 'now';
		if (min < 60) return `${Math.floor(min)}m`;
		if (min < 1440) return `${Math.floor(min / 60)}h`;
		return new Date(live.snap.now - min * 60_000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
	}
</script>

{#snippet xMark()}
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58l11.09 14.47Z" /></svg>
{/snippet}

<section class="xf" id="x" aria-labelledby="xf-h">
	<div class="xf-head">
		<div class="xf-id">
			<h2 id="xf-h"><span class="xf-x">{@render xMark()}</span>On X</h2>
			<p>{X_BIO} The stories in this paper, as they break, to <b>{X_FOLLOWERS}</b> followers.</p>
		</div>
		<a class="xf-follow" href={X_URL} target="_blank" rel="noopener">Follow @{X_HANDLE} <span aria-hidden="true">↗</span></a>
	</div>

	<ol class="xf-row">
		{#each posts as p (p.id)}
			<li class="xp" class:mine={p.mine}>
				<div class="xp-top">
					<img class="xp-av" src="/bm-app/icon.svg" alt="" width="36" height="36" />
					<span class="xp-who"><b>Bitcoin Magazine</b><span>@{X_HANDLE} · <time>{when(p)}</time></span></span>
					<a class="xp-x" href={X_URL} target="_blank" rel="noopener" aria-label="Open @{X_HANDLE} on X">{@render xMark()}</a>
				</div>
				<p class="xp-text">{#if p.live && onAir}<span class="xp-live"><i></i>Live</span>{/if}{p.text}</p>
				{#if p.card}
					<a class="xp-card" href={p.card.href}>
						{#if p.card.img}<span class="xp-img"><img src={p.card.img} alt="" loading="lazy" width="600" height="338" /></span>{/if}
						<span class="xp-ct"><span class="xp-dom">{p.card.label ?? 'bitcoinmagazine.com'}</span><span class="xp-title">{p.card.title}</span></span>
					</a>
				{/if}
				<p class="xp-stats" aria-label="{compact(p.replies)} replies, {compact(p.reposts)} reposts, {compact(p.likes)} likes, {compact(p.views)} views">
					{#if p.mine}
						<span class="xp-sent">Sent from the newsroom admin</span>
					{:else}
						<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>{compact(p.replies)}</span>
						<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11v6M17 17H6v-6M15 4l3 3-3 3M9 20l-3-3 3-3" /></svg>{compact(p.reposts)}</span>
						<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>{compact(p.likes)}</span>
						<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M10 20V5M15 20v-7M20 20V9" /></svg>{compact(p.views)}</span>
					{/if}
				</p>
			</li>
		{/each}
	</ol>
</section>

<style>
	.xf { scroll-margin-top: 80px; }
	.xf-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid var(--fg); }
	.xf-id { display: flex; flex-direction: column; gap: 10px; }
	.xf-id h2 { display: flex; align-items: center; gap: 12px; margin: 0; font: 500 clamp(34px, 3.4vw, 48px)/1 var(--serif); letter-spacing: -0.02em; }
	.xf-x { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 9px; background: var(--fg); color: var(--bg); }
	.xf-x svg { width: 20px; height: 20px; fill: currentColor; }
	.xf-id p { margin: 0; font: 400 15px/1.5 var(--sans); color: var(--fg2); max-width: 62ch; }
	.xf-id p b { color: var(--fg); font-weight: 700; }
	.xf-follow { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 18px; border-radius: 999px; background: var(--fg); color: var(--bg) !important; font: 700 12.5px/1 var(--sans); white-space: nowrap; transition: transform .2s; }
	.xf-follow:hover { transform: translateY(-1px); }

	.xf-row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
	.xp { display: flex; flex-direction: column; gap: 12px; padding: 22px 22px 20px; border-left: 1px solid var(--line); min-width: 0; }
	.xp:first-child { padding-left: 0; border-left: 0; }
	.xp:last-child { padding-right: 0; }
	.xp.mine { background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%); }
	.xp-top { display: flex; align-items: center; gap: 10px; }
	.xp-av { width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); display: block; }
	.xp-who { display: flex; flex-direction: column; gap: 3px; min-width: 0; font: 500 11.5px/1.2 var(--sans); color: var(--muted); }
	.xp-who b { font-weight: 700; color: var(--fg); font-size: 13px; }
	.xp-who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.xp-x { margin-left: auto; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; color: var(--muted); transition: color .2s, background-color .2s; }
	.xp-x:hover { color: var(--fg); background: var(--chip); }
	.xp-x svg { width: 14px; height: 14px; fill: currentColor; }
	.xp-text { margin: 0; font: 400 17px/1.4 var(--serif); color: var(--fg); overflow-wrap: anywhere; }
	.xp-live { display: inline-flex; align-items: center; gap: 6px; margin-right: 8px; color: var(--down); font: 800 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; vertical-align: 2px; }
	.xp-live i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
	.xp-card { display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--line); border-radius: 10px; background: var(--card); transition: border-color .2s; }
	.xp-card:hover { border-color: var(--accent); }
	.xp-img { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--bg2); }
	.xp-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--ease); }
	.xp-card:hover .xp-img img { transform: scale(1.04); }
	.xp-ct { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px 12px; }
	.xp-dom { font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.xp-title { font: 600 13px/1.3 var(--sans); color: var(--fg); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
	.xp-stats { display: flex; justify-content: space-between; gap: 8px; margin: auto 0 0; padding-top: 4px; font: 500 11px/1 var(--mono); color: var(--muted); }
	.xp-stats span { display: inline-flex; align-items: center; gap: 5px; }
	.xp-stats svg { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
	.xp-sent { color: var(--accent-text); font-family: var(--sans); font-weight: 700; }

	/* narrower: a row of cards that scrolls sideways, edge to edge */
	@media (max-width: 1080px) {
		.xf-row { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(280px, 42%); gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 var(--gut); scrollbar-width: none; margin: 18px calc(var(--gut) * -1) 0; padding: 0 var(--gut); }
		.xf-row::-webkit-scrollbar { display: none; }
		.xp, .xp:first-child, .xp:last-child { scroll-snap-align: start; padding: 16px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); }
	}
	@media (max-width: 640px) { .xf-row { grid-auto-columns: 84%; } }
</style>
