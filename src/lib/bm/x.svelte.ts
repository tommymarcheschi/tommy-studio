/* ============================================================
   Bitcoin Magazine (concept demo) — @BitcoinMagazine on X.

   The account is one of the paper's biggest front pages (4.4M
   followers, December 2026), and most of what it posts is the
   paper's own stories. Here it is data the site can set in its
   own type: the homepage's "On X" row (XFeed.svelte), and the
   admin's "Post to X" page, which drafts a post from an article.

   The posts are samples written in the account's voice about the
   demo's sample stories; each links to that story on the site.
   A post sent from the admin joins the front of the feed in this
   browser (kept in localStorage). Nothing reaches X.

   Real build: the admin's Post button calls X's API (POST
   /2/tweets) with the newsroom's account, stores the returned
   id, and the feed is the account's timeline cached server-side
   every few minutes, so the site never waits on X.
   ============================================================ */
import { browser } from '$app/environment';
import { lead, river, mostRead, type Story } from './data';
import { articleHref, BMTV_PATH } from '$lib/data/bm-articles';

export const X_HANDLE = 'BitcoinMagazine';
export const X_URL = 'https://x.com/bitcoinmagazine';
export const X_FOLLOWERS = '4.4M';
export const X_BIO = 'The most trusted voice in Bitcoin.';

export interface XPost {
	id: string;
	text: string;
	/** minutes before the page's clock */
	ago: number;
	/** the link card: a story on the site, or BMTV */
	card?: { title: string; href: string; img?: string; label?: string };
	replies: number;
	reposts: number;
	likes: number;
	views: number;
	/** BMTV going live, drawn with the red tag */
	live?: boolean;
	/** sent from the admin in this browser */
	mine?: boolean;
	/** for a post from the admin: when it was sent (ms), so its age is real */
	at?: number;
}

const byTitle = (list: Story[], t: string) => list.find((s) => s.title.startsWith(t));
const story = (s: Story | undefined, img?: string) =>
	s ? { title: s.title, href: articleHref(s.title), img: img ?? s.img } : undefined;

export const SAMPLE_POSTS: XPost[] = [
	{
		id: 'x1', ago: 14,
		text: 'JUST IN: Spot bitcoin ETFs log $412M in net inflows as the price reclaims $60K. BlackRock’s IBIT took more than half the day’s flows.',
		card: story(byTitle(river, 'Spot Bitcoin ETFs'), '/b27/b25-expo.webp'),
		replies: 214, reposts: 1180, likes: 9400, views: 612000
	},
	{
		id: 'x2', ago: 41, live: true,
		text: 'LIVE: BMTV. The community responds to the Bitcoin Core draft for a post-quantum upgrade. Live from the newsroom, presented by Cash App.',
		card: { title: 'BMTV, live every weekday at 9:30 AM ET', href: BMTV_PATH, img: 'https://i.ytimg.com/vi/XtlKp0Bi8Z4/hqdefault.jpg', label: 'BMTV' },
		replies: 96, reposts: 310, likes: 2100, views: 148000
	},
	{
		id: 'x3', ago: 118,
		text: 'Bitcoin climbs near $61,000 as Strategy jumps following its MSCI exit. Here’s what moved, and why.',
		card: story(lead, lead.img),
		replies: 388, reposts: 1650, likes: 14200, views: 1040000
	},
	{
		id: 'x4', ago: 140,
		text: 'JUST IN: 🇯🇴 Jordan’s central bank publishes rules letting banks hold #Bitcoin.',
		card: story(byTitle(river, 'Jordan’s Central Bank'), '/b27/b24-crowd.webp'),
		replies: 520, reposts: 4300, likes: 31800, views: 2600000
	},
	{
		id: 'x5', ago: 1500,
		text: 'The quantum question, answered. What Bitcoin actually needs to change, and what it doesn’t. A long read from Shinobi.',
		card: story(byTitle(mostRead, 'The Quantum Question'), '/b27/b25-crowd.webp'),
		replies: 240, reposts: 980, likes: 7600, views: 455000
	},
	{
		id: 'x6', ago: 2900,
		text: 'Issue #1 is Bitcoin’s rarest artifact. Inside the print shop where it was made.',
		card: story(byTitle(mostRead, 'Inside the Print Shop'), '/bmag/products/p5.webp'),
		replies: 130, reposts: 720, likes: 6900, views: 380000
	}
];

/** what a post from the admin says by default: the headline, then the link */
export const draftFor = (s: Pick<Story, 'title' | 'cat'>) => `${s.title}${/[.!?]$/.test(s.title) ? '' : '.'}`;

const KEY = 'bm-x-posted';

class XFeed {
	posted = $state<XPost[]>([]);
	#loaded = false;

	/** the newest first: what was sent from the admin, then the account's posts */
	get all() { return [...this.posted, ...SAMPLE_POSTS]; }

	load() {
		if (!browser || this.#loaded) return;
		this.#loaded = true;
		try { this.posted = JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { this.posted = []; }
	}
	#save() {
		try { localStorage.setItem(KEY, JSON.stringify(this.posted)); } catch { /* storage blocked: lasts this visit */ }
	}
	publish(text: string, card?: XPost['card']) {
		this.load();
		const p: XPost = { id: `mine-${Date.now()}`, text, ago: 0, at: Date.now(), card, replies: 0, reposts: 0, likes: 0, views: 0, mine: true };
		this.posted = [p, ...this.posted];
		this.#save();
		return p;
	}
	remove(id: string) {
		this.posted = this.posted.filter((p) => p.id !== id);
		this.#save();
	}
}

export const xFeed = new XFeed();

/** 9400 → 9.4K, 2600000 → 2.6M */
export const compact = (n: number) => new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
/** X counts a link as 23 characters, whatever its length */
export const xLength = (text: string, withLink: boolean) => [...text].length + (withLink ? 24 : 0);
export const X_LIMIT = 280;
