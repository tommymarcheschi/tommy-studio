/* ============================================================
   Bitcoin Magazine (concept demo) — the service worker.
   Registered by src/lib/bm/BmApp.svelte for the two demos only
   (scope "/bitcoin-magazine-"), so the rest of this site never
   sees it. It makes the demo installable and readable offline:

   • a page you open is kept, so it opens again with no connection
     (the network is always tried first, so online you never read
     a stale page)
   • a page you never opened shows the offline page
     (static/bm-app/offline.html) instead of the browser's error
   • pictures, fonts and the app's own code are kept as they load

   Nothing is fetched ahead of time except that offline page.
   Bump VERSION to drop every kept copy.
   ============================================================ */
const VERSION = 'bm-v1';
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;
// a page with its own styles and no scripts to load, so it draws with nothing else on the device
const OFFLINE = '/bm-app/offline.html';
const KEPT = /^\/(_app\/immutable|bmag|b27|bm-og|bm-app)\/|\.(woff2?|webp|png|jpe?g|svg)$/;

self.addEventListener('install', (event) => {
	event.waitUntil(
		(async () => {
			await (await caches.open(PAGES)).add(OFFLINE);
			await self.skipWaiting();
		})()
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			for (const key of await caches.keys()) if (key.startsWith('bm-') && !key.startsWith(VERSION)) await caches.delete(key);
			await self.clients.claim();
		})()
	);
});

self.addEventListener('fetch', (event) => {
	const req = event.request;
	const url = new URL(req.url);
	if (req.method !== 'GET' || url.origin !== location.origin) return;

	// a page: the network first, the kept copy if that fails, the offline page if there is none
	if (req.mode === 'navigate') {
		event.respondWith(
			(async () => {
				const cache = await caches.open(PAGES);
				try {
					const res = await fetch(req);
					if (res.ok) cache.put(req, res.clone());
					return res;
				} catch {
					return (await cache.match(req)) ?? (await cache.match(OFFLINE)) ?? Response.error();
				}
			})()
		);
		return;
	}

	// pictures, fonts, code: the kept copy at once, refreshed behind it
	// (files under /_app/immutable never change, so those are not refetched)
	if (KEPT.test(url.pathname)) {
		event.respondWith(
			(async () => {
				const cache = await caches.open(ASSETS);
				const hit = await cache.match(req);
				if (hit && url.pathname.startsWith('/_app/immutable/')) return hit;
				const fresh = fetch(req).then((res) => {
					if (res.ok) cache.put(req, res.clone());
					return res;
				});
				if (hit) {
					fresh.catch(() => {});
					return hit;
				}
				return fresh;
			})()
		);
	}
});
