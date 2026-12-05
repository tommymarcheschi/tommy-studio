import { listTerms } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ terms: await listTerms() });
