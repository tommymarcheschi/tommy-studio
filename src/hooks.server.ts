import { redirect, type Handle } from '@sveltejs/kit';

// The Bitcoin Magazine demos (magazine, store and the browser-rendered store admin) show
// their own icon in the browser tab: the portfolio favicon in app.html is swapped for the
// demo's app icon (static/bm-app; the PNG for Safari) in the HTML itself. Every other page keeps the favicon.
const SITE_ICON = /<link rel="icon"[^>]*data-site-icon[^>]*>/;
const BM_ICON = '<link rel="icon" href="/bm-app/icon.svg" type="image/svg+xml" /><link rel="icon" href="/bm-app/icon-192.png" type="image/png" sizes="192x192" />';

// The Bitcoin Magazine demo moved to a repository and a site of its own on 2026-12-08
// (github.com/tommymarcheschi/bitcoin-magazine-demo). Its pages keep the same paths there,
// so every old link here, the store's older address included, lands on the same page.
// The copy under src/routes/bitcoin-magazine-demo is frozen and no longer reached.
// Temporary redirects (307), so pointing them back here stays a one-line change.
const DEMO = '/bitcoin-magazine-demo';
const DEMO_SITE = 'https://bitcoin-magazine-demo.vercel.app';
const OLD_STORE = '/bitcoin-magazine-store-demo';
const under = (pathname: string, base: string) => pathname === base || pathname.startsWith(base + '/');

export const handle: Handle = ({ event, resolve }) => {
	const { pathname, search } = event.url;
	if (under(pathname, OLD_STORE)) redirect(307, `${DEMO_SITE}${DEMO}/store${pathname.slice(OLD_STORE.length)}${search}`);
	if (under(pathname, DEMO)) redirect(307, `${DEMO_SITE}${pathname}${search}`);
	// what is left of the demos here: the parked v5 front page
	return pathname.startsWith('/bitcoin-magazine-')
		? resolve(event, { transformPageChunk: ({ html }) => html.replace(SITE_ICON, BM_ICON) })
		: resolve(event);
};
