<script lang="ts">
	/* A product's picture at list size, on the store's cream plate. No
	   picture: a dashed square, so a missing image is easy to spot. */
	let { src, size = 40 }: { src?: string; size?: number } = $props();
	let bad = $state(false);
</script>

<span class="th" class:none={!src || bad} style="--s:{size}px">
	{#if src && !bad}<img {src} alt="" loading="lazy" onerror={() => (bad = true)} />{/if}
</span>

<style>
	.th { flex: none; display: grid; place-items: center; width: var(--s); height: var(--s); border-radius: var(--r); background: var(--plate); overflow: hidden; }
	img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; padding: 8%; }
	.none { background: transparent; border: 1px dashed var(--line2); }
</style>
