<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine (concept demo) — a page's title and link
	   preview, in one place. Every page of the magazine and the
	   store renders this on the server, so the raw HTML always has
	   a title, a description and an absolute preview image (X,
	   iMessage, Slack and Telegram ignore relative ones).
	   The image is the 1200 × 630 JPG made from the page's own
	   picture by scripts/bm-og.sh; some scrapers skip WebP.
	   ============================================================ */
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';

	let {
		title,
		share = title,
		description,
		image = '/b27/hero-poster.webp',
		type = 'website',
		site = 'Bitcoin Magazine',
		children
	}: {
		/** the <title> */
		title: string;
		/** the headline a link preview shows, when it should be shorter than the <title> */
		share?: string;
		description: string;
		/** the page's own picture, as the page uses it (/bmag/products/p10.webp) */
		image?: string;
		type?: string;
		site?: string;
		/** anything else for <head>: article tags, preloads */
		children?: Snippet;
	} = $props();

	// /bmag/products/p10.webp → /bm-og/p10.jpg
	const og = $derived(`${page.url.origin}/bm-og/${image.split('/').pop()!.replace(/\.\w+$/, '')}.jpg`);
	const url = $derived(page.url.origin + page.url.pathname);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<!-- a concept demo on someone else's brand: keep it out of search results -->
	<meta name="robots" content="noindex" />
	<link rel="canonical" href={url} />
	<meta property="og:type" content={type} />
	<meta property="og:site_name" content={site} />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={share} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={og} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={share} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={og} />
	{@render children?.()}
</svelte:head>
