import { error } from '@sveltejs/kit';
import { getEpisode, listEpisodes } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const episode = await getEpisode(params.slug);
	if (!episode) error(404, 'We couldn’t find that episode.');
	const all = await listEpisodes();
	// BMTV is one show: the newest of the other episodes
	return { episode, more: all.filter((e) => e.slug !== episode.slug).slice(0, 4) };
};
