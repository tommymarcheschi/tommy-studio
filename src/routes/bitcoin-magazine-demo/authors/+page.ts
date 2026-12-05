import { listAuthors } from '$lib/bm/cms';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ authors: await listAuthors() });
