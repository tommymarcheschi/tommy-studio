import type { LayoutServerLoad } from './$types';

// Every page of the demo is rendered on the server, so link previews get the
// page's own title, description and image from the raw HTML.
export const ssr = true;
export const prerender = false;

// The one clock: taken here, once per request, and sent to the browser with the
// page. Dates, countdowns and the block height are all worked out from it
// (src/lib/bm/snapshot.ts), so the server HTML and the hydrated page agree.
export const load: LayoutServerLoad = () => ({ now: Date.now() });
