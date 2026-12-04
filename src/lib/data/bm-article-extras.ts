/* ============================================================
   Bitcoin Magazine homepage (concept demo) — what an article
   carries besides its paragraphs, keyed by slug.
   Each entry is a list of blocks, and each block says which
   paragraph it follows (`after`, counted from 0). The article
   page draws them with src/lib/bm/ArticleBlock.svelte, so adding
   one to a story is a line of data here, not markup.
   Every figure below restates the article's own copy in
   bm-article-copy.ts (or, for the Learn explainers, the chapter
   it belongs to in src/lib/bm/anatomy.ts). Nothing here adds a
   fact the text does not already state.
   ============================================================ */
import { chapters, headerFields } from '$lib/bm/anatomy';

export type ArticleBlock = { /** index of the paragraph this follows */ after: number } & (
	| { kind: 'pull'; text: string }
	/** the live BTC / USD chart */
	| { kind: 'chart' }
	/** a row of two to four numbers, each with a line of explanation */
	| { kind: 'stats'; title: string; items: { value: string; unit?: string; label: string }[] }
	/** one number worth remembering, set large */
	| { kind: 'figure'; title: string; value: string; unit: string; note: string }
	/** a short box of key points; `ordered` numbers them */
	| { kind: 'points'; title: string; items: string[]; ordered?: boolean }
	/** a small table. Numbers in any cell are set in mono; `mono` lists columns that are data throughout */
	| { kind: 'table'; title: string; head: string[]; rows: string[][]; mono?: number[]; note?: string }
);

/** the number a chapter of Bitcoin's anatomy is remembered by, for an explainer in that chapter */
function chapterFigure(id: string, after: number): ArticleBlock {
	const c = chapters.find((x) => x.id === id)!;
	return { kind: 'figure', after, title: `The number to remember · ${c.title}`, ...c.figure };
}

// sizes of the six header fields, in the order anatomy.ts lists them (they add up to 80)
const FIELD_BYTES = [4, 32, 32, 4, 4, 4];

export const EXTRAS: Record<string, ArticleBlock[]> = {
	/* ---------------- the lead ---------------- */
	'bitcoin-climbs-near-61-000-as-strategy-jumps-following-msci-exit': [
		{ kind: 'chart', after: 0 },
		{
			kind: 'stats',
			after: 1,
			title: 'The session in numbers',
			items: [
				{ value: '+3.1%', label: 'Bitcoin on the day' },
				{ value: '+8.4%', label: 'Strategy shares' },
				{ value: '3', label: 'Straight sessions of net inflows to the spot funds' },
				{ value: '6', unit: 'sat/vB', label: 'What a transaction costs, about' }
			]
		},
		{ kind: 'pull', after: 3, text: 'The reason arrived from an index committee rather than from the chain.' }
	],

	/* ---------------- Markets ---------------- */
	'what-the-msci-decision-means-for-every-public-bitcoin-treasury-company': [
		{
			kind: 'points',
			after: 0,
			title: 'What the decision changes',
			items: [
				'Funds that track the benchmarks will not be forced to sell the largest holder’s stock.',
				'More than a hundred listed companies holding bitcoin keep a way into the major indexes as they grow.',
				'Convertible debt and preferred shares get easier to sell, so raising money to buy bitcoin costs less.',
				'It is still a leveraged position in a volatile asset. That part is unchanged.'
			]
		},
		{ kind: 'pull', after: 2, text: 'The risk now lies in the asset and the balance sheet, not in a committee’s definition of an operating company.' }
	],
	'spot-etf-flows-turn-positive-for-a-third-straight-session': [
		{
			kind: 'stats',
			after: 0,
			title: 'The turn in numbers',
			items: [
				{ value: '3', label: 'Sessions of net inflows in a row, the longest run since October' },
				{ value: '2', unit: 'weeks', label: 'Of redemptions that came before it' },
				{ value: '>50%', label: 'Of the day’s total went to the largest fund' },
				{ value: '0', label: 'Major funds with a net redemption' }
			]
		}
	],
	'abu-dhabi-exchange-to-list-grayscales-spot-bitcoin-etf-starting-dec-9': [
		{
			kind: 'points',
			after: 0,
			title: 'The listing in brief',
			items: [
				'Trading starts December 9 on the Abu Dhabi Securities Exchange.',
				'It is a cross-listing of Grayscale’s existing spot bitcoin fund, not a new product.',
				'Shares trade in dirhams and settle through the exchange’s own clearing system.',
				'Institutions whose mandates keep them to locally listed securities can now hold it.'
			]
		},
		{ kind: 'pull', after: 1, text: 'The same exposure, without leaving the home market.' }
	],

	/* ---------------- News / Policy / Mining ---------------- */
	'fireblocks-cuts-cost-of-quantum-safe-bitcoin-transactions-to-about-3': [
		{
			kind: 'stats',
			after: 0,
			title: 'By the numbers',
			items: [
				{ value: '~$3', label: 'For a quantum-resistant transaction at current fee rates' },
				{ value: '20×', label: 'Cheaper than earlier constructions, roughly' },
				{ value: '0', label: 'Changes needed to Bitcoin’s consensus rules' }
			]
		}
	],
	'jordans-central-bank-publishes-rules-letting-banks-hold-bitcoin': [
		{
			kind: 'table',
			after: 1,
			title: 'The rules at a glance',
			head: ['Requirement', 'What the framework says'],
			rows: [
				['Cold storage', 'At least 90% of holdings'],
				['Private keys', 'Generated and held inside Jordan'],
				['Capital', 'Held against the full value of the position'],
				['Outsourced custody', 'Only to a provider licensed locally'],
				['In force', 'From the start of the new year'],
				['First review', 'After the first year of operation']
			]
		}
	],
	'american-bitcoin-gets-up-to-460m-to-leave-hut-8-mining-sites': [
		{
			kind: 'figure',
			after: 0,
			title: 'The price of leaving',
			value: '$460M',
			unit: 'at most',
			note: 'What American Bitcoin can receive for vacating the Hut 8 sites. How much of it is paid depends on how quickly the facilities are handed back.'
		},
		{ kind: 'pull', after: 1, text: 'For the owner of the site, paying a tenant to leave can be the better trade.' }
	],

	/* ---------------- Opinion ---------------- */
	'bitcoins-quantum-plan-should-be-boring-thats-the-point': [
		{ kind: 'pull', after: 0, text: 'Dull, here, means it is being done properly.' },
		{
			kind: 'points',
			after: 2,
			ordered: true,
			title: 'The boring plan, in order',
			items: [
				'Write the proposal.',
				'Let cryptographers attack it.',
				'Measure what it does to block space.',
				'Build it into wallets as an option, long before anyone needs it.'
			]
		}
	],
	'the-msci-exit-was-the-best-thing-to-happen-to-treasury-companies': [
		{ kind: 'pull', after: 1, text: 'The exit, in the end, was a stress test, and the model passed it.' }
	],
	'why-we-still-print-a-bitcoin-magazine-in-2026': [
		{ kind: 'pull', after: 1, text: 'We have to be right, or be wrong on the record.' }
	],

	/* ---------------- Learn ---------------- */
	'what-is-a-bitcoin-block-the-ten-minute-version': [chapterFigure('blocks', 1)],
	'reading-a-block-header-field-by-field': [
		{
			kind: 'table',
			after: 2,
			title: 'The six fields',
			head: ['Field', 'Size', 'In an example block'],
			rows: headerFields.map((f, i) => [f.k, `${FIELD_BYTES[i]} bytes`, f.v]),
			mono: [2],
			note: 'Six fields, 80 bytes in all.'
		}
	],
	'the-difficulty-adjustment-is-bitcoins-most-underrated-idea': [chapterFigure('mining', 1)],
	'the-halving-in-five-minutes': [
		chapterFigure('halving', 0),
		{
			kind: 'table',
			after: 1,
			title: 'The reward, epoch by epoch',
			head: ['Year', 'From block', 'Reward per block'],
			rows: [
				['2009', '0', '50 BTC'],
				['2012', '210,000', '25 BTC'],
				['2016', '420,000', '12.5 BTC'],
				['2020', '630,000', '6.25 BTC'],
				['2024', '840,000', '3.125 BTC'],
				['2028, expected', '1,050,000', '1.5625 BTC']
			],
			note: 'Each row is half the one above it. The dates are approximate because the schedule counts blocks, not days.'
		}
	]
};
