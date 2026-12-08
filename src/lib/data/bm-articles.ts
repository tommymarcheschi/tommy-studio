/* ============================================================
   Bitcoin Magazine homepage (concept demo) — article pages.
   Every headline on the homepage gets a slug and a page at
   /bitcoin-magazine-demo/article/[slug]. The headlines themselves
   stay in src/lib/bm/data.ts (the mock CMS feed); this file turns
   them into full articles. The written text is in
   bm-article-copy.ts; an article with no entry there falls back
   to placeholder text. What a story carries between its
   paragraphs (pull quote, figures, key points, a table, the live
   chart) is in bm-article-extras.ts. The news is sample copy for a demo, not
   real reporting.
   ============================================================ */
import { lead, leadRelated, topStories, mostRead, river, incoming, opinion, fronts, type Story } from '$lib/bm/data';
import { filedAt, dayLabel, type Snapshot } from '$lib/bm/snapshot';
import { chapters } from '$lib/bm/anatomy';
import { COPY } from './bm-article-copy';
import { EXTRAS, type ArticleBlock } from './bm-article-extras';
import { allProducts } from './bm-store';

/** An article as the feed stores it: everything but the dates, which depend on when it is read. */
export interface Story0 {
	slug: string;
	title: string;
	dek: string;
	author: string;
	cat: string;
	tag?: string;
	read: number; // minutes
	/** minutes before "now" that the story was filed; drives ordering and the "2h ago" label */
	ago: number;
	/** what the article's picture is: a photograph, a product shot on the store's cream
	 *  plate, or a plate drawn from the article's own data (src/lib/bm/plate.ts) */
	art: 'photo' | 'product' | 'plate';
	/** what a drawn plate is seeded with. Fixed per article, so its drawing never changes as the chain moves on. */
	seed: number;
	/** which of the section's two plate drawings this article gets (plate.ts). They alternate
	 *  down each section's list, newest first, so neighbours never draw the same one. */
	motif: number;
	/** the image file, for a photo or a product shot; empty for a drawn plate */
	hero: string;
	/** a real image file for link previews (a drawn plate can't be one) */
	og: string;
	credit: string;
	body: string[];
	/** true when the body is placeholder text */
	placeholder: boolean;
	/** what the article carries between its paragraphs: pull quotes, the live chart, figures,
	 *  key points, tables (bm-article-extras.ts). Empty for most. */
	blocks: ArticleBlock[];
}
/** An article ready for a page: filed `ago` minutes before the page's clock (snapshot.ts). */
export interface Article extends Story0 {
	/** display date, e.g. "December 2, 2026" */
	date: string;
	/** machine date for <time>, e.g. "2026-12-02" */
	iso: string;
	/** the block the story was filed at: the paper is dated in blocks */
	block: number;
}
type Clock = Pick<Snapshot, 'now' | 'tip'>;
const dated = (a: Story0, at: Clock): Article => ({ ...a, ...filedAt(a.ago, at) });

export const ARTICLE_PATH = '/bitcoin-magazine-demo/article';
export const slugify = (t: string) =>
	t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// The section fronts on the homepage carry shortened versions of headlines that
// also run in full elsewhere ("…Leave Hut 8 Sites" / "…Leave Hut 8 Mining Sites").
// Those are one story: the short form's slug points at the full article.
const alias = new Map<string, string>();
// short forms that reword the headline instead of trimming it
const REWORDED: Record<string, string> = {
	'bitcoin-core-31-0-rc-brings-faster-initial-block-download': 'bitcoin-core-31-0-release-candidate-lands-with-faster-initial-block-download'
};
// one headline is a short form of another when every word of it appears in the other
const shortFormOf = (a: string, b: string) => {
	const [short, long] = a.length <= b.length ? [a, b] : [b, a];
	const words = new Set(long.split('-'));
	return short.split('-').every((w) => words.has(w));
};
/** Link for a homepage headline. Two lists carrying the same headline share one page. */
export const articleHref = (title: string) => {
	const slug = slugify(title);
	return `${ARTICLE_PATH}/${alias.get(slug) ?? slug}`;
};

/* ---------- sections: each one has a page listing its articles ---------- */
export const MAG_PATH = '/bitcoin-magazine-demo';
export const SECTIONS: { name: string; blurb: string }[] = [
	{ name: 'News', blurb: 'Everything filed today, newest first' },
	{ name: 'Markets', blurb: 'Price, flows & treasuries' },
	{ name: 'Policy', blurb: 'Law, regulation & the state' },
	{ name: 'Technology', blurb: 'Protocol, wallets & Lightning' },
	{ name: 'Mining', blurb: 'Hashrate, energy & miners' },
	{ name: 'Culture', blurb: 'Art, print & the people' },
	{ name: 'Opinion', blurb: 'Columns from the editors' },
	{ name: 'Learn', blurb: 'Bitcoin’s anatomy, explained' }
];
export const findSection = (slug: string) => SECTIONS.find((s) => s.name.toLowerCase() === slug.toLowerCase());
export const BMTV_PATH = `${MAG_PATH}/bmtv`;
/** Where a section name leads: its own page. BMTV, Print and Shop (the store) have pages of their own. */
export const sectionHref = (name: string) =>
	name === 'BMTV' ? BMTV_PATH : name === 'Print' ? `${MAG_PATH}/print` : name === 'Shop' ? `${MAG_PATH}/store` : `${MAG_PATH}/section/${name.toLowerCase()}`;

/* ---------- pictures ----------
   There are four event photographs in the repo. The lead story carries one in the
   feed; the other three are given to one story each, so a photograph never shows
   twice on a screen. Stories about something the store has photographed use that
   product shot. Every other article gets a plate drawn from its own data. */
type Picture = Pick<Story0, 'art' | 'hero' | 'credit'>;
const bySlug = <T>(byTitle: Record<string, T>) => Object.fromEntries(Object.entries(byTitle).map(([t, v]) => [slugify(t), v]));
const PHOTOS: Record<string, { src: string; credit: string }> = bySlug({
	'Texas Strategic Bitcoin Reserve Makes Its Second Purchase': { src: '/b27/b25-crowd.webp', credit: 'The main stage crowd at Bitcoin 2025, Las Vegas. Photo: Bitcoin Magazine' },
	'The MSCI Exit Was the Best Thing to Happen to Treasury Companies': { src: '/b27/b24-crowd.webp', credit: 'Attendees at Bitcoin 2024, Nashville. Photo: Bitcoin Magazine' },
	'The Bitcoin Library Movement Opens Its 100th Branch — in Lagos': { src: '/b27/hero-poster.webp', credit: 'Photo: Bitcoin Magazine' }
});
// stories with no product shot in the feed that are plainly about one
const SHOTS: Record<string, string> = bySlug({
	'Inside the Print Shop: How Issue #1 Became Bitcoin’s Rarest Artifact': '/bmag/products/p46.webp',
	'Why We Still Print a Bitcoin Magazine in 2026': '/bmag/products/p8.webp'
});
/** link previews for an article with a drawn plate */
const OG_FALLBACK = '/b27/hero-poster.webp';
function picture(slug: string, s: Partial<Story>): Picture {
	if (s.img?.startsWith('/b27/')) return { art: 'photo', hero: s.img, credit: s.credit ?? 'Photo: Bitcoin Magazine' };
	const photo = PHOTOS[slug];
	if (photo) return { art: 'photo', hero: photo.src, credit: photo.credit };
	const shot = s.img?.startsWith('/bmag/products/') ? s.img : SHOTS[slug];
	if (shot) {
		const p = allProducts.find((x) => x.img === shot);
		return { art: 'product', hero: shot, credit: p ? `${p.title}, from the Bitcoin Magazine Store` : 'From the Bitcoin Magazine Store' };
	}
	return { art: 'plate', hero: '', credit: 'Illustration: Bitcoin Magazine' };
}

const LOREM = [
	'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum, sed posuere consectetur est at lobortis.',
	'Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper. Aenean lacinia bibendum nulla sed consectetur, and maecenas faucibus mollis interdum.',
	'Nullam quis risus eget urna mollis ornare vel eu leo. Curabitur blandit tempus porttitor. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Etiam porta sem malesuada magna mollis euismod.',
	'Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.'
];

/** Sample copy for the lead story. Illustrative only: figures match the demo homepage, not a real market day. */
const LEAD_BODY = [
	'Bitcoin pushed back toward $61,000 on Wednesday, erasing most of the week’s losses in a single session and pulling the companies that hold it on their balance sheets higher with it. The move began in Asian trading hours and gathered pace once U.S. equity markets opened, leaving the price up a little more than 3% on the day.',
	'The sharpest reaction was in Strategy, the largest corporate holder of bitcoin, whose shares rose more than 8%. For months the stock had traded under the threat of removal from MSCI’s flagship indexes, a change that would have forced index-tracking funds to sell. With that question now settled, the forced-selling scenario that many desks had modeled is off the table, and the stock is trading on its bitcoin again rather than on its index status.',
	'The relief spread across the treasury-company trade. Smaller firms that copied the same playbook had been marked down in sympathy, on the assumption that whatever applied to the largest holder would eventually apply to them. Several of them posted their best day in a month. Miners were the exception: with hashprice at a cycle low and difficulty adjusting upward again, the sector lagged the rally.',
	'Spot exchange-traded funds told a similar story. Net flows turned positive for a third straight session, and trading volume in the largest fund ran well above its thirty-day average. That matters because the selling of the past two weeks was led by the same vehicles; a rally that arrives without ETF demand tends not to last, and this one has it.',
	'On-chain, the picture is calmer than the price chart suggests. Fees remain low, at around 6 sat/vB, and the share of supply that has not moved in more than a year barely changed through the drawdown. Long-term holders, in other words, did not sell the dip, which left a thinner order book for buyers to push against once sentiment turned.',
	'Whether the move holds will depend on the next few sessions. The price is now pressing against the level where it failed twice in November, and a close above it would put the autumn range back in play. A third rejection would leave bitcoin where it started the week: range-bound, waiting for a reason. For now, the reason arrived from an index committee rather than from the chain.'
];

function build(): Story0[] {
	const seen = new Set<string>();
	const out: Story0[] = [];
	const add = (s: Pick<Story, 'title' | 'author' | 'ago' | 'cat'> & Partial<Story>, extra: Partial<Story0> = {}) => {
		const slug = slugify(s.title);
		if (seen.has(slug)) return;
		seen.add(slug);
		const twin = REWORDED[slug] ?? out.find((o) => shortFormOf(o.slug, slug))?.slug;
		if (twin) return void alias.set(slug, twin);
		const isLead = s.id === 'lead';
		const copy = COPY[slug];
		const pic = picture(slug, s);
		out.push({
			slug,
			title: s.title,
			dek: s.dek ?? copy?.dek ?? 'Placeholder standfirst for this demo article. A real one would sum the story up in a sentence or two.',
			author: s.author,
			cat: s.cat,
			tag: s.tag,
			read: s.read ?? 4,
			ago: s.ago,
			...pic,
			seed: 977_614 - Math.round(s.ago / 10),
			motif: 0,
			og: pic.hero || OG_FALLBACK,
			body: isLead ? LEAD_BODY : (copy?.body ?? LOREM),
			placeholder: !isLead && !copy,
			blocks: EXTRAS[slug] ?? [],
			...extra
		});
	};
	for (const s of [lead, ...leadRelated, ...topStories, ...river, ...incoming, ...mostRead, ...fronts.flatMap((f) => f.stories)]) add(s);
	opinion.forEach((o, i) => add({ title: o.title, author: o.author, ago: 300 + i * 700, cat: 'Opinion' }, { dek: o.quote, read: 5 }));
	// the explainers linked from Bitcoin's anatomy
	chapters.forEach((c, ci) =>
		c.articles.forEach((x, xi) =>
			add(
				{ title: x.title, author: x.author, ago: 4000 + (ci * 3 + xi) * 1440, cat: 'Learn' as Story['cat'], read: x.read },
				{ dek: `${x.level}: part of the “${c.title}” chapter of Bitcoin’s anatomy.`, tag: x.level }
			)
		)
	);
	// alternate the two plate drawings down each section, in the order its page lists them
	const turn = new Map<string, number>();
	for (const a of [...out].sort((x, y) => x.ago - y.ago)) {
		if (a.art !== 'plate') continue;
		a.motif = (turn.get(a.cat) ?? 0) % 2;
		turn.set(a.cat, a.motif + 1);
	}
	return out;
}

/** Every article, undated. Pages take theirs through the functions below, which date them against the page's clock. */
export const articles: Story0[] = build();
export const articleAliases = alias;
export const findArticle = (slug: string, at: Clock): Article | undefined => {
	const a = articles.find((x) => x.slug === (alias.get(slug) ?? slug));
	return a && dated(a, at);
};

/** A section's articles, newest first. News is the whole paper, minus the columns and the explainers. */
export function sectionArticles(name: string, at: Clock): Article[] {
	const list = name === 'News' ? articles.filter((a) => a.cat !== 'Opinion' && a.cat !== 'Learn') : articles.filter((a) => a.cat === name);
	return [...list].sort((a, b) => a.ago - b.ago).map((a) => dated(a, at));
}
/** "14m ago" today, a date after that. */
export const whenLabel = (a: { ago: number }, now: number) =>
	a.ago < 1 ? 'Just now' : a.ago < 60 ? `${a.ago}m ago` : a.ago < 1440 ? `${Math.floor(a.ago / 60)}h ago` : dayLabel(now - a.ago * 60_000);

/** "More from Bitcoin Magazine": the same section first, then the newest of the rest. */
export function moreArticles(a: Story0, at: Clock, n = 4): Article[] {
	const others = articles.filter((o) => o.slug !== a.slug);
	return [...others.filter((o) => o.cat === a.cat), ...others.filter((o) => o.cat !== a.cat)].slice(0, n).map((o) => dated(o, at));
}
