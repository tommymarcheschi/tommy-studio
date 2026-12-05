import { listSection } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ parent }) => ({
	// this morning's edition is made from the paper's own latest stories
	stories: (await listSection('News', snapshotAt((await parent()).now))).slice(0, 4)
});
