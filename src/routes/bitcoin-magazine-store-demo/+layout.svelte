<script lang="ts">
	import { onMount } from 'svelte';
	import { provideLive } from '$lib/bm/live.svelte';
	import BmApp from '$lib/bm/BmApp.svelte';

	let { data, children } = $props();
	// the shared clock and live values for every page below (src/lib/bm/live.svelte.ts)
	// svelte-ignore state_referenced_locally (one clock per page view, on purpose)
	const live = provideLive(data.now);
	onMount(() => live.start());
</script>

<BmApp />
{@render children()}
