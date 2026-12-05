import { listIssues } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ issues: await listIssues() });
