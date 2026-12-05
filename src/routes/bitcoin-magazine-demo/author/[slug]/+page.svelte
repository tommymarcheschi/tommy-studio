<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — an author (concept demo).
	   Where a byline leads: who they are at the paper and everything
	   they have filed, newest first. Content: src/lib/bm/cms.ts.
	   The demo has no biographies, and does not invent any.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import ArticleList from '$lib/bm/ArticleList.svelte';
	import { MAG_PATH, sectionHref } from '$lib/data/bm-articles';

	let { data } = $props();
	const a = $derived(data.author);
	const n = $derived(data.articles.length);
</script>

<BmHead
	title="{a.name} — Bitcoin Magazine"
	description="{a.role ? `${a.role} at Bitcoin Magazine. ` : ''}Every article by {a.name}, newest first."
	image={data.articles[0]?.og}
/>

<BmShell kind="magazine" note="Sample bylines for a redesign proposal. Not real reporting.">
	{#key a.slug}
		<PageTitle eyebrow={a.desk ? 'Desk' : 'Author'} title={a.name} small>
			{#snippet sub()}
				{a.role ?? (a.desk ? 'A Bitcoin Magazine desk byline' : 'Bitcoin Magazine')}{#if a.beats.length}. Files to
					{#each a.beats.slice(0, 3) as b, i}{i ? (i === Math.min(a.beats.length, 3) - 1 ? ' and ' : ', ') : ''}<a href={sectionHref(b)}><span class="u">{b}</span></a>{/each}.{/if}
			{/snippet}
			{#snippet count()}<span class="mono">{n}</span> {n === 1 ? 'article' : 'articles'}{/snippet}
		</PageTitle>
		<ArticleList articles={data.articles} />
		<p class="all wrap"><a class="btn-ghost" href="{MAG_PATH}/authors">Everyone at the paper <span aria-hidden="true">→</span></a></p>
	{/key}
</BmShell>

<style>
	.all { padding-bottom: clamp(48px, 6vw, 88px); margin-top: calc(-1 * clamp(16px, 3vw, 48px)); }
</style>
