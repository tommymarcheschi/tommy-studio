/* ============================================================
   Bitcoin Magazine admin — the one list of sections: the store's,
   and the newsroom's Post to X.
   The sidebar, the phone drawer, the search and the Home page
   all read this, so a section is added in one place. URLs are
   flat (/admin/<key>); groups exist only in the nav, and only
   when they hold two or more sections (the same rule as the
   BMAG console this admin follows).
   ============================================================ */
import { ADMIN_PATH } from './store.svelte';

export type Icon = 'home' | 'orders' | 'box' | 'tag' | 'stack' | 'people' | 'mail' | 'ticket' | 'chart' | 'send';
export interface AdminSection {
	key: string;
	label: string;
	icon: Icon;
	group?: 'Catalog' | 'Customers';
	/** one line for the search palette */
	what: string;
}

export const SECTIONS: AdminSection[] = [
	{ key: 'home', label: 'Home', icon: 'home', what: 'Today, the to-do list and recent activity' },
	{ key: 'orders', label: 'Orders', icon: 'orders', what: 'Every order, its payment and its timeline' },
	{ key: 'shipping', label: 'Shipping', icon: 'box', what: 'Boxes to label, problems to settle, parcels in transit' },
	{ key: 'analytics', label: 'Analytics', icon: 'chart', what: 'Sales over time, by category and by payment rail' },
	{ key: 'social', label: 'Post to X', icon: 'send', what: 'Share a story to @BitcoinMagazine, schedule it, and see what was sent' },
	{ key: 'products', label: 'Products', icon: 'tag', group: 'Catalog', what: 'Issues, books, prints, hardware and the Vault' },
	{ key: 'collections', label: 'Collections', icon: 'stack', group: 'Catalog', what: 'The shelves the store is organised by' },
	{ key: 'customers', label: 'Customers', icon: 'people', group: 'Customers', what: 'Buyers, collectors and their orders' },
	{ key: 'subscriptions', label: 'Subscriptions', icon: 'mail', group: 'Customers', what: 'Print subscribers, renewals and the next mailing' },
	{ key: 'codes', label: 'Discount codes', icon: 'ticket', group: 'Customers', what: 'Codes, their limits and how often they are used' }
];

export const sectionHref = (key: string) => `${ADMIN_PATH}/${key}`;
export const sectionOf = (path: string) => SECTIONS.find((s) => path.startsWith(sectionHref(s.key)));

/** the nav as rows: top-level sections, then each group with its sections */
export function navRows() {
	const rows: ({ kind: 'item'; s: AdminSection } | { kind: 'group'; name: string; items: AdminSection[] })[] = [];
	for (const s of SECTIONS) {
		if (!s.group) rows.push({ kind: 'item', s });
		else {
			const g = rows.find((r) => r.kind === 'group' && r.name === s.group);
			if (g && g.kind === 'group') g.items.push(s);
			else rows.push({ kind: 'group', name: s.group, items: [s] });
		}
	}
	return rows;
}

/* ---------- formatting, shared by every page ---------- */
const USD = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const USD0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const usd = (n: number, whole = false) => (whole ? USD0 : USD).format(n);
/** dollars, or bitcoin at the live price when the reader has tapped a figure */
export const fmtMoney = (n: number, btc: boolean, price: number, whole = false) =>
	btc ? `₿${(n / price).toFixed(n / price >= 0.1 ? 4 : 6)}` : usd(n, whole);
export const int = (n: number) => n.toLocaleString('en-US');

/** "4m ago", "3h ago", "2d ago", then a date */
export function ago(min: number, now: number): string {
	if (min < 1) return 'Just now';
	if (min < 60) return `${Math.floor(min)}m ago`;
	if (min < 1440) return `${Math.floor(min / 60)}h ago`;
	if (min < 14 * 1440) return `${Math.floor(min / 1440)}d ago`;
	return new Date(now - min * 60_000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
}
/** "in 3d 4h" for minutes ahead */
export function ahead(min: number): string {
	if (min <= 0) return 'now';
	const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60);
	return d ? `in ${d}d${h ? ` ${h}h` : ''}` : h ? `in ${h}h` : `in ${Math.ceil(min)}m`;
}

/** a CSV file of the rows on screen, its first line naming the view */
export function downloadCsv(name: string, view: string, head: string[], rows: (string | number)[][]) {
	const esc = (v: string | number) => {
		const s = String(v);
		return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
	};
	const body = [[`Bitcoin Magazine Store · ${view} · generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`], head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
	const a = document.createElement('a');
	a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' }));
	a.download = `${name}.csv`;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
