import { error } from '@sveltejs/kit';
import { findArticle, moreArticles } from '$lib/data/bm-articles';
import type { PageLoad } from './$types';

// rendered on the server so link previews get the article's own title and image
export const ssr = true;
export const prerender = false;

export const load: PageLoad = ({ params }) => {
	const article = findArticle(params.slug);
	if (!article) error(404, 'We couldn’t find that article.');
	return { article, more: moreArticles(article) };
};
