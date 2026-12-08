<script lang="ts">
	/* Admin — Post to X. The newsroom's way onto @BitcoinMagazine
	   without leaving the site's backend: pick a story, the post
	   drafts itself from the headline, the preview shows it as X will
	   (with the story's link card), and Post sends it, after a
	   confirm, because 4.4M people will see it. Or schedule it, e.g.
	   for when BMTV goes live.
	   Concept demo: nothing reaches X. A sent post joins the "On X"
	   row on the homepage in this browser (x.svelte.ts).
	   Real build: Post calls X's API (POST /2/tweets) with the
	   newsroom's connected account; scheduled posts go out from a
	   queue on the server. */
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { lead, topStories, river, mostRead, type Story } from '$lib/bm/data';
	import { xFeed, draftFor, xLength, X_LIMIT, X_HANDLE, X_FOLLOWERS, X_URL, type XPost } from '$lib/bm/x.svelte';
	import { findArticle, slugify, articleHref, MAG_PATH } from '$lib/data/bm-articles';
	import { getLive } from '$lib/bm/live.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { ago } from '$lib/bm/admin/sections';
	import Icon from '$lib/bm/admin/Icon.svelte';

	const live = getLive();
	onMount(() => xFeed.load());

	// the stories a post can share: newest first, each once
	const stories = [lead, ...topStories, ...river, ...mostRead]
		.filter((s, i, all) => all.findIndex((x) => x.title === s.title) === i)
		.sort((a, b) => a.ago - b.ago);
	const pic = (s: Story) => findArticle(slugify(s.title), live.snap)?.og ?? s.img;

	let q = $state('');
	let pickedTitle = $state(stories.find((s) => slugify(s.title) === page.url.searchParams.get('story'))?.title ?? stories[0].title);
	const picked = $derived(stories.find((s) => s.title === pickedTitle) ?? stories[0]);
	const matches = $derived.by(() => {
		const t = q.trim().toLowerCase();
		const list = t ? stories.filter((s) => s.title.toLowerCase().includes(t) || s.cat.toLowerCase().includes(t)) : stories;
		return list.slice(0, 6);
	});
	let text = $state('');
	let withCard = $state(true);
	let when = $state<'now' | 'bmtv' | 'morning'>('now');
	const WHEN = { now: 'Now', bmtv: 'When BMTV goes live · 9:30 ET', morning: 'Tomorrow, 7:00 ET' };
	// a new story drafts a new post
	$effect(() => { text = draftFor(picked); });

	const used = $derived(xLength(text, withCard));
	const left = $derived(X_LIMIT - used);
	const card = $derived<XPost['card']>(withCard ? { title: picked.title, href: articleHref(picked.title), img: pic(picked) } : undefined);

	type Queued = { id: string; text: string; card?: XPost['card']; when: string };
	let queue = $state<Queued[]>([]);

	async function send() {
		if (!text.trim() || left < 0) return;
		if (when !== 'now') {
			queue = [{ id: `q-${Date.now()}`, text: text.trim(), card, when: WHEN[when] }, ...queue];
			ui.toast(`Scheduled for ${WHEN[when].toLowerCase()}`);
			return;
		}
		const ok = await ui.confirm({
			title: `Post to @${X_HANDLE}?`,
			body: `It goes out to ${X_FOLLOWERS} followers and can’t be unsent from here. In this demo nothing reaches X: the post joins the site’s “On X” row in this browser.`,
			action: 'Post to X'
		});
		if (!ok) return;
		xFeed.publish(text.trim(), card);
		ui.toast('Posted. It’s on the homepage’s On X row too');
	}
	async function sendQueued(item: Queued) {
		const ok = await ui.confirm({ title: `Post to @${X_HANDLE} now?`, body: `Instead of ${item.when.toLowerCase()}.`, action: 'Post now' });
		if (!ok) return;
		xFeed.publish(item.text, item.card);
		queue = queue.filter((x) => x.id !== item.id);
		ui.toast('Posted');
	}
	function unschedule(item: Queued) {
		queue = queue.filter((x) => x.id !== item.id);
		ui.toast('Taken off the schedule');
	}
	async function remove(p: XPost) {
		const ok = await ui.confirm({ title: 'Delete this post?', body: 'It comes off X and off the site’s On X row.', action: 'Delete', danger: true });
		if (!ok) return;
		xFeed.remove(p.id);
		ui.toast('Post deleted');
	}

	// what the newsroom could switch on in the real build
	let autos = $state({ publish: true, bmtv: true, tags: false });
</script>

<div class="bar">
	<p class="who"><img src="/bm-app/icon.svg" alt="" width="28" height="28" /><span><b>@{X_HANDLE}</b><span class="dim">{X_FOLLOWERS} followers</span></span></p>
	<span class="links">
		<a class="btn" href="{MAG_PATH}#x" target="_blank" rel="noopener"><Icon name="ext" size={16} />The feed on the site</a>
		<a class="btn ghost" href={X_URL} target="_blank" rel="noopener">Open X</a>
	</span>
</div>

<div class="grid">
	<section class="panel compose" aria-labelledby="c-h">
		<div class="panel-h"><span id="c-h">New post</span><span class="count" class:over={left < 0}>{left}</span></div>
		<div class="body">
			<div class="field">
				<span>Story</span>
				<input class="in" type="search" placeholder="Find a story by headline or section" bind:value={q} aria-label="Find a story" />
				<ul class="picks" role="radiogroup" aria-label="Stories">
					{#each matches as s (s.title)}
						<li>
							<button type="button" role="radio" aria-checked={s.title === pickedTitle} class:on={s.title === pickedTitle} onclick={() => (pickedTitle = s.title)}>
								<span class="pk-img">{#if pic(s)}<img src={pic(s)} alt="" loading="lazy" />{/if}</span>
								<span class="pk-t"><b>{s.title}</b><span class="dim">{s.cat} · {ago(s.ago, live.snap.now)}</span></span>
								{#if s.title === pickedTitle}<Icon name="check" size={16} />{/if}
							</button>
						</li>
					{:else}
						<li class="none dim">No story matches “{q}”.</li>
					{/each}
				</ul>
			</div>

			<label class="field">
				<span>Post</span>
				<textarea class="in" rows="4" bind:value={text} maxlength="400"></textarea>
				<small>{used} of {X_LIMIT}{withCard ? ' · the link counts as 23' : ''}. Drafted from the headline; edit freely.</small>
			</label>

			<div class="opts">
				<label class="chk"><input type="checkbox" bind:checked={withCard} /> Attach the story’s link card</label>
				<div class="field">
					<span>When</span>
					<div class="seg" role="group" aria-label="When to post">
						{#each Object.entries(WHEN) as [k, label]}
							<button type="button" aria-pressed={when === k} onclick={() => (when = k as typeof when)}>{k === 'now' ? 'Now' : k === 'bmtv' ? 'With BMTV' : 'Tomorrow AM'}</button>
						{/each}
					</div>
					<small>{WHEN[when]}</small>
				</div>
			</div>

			<div class="acts">
				<button class="btn primary" type="button" disabled={!text.trim() || left < 0} onclick={send}><Icon name="send" size={16} />{when === 'now' ? 'Post to X' : 'Schedule'}</button>
				<span class="dim small">Concept demo: nothing is sent to X.</span>
			</div>
		</div>
	</section>

	<section class="panel preview" aria-labelledby="p-h">
		<div class="panel-h"><span id="p-h">Preview</span><span class="count">as it will look on X</span></div>
		<div class="body">
			<article class="xp">
				<div class="xp-top">
					<img src="/bm-app/icon.svg" alt="" width="40" height="40" />
					<span class="xp-who"><b>Bitcoin Magazine</b><span class="dim">@{X_HANDLE} · now</span></span>
				</div>
				<p class="xp-text">{text || 'Your post'}</p>
				{#if card}
					<span class="xp-card">
						{#if card.img}<img src={card.img} alt="" />{/if}
						<span class="xp-ct"><span class="dim mono">bitcoinmagazine.com</span><b>{card.title}</b></span>
					</span>
				{/if}
			</article>
			<p class="hint dim">The link opens the story on bitcoinmagazine.com, so every post sends readers back to the site.</p>
		</div>
	</section>
</div>

<div class="grid lower">
	<section class="panel" aria-labelledby="s-h">
		<div class="panel-h"><span id="s-h">Sent and scheduled from here</span><span class="count">{xFeed.posted.length + queue.length}</span></div>
		{#if !xFeed.posted.length && !queue.length}
			<p class="empty"><b>Nothing yet</b>Posts you send or schedule appear here, and sent ones on the homepage.</p>
		{:else}
			<ul class="sent">
				{#each queue as item (item.id)}
					<li>
						<span class="pill urg"><span class="dot"></span>Scheduled</span>
						<span class="s-t"><b>{item.text}</b><span class="dim">{item.when}</span></span>
						<span class="s-a"><button class="btn sm" type="button" onclick={() => sendQueued(item)}>Post now</button><button class="btn sm ghost" type="button" onclick={() => unschedule(item)}>Cancel</button></span>
					</li>
				{/each}
				{#each xFeed.posted as p (p.id)}
					<li>
						<span class="pill pos"><span class="dot"></span>Posted</span>
						<span class="s-t"><b>{p.text}</b><span class="dim">{p.at ? ago((live.now - p.at) / 60_000, live.now) : ''}{p.card ? ` · ${p.card.title}` : ''}</span></span>
						<span class="s-a"><a class="btn sm" href="{MAG_PATH}#x" target="_blank" rel="noopener">On the site</a><button class="btn sm ghost" type="button" onclick={() => remove(p)}>Delete</button></span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="panel" aria-labelledby="a-h">
		<div class="panel-h"><span id="a-h">Automations</span><span class="count">real build</span></div>
		<ul class="autos">
			<li><label class="chk"><input type="checkbox" bind:checked={autos.publish} /><span><b>Post each story as it is published</b><span class="dim">The headline and its link, from the desk’s Publish button.</span></span></label></li>
			<li><label class="chk"><input type="checkbox" bind:checked={autos.bmtv} /><span><b>Post when BMTV goes live</b><span class="dim">Weekdays at 9:30 ET, naming the presenting sponsor.</span></span></label></li>
			<li><label class="chk"><input type="checkbox" bind:checked={autos.tags} /><span><b>Add #Bitcoin to Markets stories</b><span class="dim">One tag, at the end, never in the headline.</span></span></label></li>
		</ul>
	</section>
</div>

<style>
	.who { display: flex; align-items: center; gap: 10px; margin: 0; }
	.who img { border-radius: 50%; }
	.who > span { display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
	.who .dim { font-size: 12px; }
	.links { display: flex; gap: 8px; }
	.grid { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 14px; align-items: start; }
	.grid.lower { margin-top: 14px; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); }
	.body { display: flex; flex-direction: column; gap: 18px; padding: 4px 16px 18px; }
	.count.over { color: var(--down); }
	.small { font-size: 12px; }

	.picks { list-style: none; margin: 6px 0 0; padding: 0; border: 1px solid var(--line); border-radius: var(--r); max-height: 300px; overflow: auto; }
	.picks li + li { border-top: 1px solid var(--line); }
	.picks button { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; padding: 8px 10px; text-align: left; transition: background-color .15s; }
	.picks button:hover { background: var(--hover); }
	.picks button.on { background: var(--urg-bg); }
	.picks button :global(svg) { color: var(--accent-text); }
	.pk-img { width: 52px; aspect-ratio: 16 / 10; border-radius: 3px; overflow: hidden; background: var(--bg2); }
	.pk-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.pk-t { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-size: 13px; }
	.pk-t b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.pk-t .dim { font-size: 11.5px; }
	.none { padding: 14px; font-size: 13px; }

	.opts { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px 20px; }
	.chk { display: inline-flex; align-items: flex-start; gap: 10px; font-size: 13.5px; cursor: pointer; }
	.chk input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: var(--accent); }
	.acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-top: 4px; border-top: 1px solid var(--line); padding-top: 16px; }

	/* the preview, drawn like a post on X (in X's own neutral style, on any theme) */
	.xp { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 12px; background: #000; color: #e7e9ea; border: 1px solid #2f3336; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
	.xp-top { display: flex; align-items: center; gap: 10px; }
	.xp-top img { border-radius: 50%; }
	.xp-who { display: flex; flex-direction: column; gap: 2px; font-size: 14px; }
	.xp-who .dim { color: #71767b; }
	.xp-text { margin: 0; font-size: 15px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; }
	.xp-card { display: flex; flex-direction: column; overflow: hidden; border: 1px solid #2f3336; border-radius: 14px; }
	.xp-card img { width: 100%; aspect-ratio: 1.91 / 1; object-fit: cover; display: block; }
	.xp-ct { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; font-size: 14px; }
	.xp-ct .dim { color: #71767b; font-size: 12.5px; }
	.xp-ct b { font-weight: 500; }
	.hint { margin: 0; font-size: 12.5px; line-height: 1.5; }

	.sent { list-style: none; margin: 0; padding: 0 16px 8px; }
	.sent li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid var(--line); }
	.s-t { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-size: 13px; }
	.s-t b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.s-t .dim { font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.s-a { display: flex; gap: 6px; }
	.autos { list-style: none; margin: 0; padding: 0 16px 10px; }
	.autos li { padding: 12px 0; border-top: 1px solid var(--line); }
	.autos .chk > span { display: flex; flex-direction: column; gap: 3px; }
	.autos b { font-weight: 600; }
	.autos .dim { font-size: 12px; }

	@media (max-width: 1000px) { .grid, .grid.lower { grid-template-columns: 1fr; } }
	@media (max-width: 560px) {
		.sent li { grid-template-columns: 1fr; gap: 8px; }
		.links .ghost { display: none; }
	}
</style>
