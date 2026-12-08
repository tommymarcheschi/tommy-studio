<script lang="ts" module>
	// the panels open right now, the newest last: Escape and the top layer belong to the newest,
	// and the page stays locked from scrolling until the last one closes
	let stack: symbol[] = [];
	const lock = () => (document.body.style.overflow = stack.length ? 'hidden' : '');
</script>

<script lang="ts">
	/* ============================================================
	   A record opened over the list. `drawer`: slides in from the
	   right on a wide screen (orders). `sheet`: a centred dialog
	   (customers, codes, confirmations). On a phone both become a
	   bottom sheet. The body uses the .dr-head / .dr-body / .dr-foot
	   classes from admin.css. Panels stack: one opened over another
	   (the confirm step over an order) sits above it, and Escape
	   closes only the top one. In a form, Escape first leaves a
	   field that has something typed in it; focus goes back where
	   it came from.
	   ============================================================ */
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';

	let {
		open = $bindable(false),
		kind = 'drawer',
		size = 'md',
		label,
		locked = false,
		guard = true,
		onclose,
		children
	}: {
		open?: boolean;
		kind?: 'drawer' | 'sheet';
		size?: 'sm' | 'md' | 'lg';
		label: string;
		/** can't be dismissed (while a save is running) */
		locked?: boolean;
		/** Escape in a field with text in it doesn't close (off for the search palette) */
		guard?: boolean;
		/** called when the reader dismisses it (scrim, Escape) */
		onclose?: () => void;
		children: Snippet;
	} = $props();

	const id = Symbol();
	let box = $state<HTMLElement>();
	let layer = $state(0);
	let back: Element | null = null;
	$effect(() => {
		if (!open) return;
		back = document.activeElement;
		stack = [...stack, id];
		layer = stack.length;
		lock();
		// focus a field marked data-autofocus (the search box), else the panel itself;
		// never pull focus out of a field the opener already put it in
		queueMicrotask(() => {
			if (box?.contains(document.activeElement)) return;
			(box?.querySelector<HTMLElement>('[data-autofocus]') ?? box)?.focus();
		});
		return () => {
			stack = stack.filter((x) => x !== id);
			lock();
			const el = back as HTMLElement | null;
			if (el?.isConnected) el.focus();
		};
	});
	function dismiss() {
		open = false;
		onclose?.();
	}
	function onkey(e: KeyboardEvent) {
		if (!open || e.key !== 'Escape' || stack[stack.length - 1] !== id || locked) return;
		const t = e.target as HTMLElement;
		// the first Escape leaves a field with something typed in it; the next one closes
		if (guard && t?.matches?.('input, textarea, select') && (t as HTMLInputElement).value) {
			t.blur();
			box?.focus();
			return;
		}
		e.stopPropagation();
		dismiss();
	}
</script>

<svelte:window onkeydown={onkey} />

{#if open}
	<div class="scrim" style="z-index:{58 + layer * 2}" transition:fade={{ duration: 150 }} onclick={() => !locked && dismiss()} aria-hidden="true"></div>
	<div class="pn {kind} {size}" role="dialog" aria-modal="true" aria-label={label} tabindex="-1" style="z-index:{59 + layer * 2}" bind:this={box}>
		<span class="grab" aria-hidden="true"></span>
		{@render children()}
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; z-index: 60; background: rgba(0, 0, 0, .45); }
	.pn { position: fixed; z-index: 61; display: flex; flex-direction: column; background: var(--bg); color: var(--fg); outline: none; overflow: hidden; }
	.drawer { top: 0; right: 0; bottom: 0; width: min(560px, 100vw); border-left: 1px solid var(--line); box-shadow: -8px 0 32px rgba(0, 0, 0, .25); animation: slide .22s var(--ease); }
	.sheet { left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(var(--w), calc(100vw - 32px)); max-height: min(86vh, 900px); border: 1px solid var(--line2); border-radius: 8px; box-shadow: 0 30px 80px -20px rgba(0, 0, 0, .6); animation: pop .2s var(--ease); }
	.sm { --w: 420px; } .md { --w: 560px; } .lg { --w: 760px; }
	.grab { display: none; }
	@keyframes slide { from { transform: translateX(24px); opacity: 0; } }
	@keyframes pop { from { transform: translate(-50%, calc(-50% + 10px)); opacity: 0; } }
	@keyframes rise { from { transform: translateY(40px); opacity: 0; } }
	@media (max-width: 767px) {
		.pn, .sheet { left: 0; right: 0; top: auto; bottom: 0; transform: none; width: 100%; max-height: 92vh; border-radius: 14px 14px 0 0; border: 0; border-top: 1px solid var(--line2); animation: rise .25s var(--ease); }
		.drawer { height: 92vh; }
		.grab { display: block; width: 40px; height: 4px; margin: 8px auto 0; border-radius: 4px; background: var(--line2); flex: none; }
	}
	@media (prefers-reduced-motion: reduce) { .pn { animation: none; } }
</style>
