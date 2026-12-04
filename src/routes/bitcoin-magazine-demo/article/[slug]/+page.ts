import { error } from '@sveltejs/kit';
import { findArticle, moreArticles } from '$lib/data/bm-articles';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	// dated against the page's one clock (+layout.server.ts)
	const at = snapshotAt((await parent()).now);
	const article = findArticle(params.slug, at);
	if (!article) error(404, 'We couldn’t find that article.');
	return { article, more: moreArticles(article, at) };
};
