import { searchArticles, listTopics } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, parent }) => {
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 120);
	return { q, results: await searchArticles(q, snapshotAt((await parent()).now)), topics: await listTopics() };
};
