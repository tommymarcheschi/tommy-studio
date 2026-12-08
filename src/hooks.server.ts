import { redirect, type Handle } from '@sveltejs/kit';

// The Bitcoin Magazine demos (magazine, store and the browser-rendered store admin) show
// their own icon in the browser tab: the portfolio favicon in app.html is swapped for the
// demo's app icon (static/bm-app; the PNG for Safari) in the HTML itself. Every other page keeps the favicon.
const SITE_ICON = /<link rel="icon"[^>]*data-site-icon[^>]*>/;
const BM_ICON = '<link rel="icon" href="/bm-app/icon.svg" type="image/svg+xml" /><link rel="icon" href="/bm-app/icon-192.png" type="image/png" sizes="192x192" />';

// The store used to live at its own address; it is part of the magazine now. Old links follow it.
const OLD_STORE = '/bitcoin-magazine-store-demo';

export const handle: Handle = ({ event, resolve }) => {
	const { pathname, search } = event.url;
	if (pathname === OLD_STORE || pathname.startsWith(OLD_STORE + '/'))
		redirect(308, '/bitcoin-magazine-demo/store' + pathname.slice(OLD_STORE.length) + search);
	return pathname.startsWith('/bitcoin-magazine-')
		? resolve(event, { transformPageChunk: ({ html }) => html.replace(SITE_ICON, BM_ICON) })
		: resolve(event);
};
