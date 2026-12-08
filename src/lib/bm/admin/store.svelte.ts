/* ============================================================
   Bitcoin Magazine store admin (concept demo) — the records.
   One object holds everything the admin shows: the catalogue
   (read from src/lib/data/bm-store.ts, the same records the
   store sells), and orders, customers, print subscribers and
   discount codes made up from a fixed seed so every visit sees
   the same store. Times are kept as minutes before the page's
   clock (`ago`), like the magazine's articles, so the server and
   the browser agree and "2h ago" is always true.
   Actions change the records in memory; a reload starts the
   store again. A real build reads and writes the shop tables
   in supabase/migrations/*_bm_cms.sql instead (products,
   variants, orders, order lines); customers, subscriptions,
   discount codes, shipping and the admin's finer order states
   still need tables or columns of their own there.
   Nothing here is a real customer, order or figure.
   ============================================================ */
import { allProducts, amount, slugify } from '$lib/data/bm-store';

/* ---------- small seeded generator (mulberry32) ---------- */
function rng(seed: number) {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const pick = <T>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
const MIN_DAY = 1440;

/* ---------- products ---------- */
export type Lifecycle = 'draft' | 'scheduled' | 'live' | 'sold_out' | 'archived';
export type SaleType = 'Product' | 'Subscription' | 'Edition' | 'Graded' | 'Preorder';
export interface AdminProduct {
	id: string;
	title: string;
	cat: string;
	img?: string;
	tag?: string;
	blurb?: string;
	/** base price in dollars; a product with formats starts here */
	price: number;
	options: { label: string; price: number }[];
	type: SaleType;
	status: Lifecycle;
	/** shown on the store; a live product can still be hidden while it is fixed */
	visible: boolean;
	/** null when the product doesn't track stock (subscriptions, print-on-demand) */
	stock: number | null;
	/** for a numbered edition, how many were made */
	edition?: number;
	lowAt: number;
	/** units sold in the last 30 days, counted from the orders */
	sold30: number;
	/** what those units brought in, in dollars (line prices, before discounts) */
	sales30: number;
	/** minutes since it was last changed */
	updated: number;
	/** minutes until a scheduled product goes live */
	goesLive?: number;
	renews?: string;
}

function seedProducts(): AdminProduct[] {
	const r = rng(4242);
	const list: AdminProduct[] = allProducts.map((p) => {
		const edition = p.tag?.match(/#\/(\d+)/)?.[1];
		const graded = /CGC|Historic|#1 · Collector/.test(p.tag ?? '');
		const type: SaleType = p.renews ? 'Subscription' : edition ? 'Edition' : graded ? 'Graded' : 'Product';
		const stock = p.renews ? null : graded ? 1 : edition ? Math.floor(4 + r() * 60) : Math.floor(3 + r() * 140);
		return {
			id: p.id,
			title: p.title,
			cat: p.cat,
			img: p.img,
			tag: p.tag,
			blurb: p.blurb,
			price: amount(p.options?.[0]?.price ?? p.price),
			options: (p.options ?? []).map((o) => ({ label: o.label, price: amount(o.price) })),
			type,
			// the store's own records say what is sold out (src/lib/data/bm-store.ts)
			status: p.status === 'sold_out' ? 'sold_out' : 'live',
			visible: true,
			stock: p.status === 'sold_out' ? 0 : stock,
			edition: edition ? Number(edition) : undefined,
			lowAt: graded ? 0 : edition ? 10 : 15,
			// for now a demand weight for drawing the sample orders; seed() then counts the real figure
			sold30: graded ? 0 : Math.floor(r() * (p.cat === 'Issues' ? 140 : 40)),
			sales30: 0,
			updated: Math.floor(r() * 30 * MIN_DAY),
			renews: p.renews
		};
	});
	// a few states a real catalogue is always in
	const set = (title: string, patch: Partial<AdminProduct>) => Object.assign(list.find((p) => p.title === title)!, patch);
	set('The Quantum Issue, #42', { stock: 412, sold30: 386, updated: 180 });
	set('Blockstream Jade', { stock: 4, sold30: 31 });
	set('WORLD•LOVE•BITCOIN•PEACE Print', { sold30: 7 });
	set('Bitcoin 2025 Limited Edition Watch', { stock: 2, sold30: 3 });
	list.unshift(
		{
			id: 'issue-43-the-sovereign-issue', title: 'The Sovereign Issue, #43', cat: 'Issues', img: undefined, tag: 'Preorder',
			blurb: 'Issue #43. Ships to subscribers first, in the new year.', price: 21, options: [{ label: 'Standard', price: 21 }, { label: 'Collector’s', price: 49 }],
			type: 'Preorder', status: 'scheduled', visible: true, stock: 2500, lowAt: 50, sold30: 0, sales30: 0, updated: 320, goesLive: 9 * MIN_DAY + 240
		},
		{
			id: 'genesis-book-signed', title: 'The Genesis Book · Signed by the Author', cat: 'Books', img: '/bmag/products/p35.webp', tag: 'Signed',
			price: 0, options: [], type: 'Edition', status: 'draft', visible: false, stock: 100, edition: 100, lowAt: 10, sold30: 0, sales30: 0, updated: 19 * MIN_DAY
		},
		{
			id: 'b27-poster', title: 'Bitcoin 2027 Nashville Poster', cat: 'Prints', img: '/b27/hero-poster.webp', tag: 'Event',
			blurb: 'The Bitcoin 2027 poster, printed on heavy matte stock.', price: 45, options: [], type: 'Product', status: 'draft', visible: false, stock: 300, lowAt: 20, sold30: 0, sales30: 0, updated: 90
		}
	);
	return list;
}

/** what needs a person to look at it */
export function attention(p: AdminProduct): string[] {
	const out: string[] = [];
	if (!p.img) out.push('No image');
	if (!p.price && !p.options.length) out.push('No price');
	if (p.status === 'live' && p.stock != null && p.stock > 0 && p.stock <= p.lowAt) out.push('Low stock');
	if (p.status === 'live' && p.stock === 0) out.push('Sold out, live');
	if (p.status === 'draft' && p.updated > 14 * MIN_DAY) out.push('Stale draft');
	if (p.status === 'live' && !p.visible) out.push('Hidden');
	return out;
}

/* ---------- customers ---------- */
const FIRST = ['Ava', 'Ben', 'Carmen', 'Dmitri', 'Elena', 'Femi', 'Grace', 'Hiro', 'Isla', 'Jonas', 'Kofi', 'Lena', 'Mateo', 'Nadia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sven', 'Tariq', 'Uma', 'Victor', 'Wren', 'Xavi', 'Yara', 'Zane', 'Alma', 'Bruno', 'Cleo', 'Dario', 'Esme', 'Felix', 'Gia', 'Hugo', 'Ines', 'Jude', 'Kai', 'Luz', 'Milo', 'Noor'];
const LAST = ['Okafor', 'Lindqvist', 'Moreau', 'Tanaka', 'Haddad', 'Novak', 'Reyes', 'Brennan', 'Achterberg', 'Silva', 'Kowalski', 'Mensah', 'Duarte', 'Ibsen', 'Varga', 'Castell', 'Nakamura', 'Ferrer', 'Odum', 'Pereira'];
/** a place in the US ships Ground Advantage; anywhere else ships international, with a customs form */
export const domestic = (place = '') => /, (TX|TN|FL|CO)$/.test(place);
const PLACES = ['Austin, TX', 'Nashville, TN', 'Lisbon, PT', 'Berlin, DE', 'San Salvador, SV', 'Toronto, CA', 'London, UK', 'Miami, FL', 'Denver, CO', 'Tokyo, JP', 'Lagos, NG', 'Prague, CZ'];
export type CustomerTag = 'Subscriber' | 'Collector' | 'Wholesale' | 'Staff' | 'Blocked';
export interface Customer {
	id: string;
	name: string;
	email: string;
	place: string;
	tags: CustomerTag[];
	joined: number;
	note?: string;
}

/* ---------- orders ---------- */
export type OrderStatus = 'awaiting' | 'paid' | 'label' | 'shipped' | 'delivered' | 'fulfilled' | 'pickup' | 'refunded' | 'cancelled';
export type Rail = 'Card' | 'Lightning' | 'On-chain' | 'Apple Pay';
export interface OrderLine { id: string; title: string; option?: string; qty: number; unit: number; img?: string; digital: boolean }
export interface OrderEvent { ago: number; what: string }
export interface Order {
	id: string;
	no: string;
	customer: string;
	lines: OrderLine[];
	subtotal: number;
	shipping: number;
	discount: number;
	code?: string;
	total: number;
	rail: Rail;
	status: OrderStatus;
	ago: number;
	/** a problem the shipping desk has to settle before a label can be made */
	issue?: string;
	tracking?: string;
	carrier?: string;
	events: OrderEvent[];
}
export const physical = (o: Order) => o.lines.some((l) => !l.digital);

/* ---------- subscriptions ---------- */
export type SubStatus = 'active' | 'past_due' | 'cancelled';
export interface Subscription {
	id: string;
	customer: string;
	plan: 'Annual' | 'Collector’s';
	status: SubStatus;
	started: number;
	/** minutes until renewal; negative once it is overdue */
	renews: number;
	issuesSent: number;
	place: string;
}

/* ---------- discount codes ---------- */
export type CodeKind = 'Percent' | 'Fixed' | 'Free shipping';
export interface Code {
	id: string;
	code: string;
	kind: CodeKind;
	value: number;
	/** minutes from now: negative is the past */
	starts: number;
	ends: number | null;
	limit: number | null;
	used: number;
	minOrder: number;
	note: string;
}
export type CodeStatus = 'active' | 'scheduled' | 'expired' | 'used_up';
export const codeStatus = (c: Code): CodeStatus =>
	c.limit != null && c.used >= c.limit ? 'used_up' : c.starts > 0 ? 'scheduled' : c.ends != null && c.ends <= 0 ? 'expired' : 'active';

/* ---------- activity ---------- */
export interface Activity { ago: number; kind: 'Sold' | 'Shipped' | 'Delivered' | 'Refunded' | 'Subscribed' | 'Edited' | 'Label'; who: string; what: string; amount?: number; href: string; img?: string }

/* ---------- build the store ---------- */
function seed() {
	const r = rng(2012);
	const products = seedProducts();

	// 420 people: every first name meets every surname at most once
	const customers: Customer[] = Array.from({ length: 420 }, (_, i) => {
		const f = FIRST[i % FIRST.length];
		const l = LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length];
		const tags: CustomerTag[] = [];
		if (r() < 0.62) tags.push('Subscriber');
		if (r() < 0.18) tags.push('Collector');
		if (i === 11) tags.push('Wholesale');
		if (i === 3) tags.push('Staff');
		if (i === 27) tags.push('Blocked');
		return { id: `c${100 + i}`, name: `${f} ${l}`, email: `${f}.${l}`.toLowerCase().replace(/[^a-z.]/g, '') + '@example.com', place: pick(r, PLACES), tags, joined: Math.floor(30 * MIN_DAY + r() * 900 * MIN_DAY) };
	});
	customers[27].note = 'Three chargebacks in 2026. Orders need a manual review.';

	const sellable = products.filter((p) => (p.status === 'live' || p.status === 'sold_out') && p.type !== 'Graded');
	const weighted = sellable.flatMap((p) => Array(Math.max(1, Math.round(p.sold30 / 20))).fill(p) as AdminProduct[]);
	const orders: Order[] = [];
	let ago = 6;
	// six months of orders, so every range on Analytics (up to 90 days) has a
	// full period before it to compare against
	for (let i = 0; ago < 182 * MIN_DAY; i++) {
		ago += Math.floor(4 + r() * r() * (i < 24 ? 260 : 1100)); // a busy last day, then the weeks before
		const who = customers[Math.floor(r() * 300)];
		const n = r() < 0.7 ? 1 : r() < 0.7 ? 2 : 3;
		const lines: OrderLine[] = [];
		for (let k = 0; k < n; k++) {
			const p = pick(r, weighted);
			if (lines.some((l) => l.id === p.id)) continue;
			const opt = p.options.length ? pick(r, p.options) : undefined;
			lines.push({ id: p.id, title: p.title, option: opt?.label, qty: p.type === 'Graded' || p.type === 'Subscription' ? 1 : r() < 0.85 ? 1 : 2, unit: opt?.price ?? p.price, img: p.img, digital: p.type === 'Subscription' });
		}
		const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0);
		const isPhys = lines.some((l) => !l.digital);
		const code = r() < 0.18 ? pick(r, ['SATOSHI10', 'PRINTNOTMONEY', 'B27NASH']) : undefined;
		const discount = code === 'SATOSHI10' ? Math.round(subtotal * 0.1 * 100) / 100 : code ? 5 : 0;
		const shipping = !isPhys ? 0 : subtotal >= 100 ? 0 : 6.95;
		const rail: Rail = r() < 0.38 ? 'Lightning' : r() < 0.25 ? 'On-chain' : r() < 0.3 ? 'Apple Pay' : 'Card';
		let status: OrderStatus;
		if (!isPhys) status = 'fulfilled';
		else if (ago < 30 * 60) status = r() < 0.75 ? 'paid' : 'label';
		else if (ago < 3 * MIN_DAY) status = r() < 0.3 ? 'label' : 'shipped';
		else if (ago < 8 * MIN_DAY) status = r() < 0.5 ? 'shipped' : 'delivered';
		else status = 'delivered';
		if (i === 9 || i === 40) status = 'refunded';
		if (i === 2) status = 'awaiting';
		if (i === 17) status = 'pickup';
		if (i === 61) status = 'cancelled';
		const no = `BM-${11_480 - i}`;
		const o: Order = {
			id: no.toLowerCase(), no, customer: who.id, lines, subtotal, shipping, discount, code,
			total: Math.round((subtotal + shipping - discount) * 100) / 100, rail, status, ago, events: []
		};
		if (['shipped', 'delivered'].includes(status)) {
			o.carrier = r() < 0.6 ? 'USPS' : 'UPS';
			o.tracking = o.carrier === 'USPS' ? `9400 1118 9922 ${Math.floor(1000 + r() * 8999)} ${Math.floor(1000 + r() * 8999)}` : `1Z 999 AA1 ${Math.floor(10 + r() * 89)} ${Math.floor(1000 + r() * 8999)} ${Math.floor(1000 + r() * 8999)}`;
		}
		o.events = timeline(o);
		orders.push(o);
	}

	// what sold in the last 30 days, from these orders, so Home, Products, Collections
	// and Analytics all tell the same story
	for (const p of products) { p.sold30 = 0; p.sales30 = 0; }
	for (const o of orders) {
		if (o.ago >= 30 * MIN_DAY || !counts(o)) continue;
		for (const l of o.lines) {
			const p = products.find((x) => x.id === l.id);
			if (p) { p.sold30 += l.qty; p.sales30 += l.unit * l.qty; }
		}
	}

	// two boxes the shipping desk can't label yet
	// (an address problem at home, a customs form abroad)
	const toShip = orders.filter((o) => o.status === 'paid' && physical(o));
	const place = (o: Order) => customers.find((c) => c.id === o.customer)?.place;
	const held: [Order | undefined, string][] = [
		[toShip.filter((o) => domestic(place(o)))[1], 'Address could not be verified: no apartment number'],
		[toShip.find((o) => !domestic(place(o)) && o.lines.some((l) => l.title.includes('Print'))) ?? toShip.find((o) => !domestic(place(o))), 'Customs form needs an HS code for the contents']
	];
	for (const [o, why] of held) if (o) { o.issue = why; o.events.unshift({ ago: Math.max(1, o.ago - 20), what: `Held: ${why}` }); }

	const subs: Subscription[] = customers
		.filter((c) => c.tags.includes('Subscriber'))
		.map((c, i) => {
			const started = Math.floor(20 * MIN_DAY + r() * 700 * MIN_DAY);
			const status: SubStatus = i % 37 === 4 ? 'past_due' : i % 7 === 5 ? 'cancelled' : 'active';
			const year = 365 * MIN_DAY;
			let renews = year - (started % year);
			if (status === 'past_due') renews = -Math.floor((1 + r() * 9) * MIN_DAY);
			return { id: `s${200 + i}`, customer: c.id, plan: r() < 0.3 ? 'Collector’s' : 'Annual', status, started, renews, issuesSent: Math.min(12, 1 + Math.floor(started / (91 * MIN_DAY))), place: c.place };
		});

	const codes: Code[] = [
		{ id: 'k1', code: 'SATOSHI10', kind: 'Percent', value: 10, starts: -60 * MIN_DAY, ends: null, limit: null, used: 214, minOrder: 0, note: 'Newsletter readers' },
		{ id: 'k2', code: 'PRINTNOTMONEY', kind: 'Fixed', value: 5, starts: -20 * MIN_DAY, ends: 10 * MIN_DAY, limit: 500, used: 188, minOrder: 25, note: 'Issue #42 launch' },
		{ id: 'k3', code: 'B27NASH', kind: 'Fixed', value: 5, starts: -8 * MIN_DAY, ends: 120 * MIN_DAY, limit: 2000, used: 41, minOrder: 0, note: 'Bitcoin 2027 ticket holders' },
		{ id: 'k4', code: 'FREESHIPDEC', kind: 'Free shipping', value: 0, starts: 3 * MIN_DAY, ends: 24 * MIN_DAY, limit: null, used: 0, minOrder: 40, note: 'Holiday shipping' },
		{ id: 'k5', code: 'PIZZADAY', kind: 'Percent', value: 22, starts: -210 * MIN_DAY, ends: -209 * MIN_DAY, limit: 1000, used: 612, minOrder: 0, note: 'Bitcoin Pizza Day, one day only' },
		{ id: 'k6', code: 'VAULT-AJ', kind: 'Percent', value: 15, starts: -5 * MIN_DAY, ends: 25 * MIN_DAY, limit: 1, used: 1, minOrder: 1000, note: 'One collector, one Vault piece' },
		{ id: 'k7', code: 'GENESIS', kind: 'Fixed', value: 10, starts: -400 * MIN_DAY, ends: -300 * MIN_DAY, limit: null, used: 1290, minOrder: 50, note: 'Genesis Book launch' }
	];

	return { products, customers, orders, subs, codes };
}

function timeline(o: Order): OrderEvent[] {
	const ev: OrderEvent[] = [{ ago: o.ago, what: o.status === 'awaiting' ? `Checkout opened · ${o.rail}` : `Paid · ${o.rail}` }];
	const at = (d: number) => Math.max(1, o.ago - d);
	if (o.status === 'fulfilled') ev.unshift({ ago: at(1), what: 'Subscription started · digital edition sent' });
	if (['label', 'shipped', 'delivered'].includes(o.status)) ev.unshift({ ago: at(300), what: 'Label made' });
	if (['shipped', 'delivered'].includes(o.status)) ev.unshift({ ago: at(1500), what: `Shipped · ${o.carrier}` });
	// delivered up to four days after it was paid, and at least six hours ago
	if (o.status === 'delivered') ev.unshift({ ago: at(Math.min(4 * MIN_DAY, o.ago - 6 * 60)), what: 'Delivered' });
	if (o.status === 'refunded') ev.unshift({ ago: at(2000), what: 'Refunded in full' });
	if (o.status === 'cancelled') ev.unshift({ ago: at(30), what: 'Cancelled by the customer' });
	if (o.status === 'pickup') ev.unshift({ ago: at(60), what: 'Held for pickup at the BTC Inc office, Nashville' });
	return ev.filter((e) => e.ago > 0);
}

/* ---------- the one admin object ---------- */
export const ADMIN_PATH = '/bitcoin-magazine-demo/store/admin';

class AdminStore {
	products = $state<AdminProduct[]>([]);
	customers = $state<Customer[]>([]);
	orders = $state<Order[]>([]);
	subs = $state<Subscription[]>([]);
	codes = $state<Code[]>([]);
	/** things done in this visit, newest first, for the activity feed */
	log = $state<Activity[]>([]);
	/** show money in dollars or in bitcoin (tap any money figure) */
	btc = $state(false);

	constructor() {
		const s = seed();
		this.products = s.products;
		this.customers = s.customers;
		this.orders = s.orders;
		this.subs = s.subs;
		this.codes = s.codes;
	}

	customer = (id: string) => this.customers.find((c) => c.id === id);
	product = (id: string) => this.products.find((p) => p.id === id);
	order = (id: string) => this.orders.find((o) => o.id === id);
	ordersOf = (customerId: string) => this.orders.filter((o) => o.customer === customerId);
	spent = (customerId: string) => this.ordersOf(customerId).filter((o) => counts(o)).reduce((s, o) => s + o.total, 0);

	/** the shipping desk's queue: one row per box */
	get toLabel() { return this.orders.filter((o) => o.status === 'paid' && physical(o) && !o.issue); }
	get toResolve() { return this.orders.filter((o) => o.status === 'paid' && !!o.issue); }

	note(a: Omit<Activity, 'ago'>) { this.log.unshift({ ...a, ago: 0 }); }

	makeLabel(o: Order) {
		o.status = 'label';
		o.events.unshift({ ago: 0, what: `Label made · USPS ${domestic(this.customer(o.customer)?.place) ? 'Ground Advantage' : 'First-Class Package International'}` });
		this.note({ kind: 'Label', who: this.customer(o.customer)?.name ?? '', what: `${o.no} · label made`, href: `${ADMIN_PATH}/orders?id=${o.id}` });
	}
	markShipped(o: Order) {
		o.status = 'shipped';
		o.carrier = 'USPS';
		o.tracking = `9400 1118 9922 ${String(o.total * 100).slice(0, 4).padEnd(4, '0')} ${o.no.slice(-4)}`;
		o.events.unshift({ ago: 0, what: 'Shipped · USPS' });
		this.note({ kind: 'Shipped', who: this.customer(o.customer)?.name ?? '', what: o.no, href: `${ADMIN_PATH}/orders?id=${o.id}` });
	}
	resolve(o: Order) {
		o.events.unshift({ ago: 0, what: `Resolved: ${o.issue}` });
		o.issue = undefined;
	}
	refund(o: Order) {
		o.status = 'refunded';
		o.events.unshift({ ago: 0, what: 'Refunded in full' });
		this.note({ kind: 'Refunded', who: this.customer(o.customer)?.name ?? '', what: o.no, amount: o.total, href: `${ADMIN_PATH}/orders?id=${o.id}` });
	}
	saveProduct(p: AdminProduct, log = true) {
		const i = this.products.findIndex((x) => x.id === p.id);
		p.updated = 0;
		if (i < 0) this.products.unshift(p);
		else this.products[i] = p;
		if (log) this.note({ kind: 'Edited', who: 'You', what: p.title, href: `${ADMIN_PATH}/products/${p.id}`, img: p.img });
	}
	newId(title: string) {
		let id = slugify(title) || 'untitled';
		while (this.product(id)) id += '-2';
		return id;
	}
}

let store: AdminStore | undefined;
/** The admin's records. Browser only: the admin pages don't render on the server. */
export const admin = () => (store ??= new AdminStore());

/** money that counts as a sale */
export const counts = (o: Order) => !['refunded', 'cancelled', 'awaiting'].includes(o.status);
