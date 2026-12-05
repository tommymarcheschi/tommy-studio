import { error } from '@sveltejs/kit';
import { getAuthor, listArticles } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const author = await getAuthor(params.slug);
	if (!author) error(404, 'We couldn’t find that author.');
	return { author, articles: await listArticles(snapshotAt((await parent()).now), { author: author.slug }) };
};
