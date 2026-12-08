/* ============================================================
   Bitcoin Magazine (concept demo) — what the site sells, as data.

   Every place a brand can appear: the sponsorships (BMTV, the
   market data, Bitcoin's anatomy, the Brief), the two display
   sizes and the native units. Each page that carries one wraps it
   in <Placement id> (Placement.svelte), the /advertise page lists
   them all, and the ad map (?admap on any page) outlines them, so
   "if we sell an ad, where does it go?" has one answer.

   The house rules at the bottom are the promise to readers: no ads
   in the nav or the masthead, none inside an article's text,
   every one labelled, its space held so nothing jumps.

   Real build: a `placements` table (who bought what, from when to
   when, the creative) read by the same ids.
   ============================================================ */
import { MAG_PATH, BMTV_PATH, ARTICLE_PATH } from '$lib/data/bm-articles';

export type AdKind = 'Sponsorship' | 'Display' | 'Native' | 'Video';

/** where on its page a placement sits, for the little page drawings on /advertise */
export type Wire = { page: keyof typeof WIRES; row: string; part?: 'main' | 'rail' };

export interface Placement {
	id: string;
	name: string;
	kind: AdKind;
	/** the unit: a logo lockup, 970 × 250, a story-shaped card */
	format: string;
	/** the page it is on */
	page: string;
	/** where on that page, in a sentence */
	where: string;
	/** the brand that holds it today; none means it is open */
	sold?: string;
	/** how it is bought */
	buy: string;
	/** one line for the sales conversation */
	pitch: string;
	/** a page to see it on (the ad map opens there with it outlined) */
	href: string;
	wire: Wire;
}

export const PLACEMENTS: Placement[] = [
	{
		id: 'bmtv-presenting',
		name: 'BMTV presenting sponsor',
		kind: 'Sponsorship',
		format: 'Logo lockup + on-player bug',
		page: 'Homepage and BMTV',
		where: 'On the BMTV band, the first thing below the fold on the homepage, on the player itself and across the BMTV page',
		sold: 'Cash App',
		buy: 'Flat fee · quarterly',
		pitch: 'The one brand beside the show, every weekday, on the site and on the stream.',
		href: MAG_PATH,
		wire: { page: 'home', row: 'bmtv' }
	},
	{
		id: 'bmtv-partners',
		name: 'BMTV partners',
		kind: 'Sponsorship',
		format: 'Logo in a rotating row · 6 seats',
		page: 'Homepage and BMTV',
		where: 'The partner row under the BMTV band and on the BMTV page. Logos cycle; each seat gets equal time',
		buy: 'Flat fee · monthly, per seat',
		pitch: 'A smaller way into BMTV, sold by the seat.',
		href: MAG_PATH,
		wire: { page: 'home', row: 'bmtv' }
	},
	{
		id: 'bmtv-reads',
		name: 'BMTV live reads and pre-roll',
		kind: 'Video',
		format: '15–30 s pre-roll · 60 s host read',
		page: 'The stream (X, YouTube, Rumble)',
		where: 'Inside the show, wherever it is watched. Not on the site: the homepage player plays the show itself',
		buy: 'Per episode or per week',
		pitch: 'The hosts say your name to everyone watching live and on replay.',
		href: BMTV_PATH,
		wire: { page: 'bmtv', row: 'player' }
	},
	{
		id: 'market-data',
		name: 'Market data presented by',
		kind: 'Sponsorship',
		format: 'Logo lockup',
		page: 'Homepage, articles',
		where: 'On the market dashboard in The Chain, the price chart in articles and the Markets panel beside Latest',
		sold: 'Cash App',
		buy: 'Flat fee · quarterly',
		pitch: 'Next to the bitcoin price, the number every reader checks.',
		href: `${MAG_PATH}#chain`,
		wire: { page: 'home', row: 'chain' }
	},
	{
		id: 'home-native',
		name: 'Sponsored story in Latest',
		kind: 'Native',
		format: 'A story-shaped card, labelled Sponsored',
		page: 'Homepage',
		where: 'Fourth in the Latest feed. One per page, and it never looks like reporting: tinted, labelled, the partner named',
		buy: 'Flat fee · weekly',
		pitch: 'Your story in the paper’s own type, read where the news is read.',
		href: `${MAG_PATH}#latest`,
		wire: { page: 'home', row: 'latest', part: 'main' }
	},
	{
		id: 'home-rail',
		name: 'Latest sidebar',
		kind: 'Display',
		format: '300 × 250',
		page: 'Homepage',
		where: 'Under the Markets panel, beside the Latest feed',
		buy: 'CPM',
		pitch: 'The standard box, in the one column readers keep in view.',
		href: `${MAG_PATH}#latest`,
		wire: { page: 'home', row: 'latest', part: 'rail' }
	},
	{
		id: 'home-billboard',
		name: 'Homepage billboard',
		kind: 'Display',
		format: '970 × 250 · 300 × 250 on phones',
		page: 'Homepage',
		where: 'Between Opinion and the section fronts, with room around it. One per page',
		buy: 'CPM, or a day’s takeover at a flat fee',
		pitch: 'The biggest unit on the site, given a row of its own.',
		href: `${MAG_PATH}#opinion`,
		wire: { page: 'home', row: 'billboard' }
	},
	{
		id: 'article-partner',
		name: 'Partner content after an article',
		kind: 'Native',
		format: 'A card at prose width, labelled Partner content',
		page: 'Every article',
		where: 'After the last paragraph and before Read next. Never inside the text',
		buy: 'CPM, or a section at a flat fee',
		pitch: 'Met at the moment a reader has finished and is choosing what next.',
		href: `${ARTICLE_PATH}/bitcoin-climbs-near-61-000-as-strategy-jumps-following-msci-exit`,
		wire: { page: 'article', row: 'partner' }
	},
	{
		id: 'anatomy-sponsor',
		name: 'Bitcoin’s anatomy, brought to you by',
		kind: 'Sponsorship',
		format: 'Logo lockup',
		page: 'Bitcoin’s anatomy',
		where: 'Under the hub’s title. One brand for the whole explainer',
		buy: 'Flat fee · yearly',
		pitch: 'Put your name on how Bitcoin works. The page people send to someone new.',
		href: `${MAG_PATH}/anatomy`,
		wire: { page: 'anatomy', row: 'hero' }
	},
	{
		id: 'brief-sponsor',
		name: 'The Bitcoin Brief, presented by',
		kind: 'Sponsorship',
		format: 'Logo line under the masthead',
		page: 'The daily newsletter',
		where: 'At the top of every morning’s email, and on its preview on the homepage',
		buy: 'Flat fee · weekly',
		pitch: 'First thing in the inbox, before the market opens.',
		href: `${MAG_PATH}#newsletter`,
		wire: { page: 'brief', row: 'sponsor' }
	}
];

export const placement = (id: string) => PLACEMENTS.find((p) => p.id === id);

/** the rough shape of each page with a placement, top to bottom, for the drawings on /advertise */
export const WIRES = {
	home: [
		{ k: 'nav', label: 'Masthead + nav', h: 5 },
		{ k: 'front', label: 'Top stories', h: 16, rail: true },
		{ k: 'bmtv', label: 'BMTV', h: 11 },
		{ k: 'chain', label: 'The Chain', h: 10 },
		{ k: 'latest', label: 'Latest', h: 16, rail: true },
		{ k: 'x', label: 'On X', h: 6 },
		{ k: 'opinion', label: 'Opinion', h: 7 },
		{ k: 'billboard', label: 'Billboard', h: 5 },
		{ k: 'fronts', label: 'Sections', h: 9 },
		{ k: 'foot', label: 'Footer', h: 6 }
	],
	article: [
		{ k: 'nav', label: 'Masthead + nav', h: 5 },
		{ k: 'head', label: 'Headline', h: 9 },
		{ k: 'hero', label: 'Picture', h: 14 },
		{ k: 'prose', label: 'The article', h: 26 },
		{ k: 'partner', label: 'Partner content', h: 6 },
		{ k: 'next', label: 'Read next', h: 6 },
		{ k: 'foot', label: 'Footer', h: 6 }
	],
	bmtv: [
		{ k: 'nav', label: 'Masthead + nav', h: 5 },
		{ k: 'head', label: 'BMTV', h: 8 },
		{ k: 'player', label: 'The show', h: 18, rail: true },
		{ k: 'partners', label: 'Partners', h: 5 },
		{ k: 'eps', label: 'Episodes', h: 18 },
		{ k: 'foot', label: 'Footer', h: 6 }
	],
	anatomy: [
		{ k: 'nav', label: 'Masthead + nav', h: 5 },
		{ k: 'hero', label: 'Title + block', h: 18 },
		{ k: 'index', label: 'Chapters', h: 4 },
		{ k: 'vitals', label: 'Vital signs', h: 12 },
		{ k: 'chapters', label: 'Six chapters', h: 26 },
		{ k: 'foot', label: 'Footer', h: 6 }
	],
	brief: [
		{ k: 'head', label: 'The Bitcoin Brief', h: 7 },
		{ k: 'sponsor', label: 'Presented by', h: 4 },
		{ k: 'price', label: 'The open', h: 6 },
		{ k: 'stories', label: 'Three stories', h: 20 },
		{ k: 'foot', label: 'Sign-off', h: 5 }
	]
} as const;

/** the promise to readers, printed on /advertise */
export const HOUSE_RULES = [
	{ t: 'Never in the nav or the masthead.', d: 'The top of every page belongs to the news.' },
	{ t: 'Never inside an article’s text.', d: 'Ads sit after the last paragraph or beside it, never between two.' },
	{ t: 'Always labelled.', d: 'Advertisement, Sponsored, Partner content or Presented by, every time.' },
	{ t: 'The space is held.', d: 'Each slot keeps its size before the ad loads, so the page never jumps.' },
	{ t: 'Nothing in the way.', d: 'No pop-ups, interstitials, sticky banners, or sound that plays on its own.' },
	{ t: 'One display ad per screen.', d: 'Room around every unit, so the ad is seen and the page still reads.' }
];

/**
 * The sample partner logos in BMTV's rotating row. Placeholders, on purpose:
 * they show the seats, not brands that have bought them.
 */
export const SAMPLE_PARTNERS = [
	{ name: 'Your brand', glyph: 'circle', type: 'sans' },
	{ name: 'Partner', glyph: 'square', type: 'serif' },
	{ name: 'Your logo', glyph: 'tri', type: 'mono' },
	{ name: 'Sponsor', glyph: 'bars', type: 'wide' },
	{ name: 'Brand name', glyph: 'ring', type: 'sans' },
	{ name: 'Logo here', glyph: 'diamond', type: 'serif' }
] as const;
export type SamplePartner = (typeof SAMPLE_PARTNERS)[number];

export const ADVERTISE_PATH = `${MAG_PATH}/advertise`;
/** a page with the ad map on, scrolled to one placement (admap.svelte.ts finds it by data-plc) */
export const mapHref = (p: Placement) => `${p.href.split('#')[0]}?admap=${p.id}`;
