<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — BMTV's clips: the short vertical cuts from
	   the shows (cms.ts, from the channel's Shorts). A row of cards
	   that scrolls sideways; a card opens the clip here, in a player
	   over the page, with sound (the tap is the reader asking for
	   it), and steps to the next one. Escape, the close button or a
	   click outside closes it and stops the video.
	   `dark` for the BMTV studio band, which is dark in both themes.
	   ============================================================ */
	import { CLIP_LIST } from './cms';
	import { ytThumb, ytWatch, airedLabel, BMTV_SHORTS } from './bmtv';

	let { dark = false, heading = 'Clips from the show' }: { dark?: boolean; heading?: string } = $props();

	const clips = CLIP_LIST;
	let dlg = $state<HTMLDialogElement | null>(null);
	let at = $state<number | null>(null);
	const cur = $derived(at === null ? null : clips[at]);

	function open(i: number) {
		at = i;
		dlg?.showModal();
	}
	function close() { dlg?.close(); }
	const step = (d: number) => { if (at !== null) at = (at + d + clips.length) % clips.length; };
	function key(e: KeyboardEvent) {
		if (e.key === 'ArrowRight') step(1);
		if (e.key === 'ArrowLeft') step(-1);
	}
</script>

<div class="bc" class:dark>
	<div class="bc-head">
		<h3>{heading}</h3>
		<a href={BMTV_SHORTS} target="_blank" rel="noopener">All clips on YouTube <span aria-hidden="true">↗</span></a>
	</div>
	<ul class="bc-row">
		{#each clips as c, i (c.video)}
			<li>
				<button type="button" class="clip" onclick={() => open(i)} aria-label="Play clip: {c.title}{c.who ? `, ${c.who}` : ''}">
					<span class="clip-pic">
						<img src={ytThumb(c.video)} alt="" loading="lazy" width="480" height="360" />
						<span class="clip-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
					</span>
					<span class="clip-txt">
						<span class="clip-t">{c.title}</span>
						<span class="clip-m">{c.who ? `${c.who} · ` : ''}{airedLabel(c.at)}</span>
					</span>
				</button>
			</li>
		{/each}
	</ul>
</div>

<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dlg} class="bc-dlg" aria-label="BMTV clip" onclose={() => (at = null)} onclick={(e) => { if (e.target === dlg) close(); }} onkeydown={key}>
	{#if cur}
		<div class="dlg-in">
			<div class="dlg-video">
				{#key cur.video}
					<iframe
						src="https://www.youtube-nocookie.com/embed/{cur.video}?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist={cur.video}"
						title="BMTV clip: {cur.title}"
						allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
						referrerpolicy="strict-origin-when-cross-origin"
					></iframe>
				{/key}
			</div>
			<div class="dlg-side">
				<p class="dlg-k">BMTV clip · {airedLabel(cur.at)}</p>
				<p class="dlg-t">{cur.title}</p>
				{#if cur.who}<p class="dlg-who">{cur.who}</p>{/if}
				<div class="dlg-nav">
					<button type="button" onclick={() => step(-1)} aria-label="Previous clip">←</button>
					<span class="mono">{(at ?? 0) + 1} / {clips.length}</span>
					<button type="button" onclick={() => step(1)} aria-label="Next clip">→</button>
				</div>
				<a class="dlg-yt" href={ytWatch(cur.video)} target="_blank" rel="noopener">Open on YouTube ↗</a>
			</div>
			<button class="dlg-x" type="button" onclick={close} aria-label="Close the clip">×</button>
		</div>
	{/if}
</dialog>

<style>
	.bc { --c-fg: var(--fg); --c-fg2: var(--fg2); --c-muted: var(--muted); --c-line: var(--line); --c-card: var(--bg2); }
	.bc.dark { --c-fg: #f3eee5; --c-fg2: #b8b3aa; --c-muted: #8a867f; --c-line: rgba(255,255,255,.12); --c-card: #111113; }
	.bc-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
	.bc-head h3 { margin: 0; font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #f7931a; }
	.bc-head a { font: 600 12px/1 var(--sans); color: var(--c-fg2); text-decoration: underline; text-decoration-color: var(--c-line); text-underline-offset: 3px; }
	.bc-head a:hover { color: var(--c-fg); }

	.bc-row { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; }
	.clip { display: flex; flex-direction: column; gap: 10px; width: 100%; padding: 0; border: 0; background: none; color: var(--c-fg); cursor: pointer; text-align: left; }
	.clip-pic { position: relative; display: block; aspect-ratio: 9 / 16; border-radius: 10px; overflow: hidden; background: var(--c-card); }
	.clip-pic img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--ease); }
	.clip:hover .clip-pic img { transform: scale(1.05); }
	.clip-play { position: absolute; top: 10px; left: 10px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: rgba(10,10,11,.6); border: 1px solid rgba(255,255,255,.25); backdrop-filter: blur(6px); transition: background-color .2s, border-color .2s; }
	.clip-play svg { width: 13px; height: 13px; fill: #fff; margin-left: 2px; }
	.clip:hover .clip-play { background: #f7931a; border-color: #f7931a; }
	.clip:hover .clip-play svg { fill: #1a1206; }
	.clip-txt { display: flex; flex-direction: column; gap: 5px; }
	.clip-t { font: 500 16px/1.22 var(--serif); letter-spacing: -0.005em; display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
	.clip:hover .clip-t { color: #f7931a; }
	.clip-m { font: 500 10.5px/1.35 var(--mono); color: var(--c-muted); }

	/* the clip, over the page */
	.bc-dlg { padding: 0; border: 0; background: transparent; max-width: min(860px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); overflow: visible; color: #f3eee5; }
	.bc-dlg::backdrop { background: rgba(5, 5, 6, .82); backdrop-filter: blur(6px); }
	.dlg-in { position: relative; display: grid; grid-template-columns: auto minmax(220px, 300px); gap: 24px; align-items: end; padding: 18px; border-radius: 14px; background: #0c0c0d; border: 1px solid rgba(255,255,255,.12); }
	.dlg-video { height: min(76dvh, 680px); aspect-ratio: 9 / 16; border-radius: 10px; overflow: hidden; background: #000; }
	.dlg-video iframe { width: 100%; height: 100%; border: 0; display: block; }
	.dlg-side { display: flex; flex-direction: column; gap: 10px; padding-bottom: 6px; }
	.dlg-k { margin: 0; font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #f7931a; }
	.dlg-t { margin: 0; font: 500 26px/1.12 var(--serif); letter-spacing: -0.015em; }
	.dlg-who { margin: 0; font: 500 13px/1.4 var(--sans); color: #b8b3aa; }
	.dlg-nav { display: flex; align-items: center; gap: 12px; margin-top: 8px; font: 500 12px/1 var(--mono); color: #8a867f; }
	.dlg-nav button { width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(255,255,255,.25); background: none; color: #f3eee5; font: 600 16px/1 var(--sans); cursor: pointer; }
	.dlg-nav button:hover { border-color: #f7931a; color: #f7931a; }
	.dlg-yt { font: 600 12px/1 var(--sans); color: #b8b3aa; text-decoration: underline; text-underline-offset: 3px; }
	.dlg-x { position: absolute; top: -14px; right: -14px; width: 40px; height: 40px; border-radius: 50%; border: 0; background: #f7931a; color: #1a1206; font: 700 22px/1 var(--sans); cursor: pointer; }

	@media (max-width: 1000px) {
		.bc-row { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(150px, 30%); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
		.bc-row::-webkit-scrollbar { display: none; }
		.bc-row li { scroll-snap-align: start; }
	}
	@media (max-width: 640px) {
		.bc-row { grid-auto-columns: 44%; }
		.dlg-in { grid-template-columns: 1fr; gap: 14px; padding: 12px; }
		.dlg-video { height: min(62dvh, calc((100vw - 48px) * 16 / 9)); margin: 0 auto; }
		.dlg-t { font-size: 20px; }
		.dlg-x { top: -10px; right: -6px; }
	}
</style>
