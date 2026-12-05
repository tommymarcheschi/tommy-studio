<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store — the bag, as a drawer.
	   The one bag drawer: the store grid and the product pages both
	   use it, on the same saved bag (bmag-store-bag-v1).
	   It styles itself (it only needs the theme tokens of the .bm
	   element it sits inside), so it looks the same on both.
	   "Checkout" leads to the order review (/checkout); no payment is taken.
	   ============================================================ */
	import { tick } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade, fly } from 'svelte/transition';
	import { money, writeBag, STORE_PATH, type BagLine } from '$lib/data/bm-store';

	let {
		open = $bindable(false),
		bag = $bindable<BagLine[]>([]),
		persist = true,
		lock = true,
		onbrowse
	}: {
		open?: boolean;
		bag?: BagLine[];
		/** save changes made here; off while the page shows fixture data that must never be saved */
		persist?: boolean;
		/** stop the page behind from scrolling while open; off when the page does that for all its dialogs */
		lock?: boolean;
		/** what "Browse the store" does on the empty bag; without it the button is a link to the store */
		onbrowse?: () => void;
	} = $props();

	const count = $derived(bag.reduce((n, l) => n + l.qty, 0));
	const subtotal = $derived(bag.reduce((n, l) => n + l.unit * l.qty, 0));
	const hasFrom = $derived(bag.some((l) => /from/i.test(l.price)));
	const atCap = (l: BagLine) => l.stock != null && l.qty >= l.stock;
	const ms = (n: number) => (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : n);

	function save(next: BagLine[]) {
		bag = next;
		if (persist) writeBag(next);
	}
	function step(key: string, d: number) {
		const line = bag.find((l) => l.key === key);
		if (!line || (d > 0 && atCap(line))) return;
		save(bag.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));
	}
	const remove = (key: string) => save(bag.filter((l) => l.key !== key));
	const close = () => (open = false);
	function browse() {
		close();
		onbrowse?.();
	}

	// a line's picture may be missing, or its file may fail
	let broken = $state<Record<string, boolean>>({});
	function guard(img: HTMLImageElement, key: string) {
		const bad = () => (broken[key] = true);
		if (img.complete && !img.naturalWidth) bad();
		img.addEventListener('error', bad);
		return { destroy: () => img.removeEventListener('error', bad) };
	}

	// while open: lock the page behind it
	$effect(() => {
		if (!open || !lock) return;
		document.documentElement.style.overflow = 'hidden';
		return () => { document.documentElement.style.overflow = ''; };
	});

	// the dialog keeps focus inside itself and hands it back when it closes
	function trap(node: HTMLElement) {
		const prev = document.activeElement as HTMLElement | null;
		const q = 'a[href], button:not([disabled])';
		(node.querySelector<HTMLElement>('[data-autofocus]') ?? node).focus({ preventScroll: true });
		const key = (e: KeyboardEvent) => {
			if (e.key === 'Escape') { e.stopPropagation(); return close(); }
			if (e.key !== 'Tab') return;
			const f = Array.from(node.querySelectorAll<HTMLElement>(q)).filter((el) => el.offsetParent !== null);
			if (!f.length) return;
			const first = f[0], last = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		};
		node.addEventListener('keydown', key);
		return {
			destroy() {
				node.removeEventListener('keydown', key);
				// something else (another dialog) may already hold focus: leave it there
				const a = document.activeElement;
				if (a && a !== document.body && !node.contains(a)) return;
				// the opener can be hidden while the bag is open (the phone buy bar), so wait
				// for the page to settle, and fall back to the bag button if it is still gone
				tick().then(() => {
					const usable = (el: HTMLElement | null) => !!el && el !== document.body && el.isConnected && !el.closest('[inert]') && el.getClientRects().length > 0;
					const to = usable(prev) ? prev : Array.from(document.querySelectorAll<HTMLElement>('[data-bag-button]')).find(usable);
					to?.focus({ preventScroll: true });
				});
			}
		};
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="scrim" onclick={close} transition:fade={{ duration: ms(200) }}></div>
	<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="bagd-h" tabindex="-1" use:trap transition:fly={{ x: 60, duration: ms(320), opacity: 0 }}>
		<header class="head">
			<h2 id="bagd-h">Your bag <span class="num">{count}</span></h2>
			<button class="x" data-autofocus aria-label="Close bag" onclick={close}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</header>
		{#if bag.length}
			<ul class="list">
				{#each bag as l (l.key)}
					<li animate:flip={{ duration: ms(300) }}>
						<span class="thumb">
							{#if l.img && !broken[l.key]}
								<img src={l.img} alt="" width="160" height="160" use:guard={l.key} />
							{:else}
								<b aria-hidden="true">{(l.cat ?? l.title).slice(0, 1)}</b>
							{/if}
						</span>
						<div class="body">
							{#if l.cat}<p class="cat">{l.cat}</p>{/if}
							<p class="t">{l.title}</p>
							{#if l.option}<p class="opt">{l.option}</p>{/if}
							{#if l.note}<p class="opt note">{l.note}</p>{/if}
							<div class="row">
								<div class="qty" role="group" aria-label="Quantity of {l.title}">
									<button aria-label="Remove one" onclick={() => step(l.key, -1)}>−</button>
									<span aria-live="polite">{l.qty}</span>
									<button aria-label="Add one" disabled={atCap(l)} onclick={() => step(l.key, 1)}>+</button>
								</div>
								<span class="px">{l.price}</span>
							</div>
							<button class="rm" onclick={() => remove(l.key)} aria-label="Remove {l.title} from bag">Remove</button>
						</div>
					</li>
				{/each}
			</ul>
			<footer class="foot">
				<p class="sub"><span>Subtotal</span><b>{hasFrom ? 'From ' : ''}{money(subtotal)}</b></p>
				<p class="pay"><span>⚡ Lightning</span><span>₿ On-chain</span><span>◆ Card</span></p>
				{#if persist}
					<a class="checkout" href="{STORE_PATH}/checkout" onclick={close}>Checkout</a>
				{:else}
					<button class="checkout off" aria-disabled="true">Checkout</button>
				{/if}
				<p class="note">Concept demo. You can review the order, but no payment is taken. Free tracked shipping over <span class="num">$100</span>.</p>
			</footer>
		{:else}
			<div class="empty">
				<p class="e1">Your bag is empty.</p>
				<p>Add an issue, a book or a print and it will wait for you here.</p>
				{#if onbrowse}
					<button class="browse" onclick={browse}>Browse the store →</button>
				{:else}
					<a class="browse" href={STORE_PATH}>Browse the store →</a>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.scrim { position: fixed; inset: 0; z-index: 84; background: color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
	.drawer { position: fixed; z-index: 85; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); display: flex; flex-direction: column; background: var(--card); color: var(--fg); border-left: 1px solid var(--line2); box-shadow: -40px 0 100px -40px rgba(0, 0, 0, .6); font-family: var(--sans); }
	.drawer:focus-visible { outline: none; }
	.drawer :where(h2, p, ul) { margin: 0; }
	.drawer :where(ul) { list-style: none; padding: 0; }
	.drawer :where(button) { font-family: inherit; color: inherit; }
	.num { font-family: var(--mono); }
	/* focus rings follow each control's own shape, whatever the page's default is */
	.drawer .x:focus-visible, .drawer .qty button:focus-visible { border-radius: 50%; }
	.drawer .browse:focus-visible, .drawer .checkout:focus-visible { border-radius: 999px; }
	.head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 16px 16px 24px; border-bottom: 1px solid var(--line); }
	.head h2 { font: 500 30px/1 var(--serif); letter-spacing: -0.012em; }
	.head h2 span { font-size: 12px; font-weight: 500; color: var(--muted); letter-spacing: 0; margin-left: 6px; vertical-align: middle; }
	.x { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s, color .2s; }
	.x:hover { border-color: var(--accent); color: var(--accent-text); }
	.x svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
	.list { flex: 1; overflow-y: auto; padding: 4px 24px; }
	.list li { display: flex; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--line); }
	/* the store's cream plate, small: the shot is a square on white, multiplied onto it */
	.thumb { position: relative; display: grid; place-items: center; width: 76px; height: 76px; flex-shrink: 0; border-radius: 6px; overflow: hidden; background: var(--plate); transition: background-color .4s ease; }
	.thumb img { display: block; width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
	.thumb b { font: 500 30px/1 var(--serif); color: #15130f; opacity: .22; }
	.body { flex: 1; min-width: 0; }
	.cat { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 6px; }
	.t { font: 500 18px/1.2 var(--serif); margin-bottom: 10px; overflow-wrap: anywhere; }
	.opt { font: 500 12px/1 var(--sans); color: var(--fg2); margin: -4px 0 10px; }
	.opt.note { color: var(--accent-text); font-weight: 700; }
	.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
	.px { font: 600 12.5px/1 var(--mono); white-space: nowrap; }
	.qty { display: inline-flex; align-items: center; border: 1px solid var(--line2); border-radius: 999px; }
	.qty button { width: 40px; height: 40px; background: none; border: none; border-radius: 50%; font: 500 16px/1 var(--mono); cursor: pointer; transition: color .2s; }
	.qty button:hover { color: var(--accent-text); }
	.qty button:disabled { color: var(--line2); cursor: not-allowed; }
	.qty span { min-width: 20px; text-align: center; font: 600 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.rm { display: inline-flex; align-items: center; min-height: 40px; margin: 2px 0 -12px; padding: 0; background: none; border: none; font: 500 12px/1 var(--sans); color: var(--muted); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
	.rm:hover { color: var(--accent-text); }
	.foot { padding: 18px 24px 22px; border-top: 1px solid var(--line); background: var(--bg2); }
	.sub { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--fg2); }
	.sub b { font: 600 20px/1 var(--mono); letter-spacing: 0; text-transform: none; color: var(--fg); }
	.pay { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; font: 500 12px/1 var(--sans); color: var(--fg2); }
	.pay span { border: 1px solid var(--line2); border-radius: 999px; padding: 7px 10px; }
	.checkout { display: flex; align-items: center; justify-content: center; width: 100%; padding: 14px; border: none; border-radius: 999px; background: var(--accent); color: var(--on-accent); font: 700 12.5px/1 var(--sans); letter-spacing: .02em; text-decoration: none; cursor: pointer; transition: filter .2s; }
	.checkout:hover { filter: brightness(1.06); }
	.checkout.off { opacity: .55; cursor: not-allowed; filter: none; }
	.note { margin-top: 12px; font: 500 12px/1.5 var(--sans); color: var(--fg2); }
	.note .num { font-size: .95em; }
	.empty { flex: 1; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 12px; padding: 24px; }
	.empty p { font: 400 17px/1.5 var(--serif); color: var(--fg2); max-width: 30ch; }
	.empty .e1 { font-size: 34px; line-height: 1.05; color: var(--fg); letter-spacing: -0.02em; }
	.browse { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; margin-top: 8px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--line2); background: none; color: var(--fg); font: 700 12.5px/1 var(--sans); text-decoration: none; white-space: nowrap; cursor: pointer; transition: border-color .2s, color .2s; }
	.browse:hover { border-color: var(--accent); color: var(--accent-text); }
	@media (max-width: 760px) {
		.head { padding-left: 16px; }
		.list { padding: 4px 16px; }
		.foot { padding: 16px 16px 20px; }
		.empty { padding: 16px; }
	}
	/* short screens (a phone on its side): the drawer scrolls as one piece */
	@media (max-height: 520px) {
		.drawer { overflow-y: auto; }
		.list { flex: none; overflow: visible; }
		.empty { flex: none; }
	}
</style>
