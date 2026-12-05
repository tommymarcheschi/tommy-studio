<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a topic (concept demo).
	   A subject that runs across sections: every article on it,
	   whichever desk filed it, newest first. Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import ArticleList from '$lib/bm/ArticleList.svelte';
	import TopicChips from '$lib/bm/TopicChips.svelte';

	let { data } = $props();
	const t = $derived(data.topic);
	const n = $derived(data.articles.length);
</script>

<BmHead title="{t.name} — Bitcoin Magazine" description="{t.blurb}. Every Bitcoin Magazine article on {t.name}." image={data.articles[0]?.og} />

<BmShell kind="magazine" note="Sample articles for a redesign proposal. Not real reporting.">
	{#key t.slug}
		<PageTitle eyebrow="Topic" title={t.name} small={t.name.length > 12}>
			{#snippet sub()}{t.blurb}.{/snippet}
			{#snippet count()}<span class="mono">{n}</span> {n === 1 ? 'article' : 'articles'}{/snippet}
		</PageTitle>
		<div class="chips wrap"><TopicChips topics={data.topics} on={t.slug} /></div>
		<ArticleList articles={data.articles} dek />
	{/key}
</BmShell>

<style>
	.chips { padding-bottom: 20px; }
</style>
