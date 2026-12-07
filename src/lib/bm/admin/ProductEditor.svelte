<script lang="ts">
	/* ============================================================
	   Store admin — a product, step by step.
	   Details · Pictures · Price · Stock · Visibility · Review.
	   • A new product walks the steps in order: Continue says what
	     is missing when it can't go on. An existing one can jump to
	     any step.
	   • Autosave, the BMAG way: a draft saves to the store as you
	     type; a live product keeps your changes on this device until
	     you press Apply, so a half-done edit never reaches the shop.
	   • The right-hand side is the product as the store will show it.
	   ============================================================ */
	import { page } from '$app/state';
	import { goto, beforeNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { admin, attention, ADMIN_PATH, type AdminProduct, type Lifecycle } from '$lib/bm/admin/store.svelte';
	import { LIFE } from '$lib/bm/admin/status';
	import { usd } from '$lib/bm/admin/sections';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { allProducts } from '$lib/data/bm-store';

	const a = admin();
	const isNew = page.params.id === 'new';
	const source = isNew ? undefined : a.product(page.params.id!);
	const blank = (): AdminProduct => ({
		id: '', title: '', cat: 'Issues', price: 0, options: [], type: 'Product', status: 'draft', visible: false,
		stock: 0, lowAt: 10, sold30: 0, updated: 0
	});
	const KEY = `bm-admin-draft:${page.params.id}`;
	let d = $state<AdminProduct>(source ? structuredClone($state.snapshot(source)) : blank());
	let restored = $state(false);
	const live = $derived(source?.status === 'live' || source?.status === 'sold_out' || source?.status === 'scheduled');

	// ---------- steps ----------
	const STEPS = [
		{ key: 'details', label: 'Details', blurb: 'What it is and where it sits in the store.' },
		{ key: 'pictures', label: 'Pictures', blurb: 'The shot on the cream plate. Square, on white, works best.' },
		{ key: 'price', label: 'Price', blurb: 'One price, or formats that each carry their own (Standard, Collector’s).' },
		{ key: 'stock', label: 'Stock', blurb: 'How many there are. Numbered editions show as 12/256.' },
		{ key: 'visibility', label: 'Visibility', blurb: 'Draft, scheduled for a date, or live in the store.' },
		{ key: 'review', label: 'Review', blurb: 'One last look before it goes to the store.' }
	];
	let step = $state(0);
	const blocked = $derived.by(() => {
		const k = STEPS[step].key;
		if (k === 'details' && !d.title.trim()) return 'Give it a title';
		if (k === 'price' && !d.price && !d.options.length) return 'Set a price';
		if (k === 'price' && d.options.some((o) => !o.label.trim() || !o.price)) return 'Each format needs a name and a price';
		if (k === 'visibility' && d.status === 'live' && !d.img) return 'A live product needs a picture';
		return '';
	});
	const done = (i: number) => (isNew ? i < furthest : true);
	let furthest = $state(isNew ? 0 : STEPS.length);
	function next() {
		if (blocked) return;
		step = Math.min(STEPS.length - 1, step + 1);
		furthest = Math.max(furthest, step);
	}

	// ---------- autosave ----------
	let saveState = $state<'idle' | 'saving' | 'saved'>('idle');
	let dirty = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	let first = true;
	$effect(() => {
		const snap = JSON.stringify(d);
		if (first) { first = false; return; }
		dirty = true;
		saveState = 'saving';
		clearTimeout(timer);
		timer = setTimeout(() => {
			if (live) {
				try { localStorage.setItem(KEY, snap); } catch { /* private mode */ }
			} else if (d.title.trim()) {
				commit(false);
			}
			saveState = 'saved';
		}, 700);
	});
	onMount(() => {
		if (!live) return;
		try {
			const s = localStorage.getItem(KEY);
			if (s) { d = JSON.parse(s); restored = true; dirty = true; first = true; }
		} catch { /* nothing kept */ }
	});
	const pill = $derived(
		saveState === 'saving' ? 'Saving…'
		: live ? (dirty ? 'Not applied · on this device' : 'Live · changes wait for Apply')
		: !d.title.trim() ? 'Not saved yet'
		: saveState === 'saved' ? 'Draft saved' : 'Draft · autosaves'
	);

	function commit(announce = true) {
		// a new product's address follows its title until it's finished
		if (isNew) {
			if (d.id) a.products = a.products.filter((p) => p.id !== d.id);
			d.id = a.newId(d.title);
		}
		const out = structuredClone($state.snapshot(d)) as AdminProduct;
		if (!announce) {
			// autosave keeps the draft a draft: only Publish, Schedule or Apply change what the store shows
			const stored = a.product(out.id);
			out.status = stored?.status ?? 'draft';
			out.visible = stored?.visible ?? false;
			out.goesLive = stored?.goesLive;
		}
		a.saveProduct(out, announce);
		try { localStorage.removeItem(KEY); } catch { /* fine */ }
		dirty = false;
		if (announce) ui.toast(live ? 'Changes applied to the store' : out.status === 'live' ? `${out.title} is live` : 'Draft saved');
	}
	async function discard() {
		const ok = await ui.confirm({ title: 'Discard your changes?', body: 'The changes kept on this device go. The product in the store stays as it is.', action: 'Discard', danger: true });
		const now = a.product(d.id) ?? source;
		if (!ok || !now) return;
		try { localStorage.removeItem(KEY); } catch { /* fine */ }
		first = true;
		d = structuredClone($state.snapshot(now));
		dirty = false;
		restored = false;
	}
	function finish() {
		if (isNew && d.status === 'draft') d.status = d.img && (d.price || d.options.length) ? 'live' : 'draft';
		commit();
		goto(`${ADMIN_PATH}/products`);
	}
	// leaving a live product with unapplied changes: they're kept on this device, say so
	beforeNavigate((nav) => {
		if (!live || !dirty || nav.type === 'leave') return;
		const to = nav.to ? nav.to.url.pathname + nav.to.url.search : '';
		if (!to) return;
		nav.cancel();
		ui.confirm({ title: 'Leave without applying?', body: 'Your changes stay on this device and come back when you open this product again. The store keeps showing the old version.', action: 'Leave' }).then((ok) => {
			if (ok) { dirty = false; goto(to); }
		});
	});

	// ---------- pictures: the store's own shots to choose from ----------
	const shots = [...new Set([...allProducts.map((p) => p.img), '/b27/hero-poster.webp'].filter(Boolean) as string[])];
	const cats = [...new Set([...allProducts.map((p) => p.cat)])];
	const lowest = $derived(d.options.length ? Math.min(...d.options.map((o) => o.price || Infinity)) : d.price);
	const flags = $derived(attention(d));
	function setOptions(on: boolean) {
		d.options = on ? [{ label: 'Standard', price: d.price || 0 }, { label: 'Collector’s', price: 0 }] : [];
	}
	function setLife(s: Lifecycle) {
		d.status = s;
		if (s === 'live') d.visible = true;
		if (s === 'scheduled' && !d.goesLive) d.goesLive = 7 * 1440;
	}
</script>

<div class="ed">
	<header class="eh">
		<a class="back" href="{ADMIN_PATH}/products"><Icon name="chev" size={14} /> Products</a>
		<div class="eh-t">
			<h2>{d.title || 'New product'}</h2>
			<!-- what the store has now; the Visibility step only takes effect on Publish, Schedule or Apply -->
			<Pill look={LIFE[a.product(d.id)?.status ?? 'draft']} dot />
			<span class="save" class:warn={live && dirty}><span class="sd" aria-hidden="true"></span>{pill}</span>
		</div>
		<div class="eh-a">
			{#if live && dirty}<button class="btn ghost" onclick={discard}>Discard</button>{/if}
			{#if live}<button class="btn primary" disabled={!dirty || !!blocked} onclick={() => commit()}>Apply</button>{/if}
		</div>
	</header>
	{#if restored}
		<p class="note"><Icon name="alert" size={16} /> Restored changes you hadn’t applied, kept on this device.</p>
	{/if}

	<nav class="rail" aria-label="Steps">
		{#each STEPS as s, i}
			<button class:on={i === step} class:done={done(i) && i !== step} disabled={isNew && i > furthest} aria-current={i === step ? 'step' : undefined} onclick={() => (step = i)}>
				<span class="no mono">{done(i) && i !== step ? '✓' : i + 1}</span>{s.label}
			</button>
		{/each}
	</nav>

	<div class="body">
		<section class="panel step" aria-labelledby="step-h">
			<header class="sh">
				<span class="dim mono">Step {step + 1} of {STEPS.length}</span>
				<h3 id="step-h">{STEPS[step].label}</h3>
				<p class="dim">{STEPS[step].blurb}</p>
			</header>

			<div class="sb">
				{#if STEPS[step].key === 'details'}
					<label class="field"><span>Title</span><input class="in" bind:value={d.title} placeholder="The Sovereign Issue, #43" /></label>
					<div class="two">
						<label class="field"><span>Category</span>
							<select class="in" bind:value={d.cat}>{#each cats as c}<option>{c}</option>{/each}</select>
						</label>
						<label class="field"><span>Sale type</span>
							<select class="in" bind:value={d.type}>{#each ['Product', 'Edition', 'Graded', 'Preorder', 'Subscription'] as t}<option>{t}</option>{/each}</select>
						</label>
					</div>
					<label class="field"><span>Tag on the picture</span><input class="in" bind:value={d.tag} placeholder="#/256 · Limited" /><small>The little orange label in the corner of the product. Optional.</small></label>
					<label class="field"><span>Description</span><textarea class="in" bind:value={d.blurb} rows="4" placeholder="One or two sentences. What it is, and why someone would keep it."></textarea></label>
				{:else if STEPS[step].key === 'pictures'}
					<div class="shots" role="radiogroup" aria-label="Picture">
						{#each shots as s}
							<button role="radio" aria-checked={d.img === s} class:on={d.img === s} onclick={() => (d.img = s)}><img src={s} alt="" loading="lazy" /></button>
						{/each}
					</div>
					<p class="dim small">Uploads go to the store’s media library in the full build. Here, choose from the shots the store already has.</p>
					{#if d.img}<button class="btn sm ghost" onclick={() => (d.img = undefined)}>Remove the picture</button>{/if}
				{:else if STEPS[step].key === 'price'}
					<div class="seg" role="group" aria-label="Pricing">
						<button aria-pressed={!d.options.length} onclick={() => setOptions(false)}>One price</button>
						<button aria-pressed={d.options.length > 0} onclick={() => setOptions(true)}>Formats</button>
					</div>
					{#if !d.options.length}
						<label class="field money"><span>Price</span><span class="pre"><i>$</i><input class="in mono" type="number" min="0" step="0.01" bind:value={d.price} /></span></label>
					{:else}
						<ul class="opts">
							{#each d.options as o, i}
								<li>
									<input class="in" bind:value={o.label} aria-label="Format name" placeholder="Format" />
									<span class="pre"><i>$</i><input class="in mono" type="number" min="0" step="0.01" bind:value={o.price} aria-label="{o.label} price" /></span>
									<button class="btn icon ghost" aria-label="Remove {o.label}" onclick={() => (d.options = d.options.filter((_, k) => k !== i))}><Icon name="x" size={16} /></button>
								</li>
							{/each}
						</ul>
						<button class="btn sm" onclick={() => d.options.push({ label: '', price: 0 })}><Icon name="plus" size={14} /> Add a format</button>
					{/if}
					<label class="check"><input type="checkbox" checked={!!d.renews} onchange={(e) => (d.renews = e.currentTarget.checked ? 'Renews yearly' : undefined)} /> It’s a subscription that renews yearly</label>
				{:else if STEPS[step].key === 'stock'}
					<label class="check"><input type="checkbox" checked={d.stock != null} onchange={(e) => (d.stock = e.currentTarget.checked ? 0 : null)} /> Track stock</label>
					{#if d.stock != null}
						<div class="two">
							<label class="field"><span>In stock</span><input class="in mono" type="number" min="0" bind:value={d.stock} /></label>
							<label class="field"><span>Warn me below</span><input class="in mono" type="number" min="0" bind:value={d.lowAt} /></label>
						</div>
						<label class="field"><span>Edition size</span><input class="in mono" type="number" min="0" placeholder="Not a numbered edition" bind:value={d.edition} /><small>For numbered prints and collector’s packages. The store shows how many are left of the edition.</small></label>
					{:else}
						<p class="dim small">Untracked: subscriptions and anything printed to order. It never sells out.</p>
					{/if}
				{:else if STEPS[step].key === 'visibility'}
					<div class="life" role="radiogroup" aria-label="Status">
						{#each [['draft', 'Draft', 'Only the team can see it.'], ['scheduled', 'Scheduled', 'Goes live on its own at a set time.'], ['live', 'Live', 'In the store now.']] as [k, t, s]}
							<button role="radio" aria-checked={d.status === k} class:on={d.status === k} onclick={() => setLife(k as Lifecycle)}><b>{t}</b><span class="dim">{s}</span></button>
						{/each}
					</div>
					{#if d.status === 'scheduled'}
						<label class="field"><span>Goes live in (days)</span><input class="in mono" type="number" min="1" value={Math.round((d.goesLive ?? 0) / 1440)} oninput={(e) => (d.goesLive = Number(e.currentTarget.value) * 1440)} /></label>
					{/if}
					<label class="check"><input type="checkbox" bind:checked={d.visible} disabled={d.status === 'draft'} /> Show it in the store’s lists (off: sold only by its link)</label>
				{:else}
					<dl class="kv">
						<dt>Title</dt><dd>{d.title || '—'}</dd>
						<dt>Category</dt><dd>{d.cat} · {d.type}</dd>
						<dt>Price</dt><dd class="mono">{d.options.length ? d.options.map((o) => `${o.label || '?'} ${usd(o.price || 0)}`).join(' · ') : d.price ? usd(d.price) : '—'}{d.renews ? ' · renews yearly' : ''}</dd>
						<dt>Stock</dt><dd class="mono">{d.stock == null ? 'Untracked' : `${d.stock}${d.edition ? ` of ${d.edition}` : ''}`}</dd>
						<dt>Status</dt><dd>{LIFE[d.status].label}{d.visible ? '' : ' · hidden'}</dd>
					</dl>
					{#if flags.length}
						<p class="flags">{#each flags as f}<span class="pill urg">{f}</span>{/each}</p>
					{:else}
						<p class="ok"><Icon name="check" size={16} /> Ready for the store.</p>
					{/if}
				{/if}
			</div>

			<footer class="sf">
				<button class="btn" disabled={step === 0} onclick={() => (step -= 1)}>Back</button>
				{#if blocked}<span class="why">{blocked}</span>{/if}
				{#if step < STEPS.length - 1}
					<button class="btn ink" disabled={!!blocked} onclick={next}>Continue</button>
				{:else if live}
					<button class="btn primary" disabled={!dirty} onclick={() => { commit(); goto(`${ADMIN_PATH}/products`); }}>Apply changes</button>
				{:else}
					<button class="btn" disabled={!d.title.trim()} onclick={() => { d.status = 'draft'; commit(); goto(`${ADMIN_PATH}/products`); }}>Save draft</button>
					<button class="btn primary" disabled={!d.title.trim() || !d.img || (!d.price && !d.options.length)} onclick={() => { if (d.status === 'draft') d.status = 'live'; finish(); }}>{d.status === 'scheduled' ? 'Schedule' : 'Publish'}</button>
				{/if}
			</footer>
		</section>

		<aside class="prev" aria-label="Store preview">
			<p class="pl">As the store shows it</p>
			<div class="card">
				<span class="plate">
					{#if d.tag}<span class="tag">{d.tag}</span>{/if}
					{#if d.img}<img src={d.img} alt="" />{:else}<span class="noimg dim">No picture yet</span>{/if}
				</span>
				<span class="cat">{d.cat}</span>
				<span class="ttl">{d.title || 'Untitled product'}</span>
				{#if d.blurb}<span class="bl">{d.blurb}</span>{/if}
				<span class="buy">
					<span class="mono">{lowest && isFinite(lowest) ? `${d.options.length > 1 ? 'From ' : ''}${usd(lowest)}` : '—'}{d.renews ? ' / year' : ''}</span>
					<span class="add">{d.stock === 0 ? 'Sold out' : d.options.length > 1 ? 'Choose' : 'Add'}</span>
				</span>
				{#if d.edition && d.stock != null}<span class="ed-left mono">{d.stock} of {d.edition} left</span>{/if}
			</div>
		</aside>
	</div>
</div>

<style>
	.ed { max-width: 1180px; margin: 0 auto; }
	.eh { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'back back' 'title acts'; gap: 8px 16px; align-items: center; margin-bottom: 18px; }
	.back { grid-area: back; display: inline-flex; align-items: center; gap: 6px; font: 700 12px/1 var(--sans); color: var(--muted); }
	.back :global(svg) { transform: rotate(180deg); }
	.back:hover { color: var(--fg); }
	.eh-t { grid-area: title; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-width: 0; }
	.eh-t h2 { margin: 0; font: 500 clamp(26px, 3vw, 38px)/1.05 var(--serif); letter-spacing: -0.02em; overflow-wrap: anywhere; }
	.eh-a { grid-area: acts; display: flex; gap: 8px; }
	.save { display: inline-flex; align-items: center; gap: 7px; font: 600 12px/1 var(--sans); color: var(--muted); }
	.sd { width: 7px; height: 7px; border-radius: 50%; background: var(--pos); }
	.save.warn { color: var(--accent-text); }
	.save.warn .sd { background: var(--accent); }
	.note { display: flex; align-items: center; gap: 8px; margin: -6px 0 16px; padding: 10px 12px; border-radius: var(--r); background: var(--urg-bg); color: var(--urg); font-size: 13px; font-weight: 600; }

	.rail { display: flex; gap: 4px; border-bottom: 1px solid var(--line); margin-bottom: 18px; overflow-x: auto; scrollbar-width: none; }
	.rail button { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 12px; border-bottom: 2px solid transparent; margin-bottom: -1px; font: 700 12.5px/1 var(--sans); color: var(--fg2); white-space: nowrap; }
	.rail button:disabled { opacity: .4; cursor: default; }
	.rail .no { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; border: 1px solid var(--line2); font-size: 11px; }
	.rail .on { color: var(--fg); border-color: var(--accent); }
	.rail .on .no { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
	.rail .done .no { background: var(--pos-bg); color: var(--pos); border-color: transparent; }

	.body { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 24px; align-items: start; }
	.step { display: flex; flex-direction: column; }
	.sh { padding: 20px 22px 4px; }
	.sh h3 { margin: 6px 0 4px; font: 500 26px/1.1 var(--serif); }
	.sh p { margin: 0; font-size: 13.5px; }
	.sb { display: flex; flex-direction: column; gap: 16px; padding: 18px 22px 24px; }
	.two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
	.small { font-size: 12.5px; margin: 0; }
	.check { display: flex; align-items: center; gap: 10px; font-size: 13.5px; }
	.check input { width: 17px; height: 17px; accent-color: var(--accent); }
	.pre { position: relative; display: block; }
	.pre i { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-style: normal; color: var(--muted); font-family: var(--mono); }
	.pre .in { padding-left: 26px; }
	.money { max-width: 220px; }
	.opts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
	.opts li { display: grid; grid-template-columns: minmax(0, 1fr) 150px 36px; gap: 8px; align-items: center; }
	.shots { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; max-height: 360px; overflow: auto; padding: 2px; }
	.shots button { aspect-ratio: 1; border-radius: var(--r); background: var(--plate); border: 2px solid transparent; overflow: hidden; }
	.shots button.on { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent); }
	.shots img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; padding: 8%; }
	.life { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
	.life button { display: flex; flex-direction: column; gap: 5px; text-align: left; padding: 14px; border-radius: var(--r); border: 1px solid var(--line2); }
	.life button.on { border-color: var(--accent); background: var(--urg-bg); }
	.life b { font-size: 14px; }
	.life span { font-size: 12px; line-height: 1.35; }
	.flags { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; }
	.ok { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--pos); font-weight: 600; }
	.sf { display: flex; align-items: center; gap: 10px; padding: 14px 22px; border-top: 1px solid var(--line); background: var(--bg2); border-radius: 0 0 var(--r) var(--r); }
	.sf > :first-child { margin-right: auto; }
	.why { font-size: 12.5px; color: var(--accent-text); font-weight: 600; }

	.prev { position: sticky; top: calc(var(--top) + 20px); }
	.pl { margin: 0 0 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
	.card { display: flex; flex-direction: column; gap: 8px; padding: 12px 12px 14px; border-radius: 8px; background: var(--card); border: 1px solid var(--line); }
	.plate { position: relative; display: grid; place-items: center; aspect-ratio: 1; border-radius: 6px; background: var(--plate); overflow: hidden; }
	.plate img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; padding: 9%; }
	.noimg { font-size: 13px; color: #6a645a; }
	.tag { position: absolute; left: 10px; top: 10px; z-index: 1; padding: 4px 6px 3px; border-radius: 3px; background: var(--accent); color: var(--on-accent); font: 700 9.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; }
	.cat { margin-top: 6px; font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); }
	.ttl { font: 500 22px/1.12 var(--serif); letter-spacing: -0.01em; overflow-wrap: anywhere; }
	.bl { font: 400 15px/1.4 var(--serif); color: var(--fg2); }
	.buy { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; font-size: 14px; }
	.add { padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line2); font: 700 11.5px/1 var(--sans); }
	.ed-left { font-size: 11.5px; color: var(--muted); }

	@media (max-width: 1000px) {
		.body { grid-template-columns: minmax(0, 1fr); }
		.prev { position: static; max-width: 340px; }
	}
	@media (max-width: 640px) {
		.two, .life { grid-template-columns: minmax(0, 1fr); }
		.opts li { grid-template-columns: minmax(0, 1fr) 110px 36px; }
		.sh, .sb { padding-left: 16px; padding-right: 16px; }
		.sf { padding: 12px 16px; flex-wrap: wrap; }
	}
</style>
