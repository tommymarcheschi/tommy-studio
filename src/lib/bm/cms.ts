/* ============================================================
   Bitcoin Magazine (concept demo) — the content layer.

   Every page's load function asks for content here, and only
   here. Today each function answers from the static sample data
   (src/lib/bm/data.ts, src/lib/data/bm-*.ts). In the real build
   each one becomes a Supabase query against the tables in
   supabase/migrations/*_bm_cms.sql; the comment on each function
   names the table it will read. They are async already, so that
   swap changes this file and nothing that calls it.

   Dates: the feed stores when a story was filed; a page dates it
   against its one clock (`at`, from +layout.server.ts).
   ============================================================ */
import { articles, findArticle, moreArticles, sectionArticles, slugify, MAG_PATH, type Article, type Story0 } from '$lib/data/bm-articles';
import { filedAt, type Snapshot } from './snapshot';
import { episodes as rawEpisodes, clips as rawClips, shows as rawShows, opinion } from './data';
import { glossary as rawGlossary, chapters } from './anatomy';
import { allProducts, productHref, type Product } from '$lib/data/bm-store';

export type Clock = Pick<Snapshot, 'now' | 'tip'>;
const dated = (a: Story0, at: Clock): Article => ({ ...a, ...filedAt(a.ago, at) });
const newest = (a: Story0, b: Story0) => a.ago - b.ago;

/* ---------- authors · table: authors ---------- */
export interface Author {
	slug: string;
	name: string;
	/** a desk byline ("Markets Desk") rather than a person */
	desk: boolean;
	/** job title, when the feed has one */
	role?: string;
	count: number;
	/** the sections they file to, most first */
	beats: string[];
}
const DESKS = new Set(['Markets Desk', 'Editorial Staff', 'The Editors']);
const ROLES: Record<string, string> = Object.fromEntries(opinion.filter((o) => !DESKS.has(o.author)).map((o) => [o.author, o.role]));
export const authorHref = (name: string) => `${MAG_PATH}/author/${slugify(name)}`;
/** a desk byline ("Markets Desk") rather than a person */
export const isDesk = (name: string) => DESKS.has(name);

const AUTHORS: Author[] = (() => {
	const by = new Map<string, Story0[]>();
	for (const a of articles) by.set(a.author, [...(by.get(a.author) ?? []), a]);
	return [...by.entries()]
		.map(([name, list]) => {
			const beats = new Map<string, number>();
			for (const a of list) beats.set(a.cat, (beats.get(a.cat) ?? 0) + 1);
			return {
				slug: slugify(name),
				name,
				desk: DESKS.has(name),
				role: ROLES[name],
				count: list.length,
				beats: [...beats.entries()].sort((x, y) => y[1] - x[1]).map(([c]) => c)
			};
		})
		.sort((a, b) => Number(a.desk) - Number(b.desk) || b.count - a.count);
})();
export const listAuthors = async (): Promise<Author[]> => AUTHORS;
export const getAuthor = async (slug: string): Promise<Author | undefined> => AUTHORS.find((a) => a.slug === slug);

/* ---------- topics · tables: topics, article_topics ----------
   A topic cuts across sections ("Quantum" is Technology, News and Opinion).
   The sample feed has no tags, so here a story joins a topic when its headline
   or standfirst mentions it; in the CMS an editor picks them. */
export interface Topic {
	slug: string;
	name: string;
	blurb: string;
	count: number;
}
const TOPIC_DEFS: { name: string; blurb: string; match: RegExp }[] = [
	{ name: 'Quantum', blurb: 'What quantum computing means for Bitcoin, and what is being done about it', match: /quantum/i },
	{ name: 'ETFs', blurb: 'Spot bitcoin funds: flows, listings and the rules around them', match: /\bETFs?\b/ },
	{ name: 'Treasury companies', blurb: 'Public companies that hold bitcoin on the balance sheet', match: /strategy|treasur|MSCI/i },
	{ name: 'Nation states', blurb: 'Governments, central banks and reserves', match: /jordan|putin|russia|japan|texas|abu dhabi|ethiopia|salvador|reserve/i },
	{ name: 'Lightning', blurb: 'Bitcoin’s payment layer', match: /lightning|splicing|\bark\b/i },
	{ name: 'Bitcoin Core', blurb: 'The reference software and the people who review it', match: /bitcoin core|\bBIP\b|soft.fork|taproot/i },
	{ name: 'Hashrate', blurb: 'Mining economics: hashprice, difficulty and energy', match: /hashprice|hashrate|difficulty|mining|miners/i },
	{ name: 'Print', blurb: 'The magazine as an object: issues, covers and the press', match: /\bprint|issue #|magazine in/i }
];
const topicsOfStory = (a: Story0) => TOPIC_DEFS.filter((t) => t.match.test(`${a.title} ${a.dek}`));
const TOPICS: Topic[] = TOPIC_DEFS.map((t) => ({
	slug: slugify(t.name),
	name: t.name,
	blurb: t.blurb,
	count: articles.filter((a) => t.match.test(`${a.title} ${a.dek}`)).length
})).filter((t) => t.count > 0);
export const topicHref = (name: string) => `${MAG_PATH}/topic/${slugify(name)}`;
export const listTopics = async (): Promise<Topic[]> => TOPICS;
export const getTopic = async (slug: string): Promise<Topic | undefined> => TOPICS.find((t) => t.slug === slug);
/** the topics one article is filed under */
export const topicsOf = async (a: Story0): Promise<Topic[]> => {
	const names = new Set(topicsOfStory(a).map((t) => t.name));
	return TOPICS.filter((t) => names.has(t.name));
};

/* ---------- articles · table: articles (+ authors, sections, media) ---------- */
export const getArticle = async (slug: string, at: Clock): Promise<Article | undefined> => findArticle(slug, at);
export const getMore = async (a: Story0, at: Clock, n = 4): Promise<Article[]> => moreArticles(a, at, n);
export const listSection = async (name: string, at: Clock): Promise<Article[]> => sectionArticles(name, at);
export async function listArticles(at: Clock, by: { author?: string; topic?: string; limit?: number } = {}): Promise<Article[]> {
	let list = [...articles];
	if (by.author) list = list.filter((a) => slugify(a.author) === by.author);
	if (by.topic) {
		const def = TOPIC_DEFS.find((t) => slugify(t.name) === by.topic);
		list = def ? list.filter((a) => def.match.test(`${a.title} ${a.dek}`)) : [];
	}
	return list.sort(newest).slice(0, by.limit ?? list.length).map((a) => dated(a, at));
}

/* ---------- search · articles.search (a generated tsvector), queried with websearch_to_tsquery ----------
   Every word must appear in the headline, standfirst, section or byline. A headline
   that starts with the query comes first, then the newest. (The tsvector holds the
   headline and standfirst today; section and byline join it once a trigger keeps
   them in a search column, since a generated column can't read other tables.) */
export async function searchArticles(q: string, at: Clock): Promise<Article[]> {
	const t = q.trim().toLowerCase();
	if (!t) return [];
	const words = t.split(/\s+/);
	return articles
		.map((a) => {
			const hay = `${a.title} ${a.dek} ${a.cat} ${a.author}`.toLowerCase();
			if (!words.every((w) => hay.includes(w))) return null;
			return { a, score: (a.title.toLowerCase().includes(t) ? 2 : 0) + (a.title.toLowerCase().startsWith(t) ? 2 : 0) - a.ago / 100_000 };
		})
		.filter((x): x is { a: Story0; score: number } => !!x)
		.sort((x, y) => y.score - x.score)
		.map((x) => dated(x.a, at));
}

/* ---------- BMTV · tables: shows, episodes ---------- */
export interface Show {
	slug: string;
	title: string;
	time: string;
	note: string;
	live: boolean;
}
export interface Episode {
	slug: string;
	show: string;
	title: string;
	/** length in seconds; 0 while the day's show is still the live replay */
	secs: number;
	/** minutes, for the `episodes.minutes` column */
	mins: number;
	/** when it went out live: 9:30 AM New York time on the day it aired (ms) */
	at: number;
	/** the YouTube video id (`episodes.video_url` holds the full address) */
	video: string;
}
export interface Clip {
	slug: string;
	title: string;
	who?: string;
	at: number;
	video: string;
}
/** 9:30 AM in New York on a date (EST in winter, EDT in summer) */
const showStart = (day: string) => {
	const noonUtc = Date.parse(`${day}T12:00:00Z`);
	const ny = new Date(noonUtc).toLocaleString('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false });
	const offset = 12 - Number(ny); // 5 in winter, 4 in summer
	return Date.parse(`${day}T09:30:00Z`) + offset * 3_600_000;
};
const SHOWS: Show[] = rawShows.map((s) => ({ slug: slugify(s.title), title: s.title, time: s.time, note: s.note, live: !!s.live }));
const EPISODES: Episode[] = rawEpisodes.map((e) => ({ slug: slugify(e.title), show: e.show, title: e.title, secs: e.secs, mins: Math.round(e.secs / 60), at: showStart(e.aired), video: e.video }));
const CLIPS: Clip[] = rawClips.map((c) => ({ slug: slugify(c.title), title: c.title, who: c.who, at: showStart(c.aired), video: c.video }));
export const episodeHref = (e: { title: string }) => `${MAG_PATH}/bmtv/${slugify(e.title)}`;
export const listShows = async (): Promise<Show[]> => SHOWS;
export const listEpisodes = async (): Promise<Episode[]> => EPISODES;
export const getEpisode = async (slug: string): Promise<Episode | undefined> => EPISODES.find((e) => e.slug === slug);
export const listClips = async (): Promise<Clip[]> => CLIPS;
/** the same lists, for components that render without a load function */
export const EPISODE_LIST = EPISODES;
export const CLIP_LIST = CLIPS;

/* ---------- the print edition · table: issues (each one points at the product that sells it) ---------- */
export interface Issue {
	slug: string;
	/** issue number, when the title carries one */
	number?: number;
	title: string;
	img: string;
	/** display price, as the store shows it */
	price: string;
	tag?: string;
	/** the store page that sells it */
	href: string;
}
const issueNumber = (t: string) => Number(t.match(/#(\d+)/)?.[1] ?? t.match(/Issue (\d+)$/)?.[1]) || undefined;
const isIssue = (p: Product) => p.cat === 'Issues' && !p.renews && !!p.img;
const ISSUES: Issue[] = allProducts
	.filter(isIssue)
	.map((p) => ({
		slug: p.slug!,
		number: issueNumber(p.title),
		title: p.title.replace(/,? #\d+$/, ''),
		img: p.img!,
		price: p.price,
		tag: p.tag,
		href: productHref(p)
	}))
	.sort((a, b) => (b.number ?? 0) - (a.number ?? 0));
/** newest first; issues with no number (special editions) last */
export const listIssues = async (): Promise<Issue[]> => ISSUES;

/* ---------- the glossary · table: glossary_terms ---------- */
export interface Term {
	slug: string;
	term: string;
	definition: string;
	/** the chapter of Bitcoin's anatomy that explains it, when there is one */
	chapter?: { id: string; title: string };
}
// which chapter of the anatomy hub each term belongs to
const TERM_CHAPTER: Record<string, string> = {
	Sat: 'halving', vB: 'fees', UTXO: 'transactions', Mempool: 'mempool',
	Hashrate: 'mining', Difficulty: 'mining', Nonce: 'blocks', Coinbase: 'blocks'
};
const TERMS: Term[] = rawGlossary
	.map(([term, definition]) => {
		const c = chapters.find((x) => x.id === TERM_CHAPTER[term]);
		return { slug: slugify(term), term, definition, chapter: c && { id: c.id, title: c.title } };
	})
	.sort((a, b) => a.term.localeCompare(b.term));
export const listTerms = async (): Promise<Term[]> => TERMS;
