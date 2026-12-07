<script lang="ts">
	// one editor per product: opening another product starts a fresh one
	import { page } from '$app/state';
	import ProductEditor from '$lib/bm/admin/ProductEditor.svelte';
	import { admin, ADMIN_PATH } from '$lib/bm/admin/store.svelte';
	const a = admin();
	const known = $derived(page.params.id === 'new' || !!a.product(page.params.id ?? ''));
</script>

{#if known}
	{#key page.params.id}<ProductEditor />{/key}
{:else}
	<div class="empty">
		<b>There’s no product here</b>
		The demo store starts again from its sample data on every reload, so a product made in an earlier visit is gone.
		<p><a class="btn" href="{ADMIN_PATH}/products">All products</a> <a class="btn primary" href="{ADMIN_PATH}/products/new">New product</a></p>
	</div>
{/if}

<style>
	p { display: flex; justify-content: center; gap: 8px; margin-top: 18px; }
</style>
