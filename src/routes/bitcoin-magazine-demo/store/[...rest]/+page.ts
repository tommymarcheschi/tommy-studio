import { error } from '@sveltejs/kit';

// Any address under the demo that isn't a page lands here, so it gets the
// demo's own "not found" page (../+error.svelte) rather than the site's.
export const load = () => error(404, 'We couldn’t find that page.');
