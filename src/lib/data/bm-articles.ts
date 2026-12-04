/* ============================================================
   Bitcoin Magazine homepage (concept demo) — article pages.
   Every headline on the homepage gets a slug and a page at
   /bitcoin-magazine-demo/article/[slug]. The headlines themselves
   stay in src/lib/bm/data.ts (the mock CMS feed); this file turns
   them into full articles. The lead story has written sample copy;
   the rest carry placeholder text until a CMS feeds them.
   None of it is real reporting.
   ============================================================ */
import { lead, leadRelated, topStories, mostRead, river, incoming, opinion, fronts, type Story } from '$lib/bm/data';

export interface Article {
	slug: string;
	title: string;
	dek: string;
	author: string;
	/** display date, e.g. "December 2, 2026" */
	date: string;
	/** machine date for <time>, e.g. "2026-12-02" */
	iso: string;
	cat: string;
	tag?: string;
	read: number; // minutes
	hero: string;
	credit: string;
	body: string[];
	/** true when the body is placeholder text */
	placeholder: boolean;
}

export const ARTICLE_PATH = '/bitcoin-magazine-demo/article';
export const slugify = (t: string) =>
	t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Link for a homepage headline. Two lists carrying the same headline share one page. */
export const articleHref = (title: string) => `${ARTICLE_PATH}/${slugify(title)}`;

// the paper is dated Wednesday, December 2, 2026 (NOW_LABEL); stories are filed `ago` minutes before
function filed(ago: number) {
	const d = new Date(Date.UTC(2026, 11, 2 - Math.floor(ago / 1440), 12));
	return {
		date: d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
		iso: d.toISOString().slice(0, 10)
	};
}

// event photography already in the repo, dealt out to stories that have no picture of their own
const HEROES = [
	{ src: '/b27/b25-crowd.webp', credit: 'The main stage crowd at Bitcoin 2025, Las Vegas. Photo: Bitcoin Magazine' },
	{ src: '/b27/b24-crowd.webp', credit: 'Attendees at Bitcoin 2024, Nashville. Photo: Bitcoin Magazine' },
	{ src: '/b27/hero-poster.webp', credit: 'Photo: Bitcoin Magazine' },
	{ src: '/b27/b25-expo.webp', credit: 'The expo floor at Bitcoin 2025, Las Vegas. Photo: Bitcoin Magazine' }
];

const LOREM = [
	'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum, sed posuere consectetur est at lobortis.',
	'Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper. Aenean lacinia bibendum nulla sed consectetur, and maecenas faucibus mollis interdum.',
	'Nullam quis risus eget urna mollis ornare vel eu leo. Curabitur blandit tempus porttitor. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Etiam porta sem malesuada magna mollis euismod.',
	'Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.'
];

/** Sample copy for the lead story. Illustrative only: figures match the demo homepage, not a real market day. */
const LEAD_BODY = [
	'Bitcoin pushed back toward $61,000 on Wednesday, erasing most of the week’s losses in a single session and pulling the companies that hold it on their balance sheets higher with it. The move began in Asian trading hours and gathered pace once U.S. equity markets opened, leaving the price up a little more than 3% on the day.',
	'The sharpest reaction was in Strategy, the largest corporate holder of bitcoin, whose shares rose more than 8%. For months the stock had traded under the threat of removal from MSCI’s flagship indexes, a change that would have forced index-tracking funds to sell. With that question now settled, the forced-selling scenario that many desks had modeled is off the table, and the stock is trading on its bitcoin again rather than on its index status.',
	'The relief spread across the treasury-company trade. Smaller firms that copied the same playbook had been marked down in sympathy, on the assumption that whatever applied to the largest holder would eventually apply to them. Several of them posted their best day in a month. Miners were the exception: with hashprice at a cycle low and difficulty adjusting upward again, the sector lagged the rally.',
	'Spot exchange-traded funds told a similar story. Net flows turned positive for a third straight session, and trading volume in the largest fund ran well above its thirty-day average. That matters because the selling of the past two weeks was led by the same vehicles; a rally that arrives without ETF demand tends not to last, and this one has it.',
	'On-chain, the picture is calmer than the price chart suggests. Fees remain low, at around 6 sat/vB, and the share of supply that has not moved in more than a year barely changed through the drawdown. Long-term holders, in other words, did not sell the dip, which left a thinner order book for buyers to push against once sentiment turned.',
	'Whether the move holds will depend on the next few sessions. The price is now pressing against the level where it failed twice in November, and a close above it would put the autumn range back in play. A third rejection would leave bitcoin where it started the week: range-bound, waiting for a reason. For now, the reason arrived from an index committee rather than from the chain.'
];

function build(): Article[] {
	const seen = new Set<string>();
	const out: Article[] = [];
	let n = 0;
	const add = (s: Pick<Story, 'title' | 'author' | 'ago' | 'cat'> & Partial<Story>, extra: Partial<Article> = {}) => {
		const slug = slugify(s.title);
		if (seen.has(slug)) return;
		seen.add(slug);
		const isLead = s.id === 'lead';
		// product shots are square plates, not editorial photographs, so only real photos are used as heroes
		const own = s.img?.startsWith('/b27/') ? { src: s.img, credit: s.credit ?? 'Photo: Bitcoin Magazine' } : undefined;
		const hero = own ?? HEROES[n++ % HEROES.length];
		out.push({
			slug,
			title: s.title,
			dek: s.dek ?? 'Placeholder standfirst for this demo article. A real one would sum the story up in a sentence or two.',
			author: s.author,
			...filed(s.ago),
			cat: s.cat,
			tag: s.tag,
			read: s.read ?? 4,
			hero: hero.src,
			credit: hero.credit,
			body: isLead ? LEAD_BODY : LOREM,
			placeholder: !isLead,
			...extra
		});
	};
	for (const s of [lead, ...leadRelated, ...topStories, ...river, ...incoming, ...mostRead, ...fronts.flatMap((f) => f.stories)]) add(s);
	opinion.forEach((o, i) => add({ title: o.title, author: o.author, ago: 300 + i * 700, cat: 'Opinion' }, { dek: o.quote, read: 5 }));
	return out;
}

export const articles: Article[] = build();
export const findArticle = (slug: string) => articles.find((a) => a.slug === slug);

/** "More from Bitcoin Magazine": the same section first, then the newest of the rest. */
export function moreArticles(a: Article, n = 4): Article[] {
	const others = articles.filter((o) => o.slug !== a.slug);
	return [...others.filter((o) => o.cat === a.cat), ...others.filter((o) => o.cat !== a.cat)].slice(0, n);
}
