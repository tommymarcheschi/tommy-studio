import { listTopics } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ topics: await listTopics() });
