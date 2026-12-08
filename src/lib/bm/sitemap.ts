/* ============================================================
   Bitcoin Magazine (concept demo) — the site map, as data.

   Every page the finished site has: the paper, the store and the
   plumbing around them. For each one: its address, whether this
   demo has built it, and the tables it reads (the schema is
   supabase/migrations/*_bm_cms.sql; the functions that will query
   them are in src/lib/bm/cms.ts).

   The /sitemap page draws this. Add a page to the site, add its
   line here.
   ============================================================ */
import { MAG_PATH, BMTV_PATH, ARTICLE_PATH } from '$lib/data/bm-articles';
import { STORE_PATH, SUBSCRIBE_HREF } from '$lib/data/bm-store';
import { EPISODE_LIST, episodeHref } from './cms';

export type PageStatus =
	/** has a page in this demo */
	| 'built'
	/** needs the backend first: sign-in, payment, an editor */
	| 'backend'
	/** lives on another BTC Inc. site and stays there */
	| 'external';

export interface SitePage {
	/** the address pattern, e.g. /article/[slug] */
	path: string;
	title: string;
	/** one line on what the page is for */
	what: string;
	status: PageStatus;
	/** a real address to open: an example for a pattern, or the other site */
	href?: string;
	/** the tables it reads (or writes, marked +) */
	tables: string[];
}
export interface SiteGroup {
	name: string;
	/** which site's addresses these are */
	base: string;
	pages: SitePage[];
}

const m = (p: string) => `${MAG_PATH}${p}`;
const s = (p: string) => `${STORE_PATH}${p}`;

export const SITEMAP: SiteGroup[] = [
	{
		name: 'The paper',
		base: MAG_PATH,
		pages: [
			{ path: '/', title: 'Front page', what: 'The lead, top stories, The Chain, the latest, BMTV, opinion, section fronts, print and the newsletter', status: 'built', href: m(''), tables: ['placements', 'articles', 'episodes', 'issues'] },
			{ path: '/section/[name]', title: 'Section front', what: 'Everything filed under one section, newest first', status: 'built', href: m('/section/markets'), tables: ['sections', 'articles', 'placements'] },
			{ path: '/article/[slug]', title: 'Article', what: 'One story: text, figures, tables, pull quotes, the live chart', status: 'built', href: `${ARTICLE_PATH}/bitcoin-climbs-near-61-000-as-strategy-jumps-following-msci-exit`, tables: ['articles', 'authors', 'media', 'article_topics'] },
			{ path: '/author/[slug]', title: 'Author', what: 'A byline: who they are and what they have filed', status: 'built', href: m('/author/shinobi'), tables: ['authors', 'articles'] },
			{ path: '/authors', title: 'Masthead', what: 'Everyone with a byline', status: 'built', href: m('/authors'), tables: ['authors'] },
			{ path: '/topic/[slug]', title: 'Topic', what: 'A subject that runs across sections', status: 'built', href: m('/topic/quantum'), tables: ['topics', 'article_topics', 'articles'] },
			{ path: '/topics', title: 'All topics', what: 'The subjects the paper keeps returning to', status: 'built', href: m('/topics'), tables: ['topics'] },
			{ path: '/search?q=', title: 'Search', what: 'Results for a query, linkable and server-rendered (the ⌘K palette is the fast way in)', status: 'built', href: m('/search?q=quantum'), tables: ['articles.search'] },
			{ path: '/feed.xml', title: 'RSS feed', what: 'The newest thirty articles, for readers and aggregators', status: 'built', href: m('/feed.xml'), tables: ['articles'] },
			{ path: '/sitemap.xml', title: 'XML site map', what: 'Every page for search engines, with Google News markup on the last two days of stories', status: 'built', href: m('/sitemap.xml'), tables: ['articles', 'authors', 'topics', 'episodes', 'products'] },
			{ path: '/advertise', title: 'Advertise', what: 'Every placement on the site, BMTV and the Brief, the house rules, and the ad map (?admap on any page) that outlines them', status: 'built', href: m('/advertise'), tables: ['placements'] }
		]
	},
	{
		name: 'Watch & listen',
		base: MAG_PATH,
		pages: [
			{ path: '/bmtv', title: 'BMTV', what: 'One show, live weekdays at 9:30 AM ET: the player (live, or the latest episode), this week, the clips and recent episodes', status: 'built', href: BMTV_PATH, tables: ['shows', 'episodes'] },
			{ path: '/bmtv/[slug]', title: 'Episode', what: 'One episode, and what to watch next', status: 'built', href: episodeHref(EPISODE_LIST[1]), tables: ['episodes', 'shows'] },
			{ path: 'Podcast', title: 'Bitcoin Magazine Podcast', what: 'Stays on Spotify and Apple Podcasts', status: 'external', href: 'https://open.spotify.com/show/1IxBiqXrUwWUgwiQwKWwxk', tables: [] }
		]
	},
	{
		name: 'Learn',
		base: MAG_PATH,
		pages: [
			{ path: '/anatomy', title: 'Bitcoin’s anatomy', what: 'The explainer hub: six chapters, vital signs, a reading list', status: 'built', href: m('/anatomy'), tables: ['learn_chapters', 'articles', 'glossary_terms'] },
			{ path: '/section/learn', title: 'Guides', what: 'Every explainer, newest first', status: 'built', href: m('/section/learn'), tables: ['articles'] },
			{ path: '/glossary', title: 'Glossary', what: 'Bitcoin’s vocabulary, one sentence a term', status: 'built', href: m('/glossary'), tables: ['glossary_terms', 'learn_chapters'] },
			{ path: 'Pro', title: 'Bitcoin Magazine Pro', what: 'Market data and research, on its own site', status: 'external', href: 'https://www.bitcoinmagazinepro.com/', tables: [] }
		]
	},
	{
		name: 'Print & newsletter',
		base: MAG_PATH,
		pages: [
			{ path: '/print', title: 'The print edition', what: 'The current issue, the archive in print, the subscription', status: 'built', href: m('/print'), tables: ['issues', 'products', 'product_variants'] },
			{ path: '/newsletter', title: 'The Bitcoin Brief', what: 'The daily newsletter: sign-up and this morning’s edition', status: 'built', href: m('/newsletter'), tables: ['newsletters', 'articles', '+newsletter_subscribers'] },
			{ path: 'Subscribe', title: 'Subscribe to print', what: 'The annual subscription, sold by the store', status: 'built', href: SUBSCRIBE_HREF, tables: ['products', 'product_variants'] }
		]
	},
	{
		name: 'The store',
		base: STORE_PATH,
		pages: [
			{ path: '/', title: 'Store front', what: 'The catalogue, the Vault and the bag', status: 'built', href: s(''), tables: ['products', 'product_variants', 'auctions'] },
			{ path: '/?cat=[category]', title: 'Category', what: 'One shelf: issues, books, prints, hardware, collectibles', status: 'built', href: s('?cat=Books'), tables: ['products'] },
			{ path: '/p/[slug]', title: 'Product', what: 'One item: pictures, formats, what is included', status: 'built', href: s('/p/the-quantum-issue-42'), tables: ['products', 'product_variants', 'media'] },
			{ path: '/checkout', title: 'Checkout', what: 'The bag as an order: contact, shipping and the three ways to pay. Payment itself needs the backend', status: 'built', href: s('/checkout'), tables: ['product_variants', '+orders', '+order_items'] },
			{ path: '/help', title: 'Help', what: 'Shipping, returns, paying in bitcoin, subscriptions', status: 'built', href: s('/help'), tables: [] },
			{ path: '/admin', title: 'Store admin', what: 'Orders, shipping, products, customers, print subscribers and discount codes, on sample data. Subscriptions and codes need tables of their own', status: 'built', href: s('/admin'), tables: ['+products', '+product_variants', '+orders', 'order_items', 'profiles'] },
			{ path: '/orders/[id]', title: 'Order', what: 'A receipt and where the parcel is', status: 'backend', tables: ['orders', 'order_items'] },
			{ path: '/auction/[slug]', title: 'Auction lot', what: 'Live bidding on a Vault piece', status: 'backend', tables: ['auctions', 'bids', 'products'] }
		]
	},
	{
		name: 'Readers',
		base: MAG_PATH,
		pages: [
			{ path: '/account', title: 'Account', what: 'Sign in, saved stories, subscription and orders. “Sign in” says so today', status: 'backend', tables: ['profiles', 'saved_articles', 'orders'] },
			{ path: '/desk', title: 'The desk', what: 'Where editors write, schedule and pin stories: the part that replaces the WordPress admin', status: 'backend', tables: ['+articles', '+placements', '+media', '+products'] }
		]
	},
	{
		name: 'The site itself',
		base: MAG_PATH,
		pages: [
			{ path: '/sitemap', title: 'Site map', what: 'This page', status: 'built', href: m('/sitemap'), tables: [] },
			{ path: 'Offline', title: 'Offline', what: 'What the installed app shows with no connection, for a page never opened on the device', status: 'built', href: '/bm-app/offline.html', tables: [] },
			{ path: '404', title: 'Not found', what: 'Any address that leads nowhere, in the site’s own frame', status: 'built', href: m('/nothing-here'), tables: ['redirects'] },
			{ path: 'About', title: 'About, contact, careers', what: 'BTC Inc. pages', status: 'external', href: 'https://b.tc/about', tables: [] },
			{ path: 'Advertise', title: 'Advertise', what: 'BTC Inc. page', status: 'external', href: 'https://b.tc/advertise', tables: [] },
			{ path: 'Legal', title: 'Terms and privacy', what: 'BTC Inc. pages', status: 'external', href: 'https://b.tc/terms', tables: [] }
		]
	}
];

export const sitePages = SITEMAP.flatMap((g) => g.pages);
export const siteCounts = {
	built: sitePages.filter((p) => p.status === 'built').length,
	backend: sitePages.filter((p) => p.status === 'backend').length,
	external: sitePages.filter((p) => p.status === 'external').length
};
