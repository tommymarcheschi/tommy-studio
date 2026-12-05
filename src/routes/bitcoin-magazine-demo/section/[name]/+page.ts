import { error } from '@sveltejs/kit';
import { findSection } from '$lib/data/bm-articles';
import { listSection } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const section = findSection(params.name);
	if (!section) error(404, 'We couldn’t find that section.');
	// dated against the page's one clock (+layout.server.ts)
	return { section, articles: await listSection(section.name, snapshotAt((await parent()).now)) };
};
