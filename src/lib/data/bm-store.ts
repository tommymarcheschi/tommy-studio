/* ============================================================
   Bitcoin Magazine store (concept demo) — the shared catalogue.
   Both the store grid (/bitcoin-magazine-demo/store) and the product
   pages (/bitcoin-magazine-demo/store/p/[slug]) read from here, and
   both write the same saved bag. Products and prices are real items
   from the live store, used only to populate the layout. No checkout.
   ============================================================ */

/* The shape a store record takes. Written to match what a commerce backend
   returns rather than what the demo happens to need: categories are open-ended,
   images are optional, and a record can be a fixed-price product or an auction lot. */
export interface Product {
	id: string;
	/** URL slug of the product page; fixture records without a page leave it out */
	slug?: string;
	title: string;
	/** display price, already formatted ("$79.99", "From $21", "Free") */
	price: string;
	cat: string;
	tag?: string;
	blurb?: string;
	img?: string;
	/** formats to choose between; each carries its own price, so the bag shows the real figure */
	options?: { label: string; price: string }[];
	status?: 'sold_out' | 'preorder';
	/** units left, when the backend tracks stock */
	stock?: number;
	/** a subscription: how it bills ("Renews yearly"). Shown by the price and on the bag line, so it never reads as a one-off purchase */
	renews?: string;
	/** what the buyer gets, as short lines; the product page lists them under the description */
	includes?: string[];
	/** present when the record is an auction lot instead of a fixed-price product */
	auction?: { bid: string; bids: number; endsAt: number };
}

type Raw = Omit<Product, 'id' | 'slug'>;

const collectorsRaw: Raw[] = [
	{ title: 'Bitcoin Magazine Issue #1 · CGC 9.8', price: '$4,999', cat: 'Collectibles', img: '/bmag/products/p9.webp', tag: 'CGC 9.8 · Graded', blurb: 'The first issue of Bitcoin Magazine, graded 9.8 by CGC and sealed in its slab. The copy a collection is built around.' },
	{ title: 'Bitcoin Magazine Issue 1', price: '$2,100', cat: 'Issues', img: '/bmag/products/p46.webp', tag: '2012 · Historic', blurb: 'The first issue ever printed. A genuine artifact of Bitcoin history.' },
	{ title: '10th Anniversary Edition', price: '$249.99', cat: 'Issues', img: '/bmag/products/p8.webp', tag: 'Collector’s Edition', blurb: 'A collector’s edition marking ten years of Bitcoin Magazine in print, from the first issue in 2012 to the tenth anniversary.' },
	{ title: 'The Genesis Book · #1 Collector’s Package', price: '$5,000', cat: 'Books', img: '/bmag/products/p0.webp', tag: '#1 · Collector', blurb: 'Package number one of the collector’s release of The Genesis Book, Aaron van Wirdum’s history of the people and ideas that led to Bitcoin.' },
	{ title: 'Bitcoin War Bonds (2022) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p22.webp', tag: '#/256 · Limited', blurb: 'A limited fine-art print from 2022, numbered in an edition of 256. Made to be framed, not filed.' },
	{ title: 'The Magician (2025) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p31.webp', tag: '#/256 · Limited', blurb: 'A limited fine-art print from 2025, numbered in an edition of 256. Made to be framed, not filed.' }
];

const catalogRaw: Raw[] = [
	{ title: 'The Quantum Issue, #42', price: 'From $21', cat: 'Issues', img: '/bmag/products/p10.webp', tag: 'Current', options: [{ label: 'Standard', price: '$21' }, { label: 'Collector’s', price: '$49' }] },
	{ title: 'The 2036 Issue, #41', price: 'From $29', cat: 'Issues', img: '/bmag/products/p13.webp', options: [{ label: 'Standard', price: '$29' }, { label: 'Collector’s', price: '$59' }] },
	{ title: 'The Core Issue, #40', price: 'From $29', cat: 'Issues', img: '/bmag/products/p16.webp', options: [{ label: 'Standard', price: '$29' }, { label: 'Collector’s', price: '$59' }] },
	{ title: 'The El Salvador Issue, #24', price: '$79.99', cat: 'Issues', img: '/bmag/products/p7.webp', tag: 'Historic' },
	{ title: 'The Censorship Resistant Issue, #26', price: '$79.99', cat: 'Issues', img: '/bmag/products/p5.webp', tag: 'Historic' },
	{ title: 'To The Moon Issue, #25', price: '$79.99', cat: 'Issues', img: '/bmag/products/p6.webp', tag: 'Historic' },
	{
		title: 'Annual Subscription', price: '$79', cat: 'Issues', img: '/bmag/products/p45.webp', tag: 'Print + digital',
		renews: 'Renews yearly',
		blurb: 'A year of Bitcoin Magazine in print. Four issues, mailed to you as each one comes off the press, plus the digital edition of every issue.',
		includes: [
			'Four print issues a year, one each quarter',
			'The digital edition of each issue, the day it is published',
			'Your first issue is the current one. It ships within a week of your order',
			'Renews each year at $79. Cancel any time before the renewal date'
		]
	},
	{
		title: 'Collector’s Edition Subscription', price: '$155', cat: 'Issues', img: '/bmag/products/p42.webp', tag: 'Sealed copy',
		renews: 'Renews yearly',
		blurb: 'A year of the collector’s edition. Four issues with the limited-run cover, each one sealed and sent in a rigid mailer so it arrives in the condition it left the press.',
		includes: [
			'Four collector’s editions a year, one each quarter',
			'Limited-run cover, sealed, in a rigid mailer',
			'The digital edition of each issue, the day it is published',
			'Your first issue is the current collector’s edition. It ships within a week of your order',
			'Renews each year at $155. Cancel any time before the renewal date'
		]
	},
	{ title: 'The Genesis Book', price: '$16.99', cat: 'Books', img: '/bmag/products/p35.webp' },
	{ title: 'The Satoshi Papers', price: '$199.95', cat: 'Books', img: '/bmag/products/p32.webp' },
	{ title: 'Bitcoin Is Venice', price: '$17.99', cat: 'Books', img: '/bmag/products/p44.webp' },
	{ title: 'The Bitcoin Tao', price: '$145', cat: 'Books', img: '/bmag/products/p15.webp' },
	{ title: 'The Philosophy of Bitcoin', price: '$17.99', cat: 'Books', img: '/bmag/products/p40.webp' },
	{ title: 'Fiat Ruins Everything', price: '$17.99', cat: 'Books', img: '/bmag/products/p38.webp' },
	{ title: 'A Progressive’s Case For Bitcoin', price: '$14.99', cat: 'Books', img: '/bmag/products/p23.webp' },
	{ title: 'The Bitcoin-Dollar', price: '$15.99', cat: 'Books', img: '/bmag/products/p37.webp' },
	{ title: 'FAKEGENESIS (2022) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p24.webp', tag: '#/256 · Limited' },
	{ title: 'WORLD•LOVE•BITCOIN•PEACE Print', price: '$256', cat: 'Prints', img: '/bmag/products/p29.webp', tag: '#/69 · Limited', status: 'sold_out' },
	{ title: 'Magic Lantern Show (2024) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p30.webp', tag: '#/256 · Limited' },
	{ title: 'Fiat Land by Marcus Connor', price: '$121', cat: 'Prints', img: '/bmag/products/p19.webp', tag: 'Art print' },
	{ title: 'Blockstream Jade Plus', price: '$169', cat: 'Hardware', img: '/bmag/products/p18.webp', tag: 'Hardware wallet' },
	{ title: 'Blockstream Jade', price: '$67', cat: 'Hardware', img: '/bmag/products/p20.webp', tag: 'Hardware wallet' },
	{ title: 'Bitcoin 2025 Limited Edition Watch', price: '$1,299', cat: 'Collectibles', img: '/bmag/products/p25.webp', tag: 'Limited' },
	{ title: 'Bicycle® Bitcoin Playing Cards', price: '$40', cat: 'Collectibles', img: '/bmag/products/p21.webp' }
];

export const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withIds = (list: Raw[]): Product[] => list.map((p) => ({ ...p, id: slugify(p.title), slug: slugify(p.title) }));

export const demo = { catalog: withIds(catalogRaw), collectors: withIds(collectorsRaw) };
export const allProducts: Product[] = [...demo.catalog, ...demo.collectors];

/** the store is part of the magazine's site: same address, same nav ("Shop") */
export const STORE_PATH = '/bitcoin-magazine-demo/store';
export const productHref = (p: { slug?: string }) => `${STORE_PATH}/p/${p.slug}`;
export const findProduct = (slug: string) => allProducts.find((p) => p.slug === slug);
/** Where every "Subscribe" button leads: the annual print subscription. */
export const SUBSCRIBE_HREF = `${STORE_PATH}/p/${slugify('Annual Subscription')}`;

// what a product page says when the record has no description of its own
const SHELF: Record<string, string> = {
	Issues: 'A print issue of Bitcoin Magazine: long-form reporting, original art and no ads you didn’t ask for, on paper worth keeping.',
	Books: 'From Bitcoin Magazine Books, the publishing house behind the essential Bitcoin library.',
	Prints: 'Original art from the pages and covers of Bitcoin Magazine, printed for the wall.',
	Hardware: 'Open-source hardware for holding your own keys, shipped from the Bitcoin Magazine store.',
	Collectibles: 'A piece of Bitcoin culture for the shelf, the desk or the table.'
};
const ANY = 'An original piece from the Bitcoin Magazine store, fulfilled worldwide. Pay in Bitcoin over Lightning or on-chain, or with a card at checkout.';
export const describe = (p: Product) => p.blurb ?? SHELF[p.cat] ?? ANY;

/** "You might also like": the same shelf first, then the rest of the store. */
export function relatedProducts(p: Product, n = 4): Product[] {
	const others = allProducts.filter((o) => o.id !== p.id);
	return [...others.filter((o) => o.cat === p.cat), ...others.filter((o) => o.cat !== p.cat)].slice(0, n);
}

/* ---------- the bag: one saved list, shared by every store page ----------
   A line is keyed by product + chosen option, so a Standard and a Collector's
   copy of the same issue sit on their own rows. The line carries what it needs
   to render, so a saved bag survives the catalogue changing underneath it. */
export interface BagLine {
	key: string;
	title: string;
	option?: string;
	/** a line under the title for anything the buyer should not miss, e.g. "Renews yearly" */
	note?: string;
	price: string; // display price, e.g. "$21"
	unit: number; // numeric price for the subtotal
	img?: string;
	cat?: string;
	stock?: number;
	qty: number;
}
export const BAG_KEY = 'bmag-store-bag-v1';
export const amount = (price: string) => Number(price.replace(/[^0-9.]/g, '')) || 0;
export const money = (n: number) =>
	'$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export function readBag(): BagLine[] {
	try {
		const saved = JSON.parse(localStorage.getItem(BAG_KEY) ?? '[]');
		if (Array.isArray(saved)) return saved.filter((l) => l && typeof l.key === 'string' && typeof l.title === 'string' && l.qty > 0);
	} catch { /* storage blocked or bad JSON: start empty */ }
	return [];
}
export function writeBag(bag: BagLine[]) {
	try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch { /* storage blocked */ }
}
/** Add one of a product (in a chosen format) to a bag; returns false when stock is already used up. */
export function addToBag(bag: BagLine[], p: Product, opt?: { label: string; price: string }): boolean {
	const key = opt ? `${p.id}__${opt.label}` : p.id;
	const price = opt?.price ?? p.price;
	const line = bag.find((l) => l.key === key);
	if (line && line.stock != null && line.qty >= line.stock) return false;
	if (line) line.qty += 1;
	else bag.push({ key, title: p.title, option: opt?.label, note: p.renews, price, unit: amount(price), img: p.img, cat: p.cat, stock: p.stock, qty: 1 });
	return true;
}
