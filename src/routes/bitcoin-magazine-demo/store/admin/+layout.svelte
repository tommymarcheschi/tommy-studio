<script lang="ts">
	import AdminShell from '$lib/bm/admin/AdminShell.svelte';
	let { children } = $props();
</script>

<svelte:head><title>Admin — Bitcoin Magazine</title></svelte:head>

<AdminShell>{@render children()}</AdminShell>
