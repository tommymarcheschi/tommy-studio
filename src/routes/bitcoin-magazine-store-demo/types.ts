/* The shape a store record takes. Written to match what a commerce backend
   returns rather than what the demo happens to need: categories are open-ended,
   images are optional, and a record can be a fixed-price product or an auction lot. */
export interface Product {
	id: string;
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
	/** present when the record is an auction lot instead of a fixed-price product */
	auction?: { bid: string; bids: number; endsAt: number };
}
