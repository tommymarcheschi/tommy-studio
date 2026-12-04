/* Fixture data for ?stress — the awkward records a live commerce backend will
   eventually return, so the layout can be checked against them. None of this
   is real product data and none of it renders without the query parameter. */
import type { Product } from './types';

const LONG =
	'The Complete Collector’s Anniversary Box Set of Every Bitcoin Magazine Cover Ever Printed, Signed and Numbered, With Slipcase';

export function stressData(base: Product[], now: number): { catalog: Product[]; collectors: Product[] } {
	const pic = (i: number) => base[i % base.length].img;
	const odd: Product[] = [
		{ id: 's-long', title: LONG, price: 'From $12,499.99', cat: 'Issues', tag: 'Limited edition of 21,000,000 · numbered', img: pic(0) },
		{ id: 's-word', title: 'Supercalifragilisticexpialidocious•Hyperbitcoinization•Print', price: '$256', cat: 'Prints', img: pic(17) },
		{ id: 's-noimg', title: 'A product with no image yet', price: '$40', cat: 'Books' },
		{ id: 's-broken', title: 'A product whose image fails to load', price: '$17.99', cat: 'Books', img: '/bmag/products/does-not-exist.webp' },
		{ id: 's-tall', title: 'A product with a portrait photograph', price: '$121', cat: 'Prints', img: '/b27/b25-ross.webp', tag: 'Not square' },
		{ id: 's-sold', title: 'A sold-out issue', price: '$79.99', cat: 'Issues', img: pic(3), status: 'sold_out', tag: 'Historic' },
		{ id: 's-pre', title: 'An issue on pre-order', price: 'From $29', cat: 'Issues', img: pic(1), status: 'preorder', tag: 'Ships in March' },
		{ id: 's-low', title: 'A book with two copies left', price: '$199.95', cat: 'Books', img: pic(9), stock: 2 },
		{ id: 's-lot', title: 'An auction lot with a live countdown', price: '', cat: 'Auction lots', img: pic(18), auction: { bid: '₿0.185', bids: 14, endsAt: now + 2 * 3600e3 + 14 * 60e3 } },
		{ id: 's-lot2', title: 'An auction lot in its last minutes', price: '', cat: 'Auction lots', img: pic(19), auction: { bid: '₿1.20500000', bids: 132, endsAt: now + 95e3 } },
		{ id: 's-lot3', title: 'An auction lot that has ended', price: '', cat: 'Auction lots', img: pic(16), auction: { bid: '₿0.042', bids: 3, endsAt: now - 60e3 } },
		{ id: 's-free', title: 'A free digital download', price: 'Free', cat: 'Digital', img: pic(6) },
		{ id: 's-cat', title: 'Something in a category with a long name', price: '$35', cat: 'Apparel & Accessories', img: pic(23) },
		{ id: 's-cat2', title: 'Conference merchandise', price: '$1,299', cat: 'Bitcoin 2027 Conference', img: pic(22) },
		{ id: 's-cat3', title: 'A gift card with many amounts to choose from', price: 'From $25', cat: 'Gift cards', options: ['$25', '$50', '$100', '$250', '$500', '$1,000'].map((v) => ({ label: `${v} gift card`, price: v })) }
	];
	// then volume: the real catalogue several times over
	const bulk = Array.from({ length: 48 }, (_, i) => ({ ...base[i % base.length], id: `s-bulk-${i}` }));
	const collectors: Product[] = [
		{ id: 'v-lot', title: 'Vault lot under the hammer, with a long descriptive title to wrap', price: '', cat: 'Auction lots', img: pic(0), blurb: 'A blurb that runs long enough to need several lines in the larger vault card, to make sure the row of cards still lines up.', auction: { bid: '₿2.5', bids: 41, endsAt: now + 26 * 3600e3 } },
		{ id: 'v-sold', title: 'A vault piece that has sold', price: '$4,999', cat: 'Collectibles', img: pic(8), status: 'sold_out' },
		{ id: 'v-noimg', title: 'A vault piece without a photograph', price: '$2,100', cat: 'Issues', tag: '2012 · Historic' },
		...base.slice(0, 4).map((p, i) => ({ ...p, id: `v-${i}` }))
	];
	return { catalog: [...odd, ...bulk], collectors };
}
