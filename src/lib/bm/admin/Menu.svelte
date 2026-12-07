<script lang="ts">
	/* The ⋯ menu at the end of a row (or any trigger): a short list of
	   actions, the dangerous ones last and in red. */
	import Icon from './Icon.svelte';
	let {
		items,
		label = 'More actions',
		trigger
	}: {
		items: { label: string; run: () => void; danger?: boolean; hidden?: boolean }[];
		label?: string;
		trigger?: import('svelte').Snippet;
	} = $props();
	let open = $state(false);
	let btn = $state<HTMLButtonElement>();
	let pos = $state({ x: 0, y: 0, up: false });
	function toggle() {
		if (!open && btn) {
			const r = btn.getBoundingClientRect();
			pos = { x: Math.max(8, r.right - 220), y: r.bottom + 4, up: r.bottom > innerHeight - 260 };
			if (pos.up) pos.y = r.top - 4;
		}
		open = !open;
	}
	function outside(node: HTMLElement) {
		const h = (e: PointerEvent) => { if (!node.contains(e.target as Node)) open = false; };
		const k = (e: KeyboardEvent) => { if (e.key === 'Escape') open = false; };
		const s = () => (open = false);
		document.addEventListener('pointerdown', h);
		document.addEventListener('keydown', k);
		addEventListener('scroll', s, true);
		return { destroy: () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); removeEventListener('scroll', s, true); } };
	}
</script>

<span class="mw" use:outside>
	<button bind:this={btn} class={trigger ? 'trig' : 'btn sm icon ghost'} aria-label={trigger ? undefined : label} aria-haspopup="menu" aria-expanded={open} onclick={toggle}>
		{#if trigger}{@render trigger()}{:else}<Icon name="dots" size={18} />{/if}
	</button>
	{#if open}
		<span class="m" role="menu" style="left:{pos.x}px;top:{pos.y}px" class:up={pos.up}>
			{#each items.filter((i) => !i.hidden) as it}
				<button role="menuitem" class:danger={it.danger} onclick={() => { open = false; it.run(); }}>{it.label}</button>
			{/each}
		</span>
	{/if}
</span>

<style>
	.mw { position: relative; display: inline-flex; }
	.trig { display: inline-flex; }
	.m { position: fixed; z-index: 50; width: 220px; padding: 5px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line2); box-shadow: var(--shadow); display: flex; flex-direction: column; }
	.m.up { transform: translateY(-100%); }
	.m button { text-align: left; padding: 9px 10px; border-radius: var(--r); font: 600 13px/1.2 var(--sans); white-space: normal; }
	.m button:hover, .m button:focus-visible { background: var(--hover); }
	.m .danger { color: var(--neg); }
</style>
