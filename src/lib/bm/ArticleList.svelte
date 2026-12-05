<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a list of articles, one to a row: when it
	   was filed, its section, the headline, the byline and its
	   picture. The rows of a section front, for the other pages
	   that list articles (an author, a topic, search results).
	   Sits inside BmShell, whose tokens it uses.
	   ============================================================ */
	import ArticlePlate from './ArticlePlate.svelte';
	import { articleHref, whenLabel, type Article } from '$lib/data/bm-articles';
	import { getLive } from './live.svelte';

	let { articles, dek = false, empty = 'Nothing filed here yet.' }: { articles: Article[]; /** show each standfirst */ dek?: boolean; empty?: string } = $props();
	const now = getLive().snap.now;
</script>

{#if articles.length}
	<ol class="al wrap">
		{#each articles as a (a.slug)}
			<li>
				<a href={articleHref(a.title)}>
					<span class="when">{whenLabel(a, now)}</span>
					<span class="text">
						<span class="kick">
							{#if a.tag}<span class="tag">{a.tag}</span>{/if}
							<span class="cat">{a.cat}</span>
						</span>
						<span class="h"><span class="u">{a.title}</span></span>
						{#if dek}<span class="dek">{a.dek}</span>{/if}
						<span class="meta">By <b>{a.author}</b> · <span class="mono">{a.read}</span> min read</span>
					</span>
					<span class="img"><ArticlePlate {a} /></span>
				</a>
			</li>
		{/each}
	</ol>
{:else}
	<p class="none wrap">{empty}</p>
{/if}

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.al { border-top: 1px solid var(--fg); padding-bottom: clamp(48px, 6vw, 88px); animation: rise .9s var(--ease) both .5s; }
	.al a { display: grid; grid-template-columns: 92px minmax(0, 1fr) 132px; gap: clamp(14px, 2.4vw, 32px); align-items: center; padding: 22px 0; border-bottom: 1px solid var(--line); }
	.when { align-self: start; padding-top: 3px; font: 500 11.5px/1.2 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.text { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.cat { color: var(--accent-text); }
	.tag { background: var(--accent); color: var(--on-accent); padding: 4px 6px 3px; border-radius: 3px; letter-spacing: .1em; }
	.h { font: 500 clamp(21px, 2.1vw, 30px)/1.12 var(--serif); letter-spacing: -0.015em; overflow-wrap: anywhere; }
	.dek { font: 400 17px/1.45 var(--serif); color: var(--fg2); max-width: 68ch; }
	.meta { font: 500 12px/1.3 var(--sans); color: var(--muted); }
	.meta b { color: var(--fg); font-weight: 700; }
	.meta .mono { font-size: .95em; }
	.img { position: relative; display: block; aspect-ratio: 4 / 3; border-radius: 6px; overflow: hidden; background: var(--bg2); }
	.none { padding-top: 40px; padding-bottom: 96px; border-top: 1px solid var(--fg); font: 400 22px/1.3 var(--serif); color: var(--fg2); }
	@media (max-width: 760px) {
		.al a { grid-template-columns: minmax(0, 1fr) 84px; gap: 14px; align-items: start; padding: 18px 0; }
		.when { grid-column: 1 / -1; padding: 0; margin-bottom: -6px; }
		.img { aspect-ratio: 1; }
	}
</style>
