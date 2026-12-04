/* ============================================================
   Bitcoin Magazine (concept demo) — the Paper / Ink switch.
   One implementation for the homepage, the store, the deeper
   pages and Bitcoin's anatomy, so the choice made on one carries
   to the others (saved as `bm-theme`, set on <html> as
   data-bm-theme; the colours are in tokens.css).
   ============================================================ */
import { flushSync } from 'svelte';

export type BmTheme = 'ink' | 'paper';
const KEY = 'bm-theme';

/** Goes in <svelte:head> through {@html}: applies the remembered theme before first paint, so there is no flash. */
export const THEME_BOOT = `<script>try{var t=localStorage.getItem('${KEY}');if(t)document.documentElement.dataset.bmTheme=t}catch(e){}</` + `script>`;

/** The theme the reader last chose (and make sure <html> carries it). Call once the page has mounted. */
export function restoreTheme(): BmTheme | null {
	let stored = document.documentElement.dataset.bmTheme;
	try { stored ??= localStorage.getItem(KEY) ?? undefined; } catch { /* private mode */ }
	if (stored !== 'paper' && stored !== 'ink') return null;
	document.documentElement.dataset.bmTheme = stored;
	return stored;
}

/** Put a theme on <html> and remember it. */
export function saveTheme(theme: BmTheme) {
	document.documentElement.dataset.bmTheme = theme;
	try { localStorage.setItem(KEY, theme); } catch { /* private mode */ }
}

/** Run `flip` (which changes the theme) so the new theme spills out of the click as a
 *  circle (View Transitions). Browsers without it, or reduced motion, just swap. */
export function themeWipe(e: MouseEvent, reduced: boolean, flip: () => void) {
	const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
	if (!doc.startViewTransition || reduced) return flip();
	const x = e.clientX || innerWidth - 60, y = e.clientY || 24;
	const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
	const html = document.documentElement;
	html.classList.add('bm-vt');
	const vt = doc.startViewTransition(() => flushSync(flip));
	vt.ready.then(() => {
		html.animate(
			{ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
			{ duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
		);
	}).catch(() => {});
	vt.finished.finally(() => html.classList.remove('bm-vt'));
}
