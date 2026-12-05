import { error } from '@sveltejs/kit';
import { getEpisode, listEpisodes, listShows } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const episode = await getEpisode(params.slug);
	if (!episode) error(404, 'We couldn’t find that episode.');
	const [all, shows] = await Promise.all([listEpisodes(), listShows()]);
	const others = all.filter((e) => e.slug !== episode.slug);
	return {
		episode,
		show: shows.find((s) => s.title === episode.show),
		// the same show first, then the newest of the rest
		more: [...others.filter((e) => e.show === episode.show), ...others.filter((e) => e.show !== episode.show)].slice(0, 4)
	};
};
