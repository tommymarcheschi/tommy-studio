<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store (concept demo) — the page for an address that
	   leads nowhere: an unknown article, section or product, or
	   anything else under the demo ([...rest] sends those here).
	   Same frame as every other page, with a way back.
	   ============================================================ */
	import { page } from '$app/state';
	import BmShell from '$lib/bm/BmShell.svelte';
	import { STORE_PATH } from '$lib/data/bm-store';

	const missing = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{missing ? 'Page not found' : 'Something went wrong'} — Bitcoin Magazine Store</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<BmShell kind="store" note="A page that isn’t part of the demo.">
	<section class="err wrap">
		<p class="eyebrow">Error <span class="mono">{page.status}</span></p>
		<h1>{missing ? 'That isn’t on the shelf.' : 'That didn’t work.'}</h1>
		<p class="dek">{page.error?.message ?? (missing ? 'We couldn’t find that page.' : 'Try again in a moment.')}</p>
		<p class="acts">
			<a class="btn-sub" href={STORE_PATH}>Back to the store</a>
			<a class="btn-ghost" href="/bitcoin-magazine-demo">The magazine →</a>
		</p>
	</section>
</BmShell>

<style>
	.err { padding-top: clamp(56px, 10vw, 140px); padding-bottom: clamp(72px, 12vw, 180px); }
	.eyebrow .mono { font-family: var(--mono); letter-spacing: 0; }
	h1 { font: 500 clamp(44px, 8vw, 112px)/.95 var(--serif); letter-spacing: -0.035em; margin: 14px 0 0; text-wrap: balance; }
	.dek { font: 400 clamp(19px, 1.8vw, 24px)/1.4 var(--serif); color: var(--fg2); margin: 20px 0 0; max-width: 40ch; }
	.acts { display: flex; flex-wrap: wrap; gap: 12px; margin: 32px 0 0; }
</style>
