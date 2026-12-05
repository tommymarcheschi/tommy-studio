import { error } from '@sveltejs/kit';
import { getTopic, listArticles, listTopics } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const topic = await getTopic(params.slug);
	if (!topic) error(404, 'We couldn’t find that topic.');
	return { topic, topics: await listTopics(), articles: await listArticles(snapshotAt((await parent()).now), { topic: topic.slug }) };
};
