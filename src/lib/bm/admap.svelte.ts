/* ============================================================
   Bitcoin Magazine (concept demo) — the ad map.

   A view for the sales and marketing teams: open any page with
   ?admap and every placement on it (ads.ts) is outlined and
   labelled, with what it is, its size and who holds it. It stays
   on as you move around the site (this tab only), until it is
   turned off from the bar at the foot of the screen.
   ?admap=<placement id> opens it scrolled to that placement:
   the "See it on the page" links on /advertise.

   Browser only. The server always renders the page as a reader
   sees it.
   ============================================================ */
import { browser } from '$app/environment';

const KEY = 'bm-admap';

class AdMap {
	on = $state(false);
	/** the placement to scroll to and pulse, from ?admap=<id> */
	focus = $state<string | null>(null);
}

export const adMap = new AdMap();

/** read ?admap from the address (or the tab's memory of it) */
export function readAdMap(url: URL) {
	if (!browser) return;
	const v = url.searchParams.get('admap');
	if (v === null) {
		try { adMap.on = sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked: off */ }
		adMap.focus = null;
		return;
	}
	setAdMap(v !== 'off');
	adMap.focus = v && !['on', 'off', '1', 'true'].includes(v) ? v : null;
}

export function setAdMap(on: boolean) {
	adMap.on = on;
	if (!on) adMap.focus = null;
	try {
		if (on) sessionStorage.setItem(KEY, '1');
		else sessionStorage.removeItem(KEY);
	} catch { /* storage blocked: the map lasts for this page only */ }
}
