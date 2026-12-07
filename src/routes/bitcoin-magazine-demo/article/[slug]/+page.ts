import { error } from '@sveltejs/kit';
import { getArticle, getMore, topicsOf } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	// dated against the page's one clock (+layout.server.ts)
	const at = snapshotAt((await parent()).now);
	const article = await getArticle(params.slug, at);
	if (!article) error(404, 'We couldn’t find that article.');
	return { article, more: await getMore(article, at, 5), topics: await topicsOf(article) };
};
