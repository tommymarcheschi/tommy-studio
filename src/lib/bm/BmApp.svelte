<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine (concept demo) — what makes the demo an
	   installable app: the manifest and home-screen icon in <head>,
	   and the service worker that keeps opened pages for offline
	   reading (static/bm-sw.js). Rendered once by each demo's
	   +layout.svelte. The worker is scoped to the two demos and is
	   not registered while developing, where kept copies only get
	   in the way.
	   ============================================================ */
	import { onMount } from 'svelte';
	import { dev } from '$app/environment';

	onMount(() => {
		if (dev || !('serviceWorker' in navigator)) return;
		navigator.serviceWorker.register('/bm-sw.js', { scope: '/bitcoin-magazine-' }).catch(() => {
			/* no worker: the site works as before, just not offline */
		});
	});
</script>

<svelte:head>
	<link rel="manifest" href="/bm-app/manifest.webmanifest" />
	<link rel="apple-touch-icon" href="/bm-app/icon-180.png" />
	<meta name="mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-title" content="Bitcoin Mag" />
	<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
</svelte:head>
