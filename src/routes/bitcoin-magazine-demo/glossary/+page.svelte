<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the glossary (concept demo).
	   The words the paper keeps using, each in one sentence, with
	   the chapter of Bitcoin's anatomy that explains it properly.
	   Every term has its own address (#utxo) so an article can link
	   straight to it. Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { MAG_PATH } from '$lib/data/bm-articles';

	let { data } = $props();
</script>

<BmHead title="Glossary — Bitcoin Magazine" description="Bitcoin’s vocabulary in plain English: sats, vB, UTXOs, the mempool and the rest, each in one sentence." />

<BmShell kind="magazine" on="Learn" note="A first set of terms. The full glossary comes with the CMS.">
	<PageTitle eyebrow="Learn" title="Glossary">
		{#snippet sub()}The words you’ll keep seeing, one sentence each. <a href="{MAG_PATH}/anatomy"><span class="u">Bitcoin’s anatomy</span> →</a>{/snippet}
		{#snippet count()}<span class="mono">{data.terms.length}</span> terms{/snippet}
	</PageTitle>
	<dl class="gl wrap">
		{#each data.terms as t (t.slug)}
			<div id={t.slug}>
				<dt>{t.term}</dt>
				<dd>
					<span>{t.definition}</span>
					{#if t.chapter}<a href="{MAG_PATH}/anatomy#{t.chapter.id}">Explained in “{t.chapter.title}” <span aria-hidden="true">→</span></a>{/if}
				</dd>
			</div>
		{/each}
	</dl>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.gl { border-top: 1px solid var(--fg); margin-top: 0; margin-bottom: 0; padding-bottom: clamp(48px, 6vw, 88px); animation: rise .9s var(--ease) both .5s; }
	.gl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 12px 40px; align-items: baseline; padding: 26px 0; border-bottom: 1px solid var(--line); scroll-margin-top: 90px; }
	.gl > div:target dt { color: var(--accent-text); }
	dt { font: 500 clamp(32px, 4vw, 54px)/1 var(--serif); letter-spacing: -0.025em; }
	dd { margin: 0; display: flex; flex-direction: column; gap: 12px; }
	dd span { font: 400 clamp(19px, 1.7vw, 23px)/1.4 var(--serif); color: var(--fg2); max-width: 52ch; }
	dd a { font: 700 11px/1.3 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent-text); }
	dd a:hover { text-decoration: underline; text-underline-offset: 4px; }
	@media (max-width: 760px) { .gl > div { grid-template-columns: 1fr; } }
</style>
