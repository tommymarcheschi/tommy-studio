<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — BMTV's recent episodes (cms.ts): the real
	   shows, newest first, each linking to its page on this site,
	   where it plays. `list` is the compact column beside the
	   player on the homepage; `grid` the cards on the BMTV page.
	   `skip` leaves out the newest when the player is already
	   showing it.
	   ============================================================ */
	import { EPISODE_LIST, episodeHref } from './cms';
	import { ytThumb, airedLabel, lengthLabel } from './bmtv';

	let { shape = 'list', limit = 4, skip = 0, dark = false }: { shape?: 'list' | 'grid'; limit?: number; skip?: number; dark?: boolean } = $props();
	const eps = $derived(EPISODE_LIST.slice(skip, skip + limit));
</script>

<ol class="be {shape}" class:dark>
	{#each eps as e (e.slug)}
		<li>
			<a href={episodeHref(e)}>
				<span class="be-pic">
					<img src={ytThumb(e.video)} alt="" loading="lazy" width="480" height="360" />
					<span class="be-len mono">{lengthLabel(e.secs)}</span>
					<span class="be-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
				</span>
				<span class="be-txt">
					<span class="be-when">{airedLabel(e.at)}</span>
					<span class="be-t"><span class="u">{e.title}</span></span>
				</span>
			</a>
		</li>
	{/each}
</ol>

<style>
	.be { --e-fg: var(--fg); --e-muted: var(--muted); --e-line: var(--line); --e-card: var(--bg2); list-style: none; margin: 0; padding: 0; }
	.be.dark { --e-fg: #f3eee5; --e-muted: #8a867f; --e-line: rgba(255,255,255,.1); --e-card: #111113; }
	.be a { color: var(--e-fg); text-decoration: none; }
	.be-pic { position: relative; display: block; aspect-ratio: 16 / 9; border-radius: 6px; overflow: hidden; background: var(--e-card); }
	.be-pic img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--ease); }
	.be a:hover .be-pic img { transform: scale(1.05); }
	.be-len { position: absolute; right: 6px; bottom: 6px; padding: 3px 5px; border-radius: 3px; background: rgba(0,0,0,.78); color: #fff; font-size: 10px; line-height: 1; }
	.be-play { position: absolute; left: 8px; bottom: 8px; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: #f7931a; opacity: 0; transform: scale(.8); transition: opacity .2s, transform .3s var(--ease); }
	.be-play svg { width: 11px; height: 11px; fill: #1a1206; margin-left: 2px; }
	.be a:hover .be-play { opacity: 1; transform: none; }
	.be-txt { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
	.be-when { font: 500 10.5px/1 var(--mono); color: var(--e-muted); text-transform: uppercase; letter-spacing: .04em; }
	.be-t { font: 500 16px/1.22 var(--serif); letter-spacing: -0.005em; }
	.be .u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease); }
	.be a:hover .u { background-size: 100% 1px; }

	/* the column beside the player */
	.list li + li { border-top: 1px solid var(--e-line); }
	.list a { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 14px; align-items: center; padding: 10px 0; }

	/* the BMTV page's cards */
	.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(22px, 2.6vw, 36px) clamp(16px, 2vw, 28px); }
	.grid a { display: flex; flex-direction: column; gap: 12px; }
	.grid .be-pic { border-radius: 8px; }
	.grid .be-len { font-size: 11px; padding: 4px 6px; right: 8px; bottom: 8px; }
	.grid .be-t { font-size: clamp(19px, 1.6vw, 23px); line-height: 1.18; }

	@media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
	@media (max-width: 560px) {
		.grid { grid-template-columns: 1fr; }
		.list a { grid-template-columns: 96px minmax(0, 1fr); }
	}
</style>
