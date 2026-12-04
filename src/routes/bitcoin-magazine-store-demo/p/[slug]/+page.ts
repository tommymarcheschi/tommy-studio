import { error } from '@sveltejs/kit';
import { findProduct, relatedProducts } from '$lib/data/bm-store';
import type { PageLoad } from './$types';

// rendered on the server so link previews get the product's own title and image
export const ssr = true;
export const prerender = false;

export const load: PageLoad = ({ params }) => {
	const product = findProduct(params.slug);
	if (!product) error(404, 'We couldn’t find that product.');
	return { product, related: relatedProducts(product) };
};
