/* View state lives in the URL (?tab=, ?id=, ?q=), so a filtered list or an
   open record is a link you can send to someone. */
import { goto } from '$app/navigation';
import { page } from '$app/state';

export function setParams(next: Record<string, string | null | undefined>) {
	const u = new URL(page.url);
	for (const [k, v] of Object.entries(next)) {
		if (v == null || v === '') u.searchParams.delete(k);
		else u.searchParams.set(k, v);
	}
	if (u.search === page.url.search) return;
	goto(u.pathname + u.search, { replaceState: true, keepFocus: true, noScroll: true });
}
export const param = (k: string) => page.url.searchParams.get(k) ?? '';
