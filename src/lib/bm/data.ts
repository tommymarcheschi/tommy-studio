/* ============================================================
   Bitcoin Magazine homepage — content model (static mock).
   Shapes mirror what the CMS feed will return so the page can
   swap to the shared BMAG/Supabase backend without layout churn.
   ============================================================ */

import { allProducts, productHref, STORE_PATH } from '$lib/data/bm-store';

export type Section = 'News' | 'Markets' | 'Policy' | 'Technology' | 'Mining' | 'Culture' | 'Opinion';

export type Story = {
	id: string;
	cat: Section;
	title: string;
	dek?: string;
	author: string;
	/** minutes before "now" — rendered as 14m / 3h / Dec 1 (agoLabel in snapshot.ts) */
	ago: number;
	img?: string;
	/** honest photo credit / caption for editorial images */
	credit?: string;
	read?: number; // minutes
	tag?: 'Breaking' | 'Exclusive' | 'Analysis' | 'Live';
};

export const lead: Story = {
	id: 'lead',
	cat: 'Markets',
	tag: 'Analysis',
	title: 'Bitcoin Climbs Near $61,000 as Strategy Jumps Following MSCI Exit',
	dek: 'A sharp reversal puts bitcoin back in the green for the week, with the largest corporate holder leading equities higher after index-exclusion fears cleared.',
	author: 'Nik Hoffman',
	ago: 118,
	read: 6,
	img: '/b27/b25-expo.webp',
	credit: 'The expo floor at Bitcoin 2025, Las Vegas. Photo: Bitcoin Magazine'
};

export const leadRelated: Story[] = [
	{ id: 'lr1', cat: 'Markets', title: 'What the MSCI decision means for every public bitcoin treasury company', author: 'Nik Hoffman', ago: 96, read: 4 },
	{ id: 'lr2', cat: 'Markets', title: 'Spot ETF flows turn positive for a third straight session', author: 'Markets Desk', ago: 22, tag: 'Live' }
];

export const topStories: Story[] = [
	{
		id: 't1',
		cat: 'News',
		tag: 'Exclusive',
		title: 'Fireblocks Cuts Cost of Quantum-Safe Bitcoin Transactions to About $3',
		dek: 'Open-source research makes quantum-resistant transactions roughly 20× cheaper — with no change to consensus rules.',
		author: 'Micah Zimmerman',
		ago: 61,
		read: 5,
		img: '/bmag/products/p10.webp'
	},
	{
		id: 't2',
		cat: 'Policy',
		title: 'Jordan’s Central Bank Publishes Rules Letting Banks Hold Bitcoin',
		dek: 'At least 90% in cold storage, private keys kept inside the country.',
		author: 'Micah Zimmerman',
		ago: 140,
		read: 4
	},
	{
		id: 't3',
		cat: 'Markets',
		title: 'Abu Dhabi Exchange to List Grayscale’s Spot Bitcoin ETF Starting Dec. 9',
		author: 'Micah Zimmerman',
		ago: 205,
		read: 3
	},
	{
		id: 't4',
		cat: 'Mining',
		title: 'American Bitcoin Gets Up to $460M to Leave Hut 8 Mining Sites',
		author: 'Micah Zimmerman',
		ago: 260,
		read: 4
	}
];

export const mostRead: Story[] = [
	{ id: 'm1', cat: 'Policy', title: 'Putin Calls on Russian Lawmakers to Pass Crypto Tax Rules by New Year', author: 'Micah Zimmerman', ago: 380 },
	{ id: 'm2', cat: 'Technology', title: 'The Quantum Question, Answered: What Bitcoin Actually Needs to Change', author: 'Shinobi', ago: 1500 },
	{ id: 'm3', cat: 'Policy', title: 'Japan Plans to Keep Bitcoin ETFs Out of Tax-Free NISA Accounts', author: 'Micah Zimmerman', ago: 410 },
	{ id: 'm4', cat: 'Markets', title: 'Bitcoin Climbs Near $61,000 as Strategy Jumps Following MSCI Exit', author: 'Nik Hoffman', ago: 118 },
	{ id: 'm5', cat: 'Culture', title: 'Inside the Print Shop: How Issue #1 Became Bitcoin’s Rarest Artifact', author: 'Editorial Staff', ago: 2900 }
];

/** The Latest river — reverse-chronological, filterable by section. */
export const river: Story[] = [
	{ id: 'r1', cat: 'Markets', tag: 'Live', title: 'Spot Bitcoin ETFs Log $412M in Net Inflows as Price Reclaims $60K', dek: 'BlackRock’s IBIT accounted for more than half of the day’s flows.', author: 'Markets Desk', ago: 14, read: 2 },
	{ id: 'r2', cat: 'Technology', title: 'Bitcoin Core 31.0 Release Candidate Lands With Faster Initial Block Download', dek: 'Assumeutxo snapshots move closer to default, cutting sync times on commodity hardware.', author: 'Shinobi', ago: 38, read: 7, img: '/bmag/products/p16.webp' },
	{ id: 'r3', cat: 'Policy', title: 'Senate Banking Committee Schedules Market Structure Markup for Next Week', author: 'Frank Corva', ago: 72, read: 4 },
	{ id: 'r4', cat: 'Mining', title: 'Hashprice Slides to Cycle Low as Difficulty Adjusts Up 4.2%', dek: 'Smaller public miners are leaning harder into AI hosting contracts to stay ahead of the next halving.', author: 'Micah Zimmerman', ago: 95, read: 5 },
	{ id: 'r5', cat: 'Culture', title: 'The Bitcoin Library Movement Opens Its 100th Branch — in Lagos', author: 'Juan Galt', ago: 130, read: 6 },
	{ id: 'r6', cat: 'Markets', title: 'Strategy Adds 2,140 BTC, Bringing Holdings to 652,000 Coins', author: 'Nik Hoffman', ago: 170, read: 3 },
	{ id: 'r7', cat: 'Policy', title: 'Jordan’s Central Bank Publishes Rules Letting Banks Hold Bitcoin', author: 'Micah Zimmerman', ago: 140, read: 4 },
	{ id: 'r8', cat: 'Technology', title: 'Lightning Liquidity Crosses 6,000 BTC as Ark and Splicing Go Mainstream', author: 'Shinobi', ago: 240, read: 8, img: '/bmag/products/p6.webp' },
	{ id: 'r9', cat: 'Mining', title: 'American Bitcoin Gets Up to $460M to Leave Hut 8 Mining Sites', author: 'Micah Zimmerman', ago: 260, read: 4 },
	{ id: 'r10', cat: 'Policy', title: 'Japan Plans to Keep Bitcoin ETFs Out of Tax-Free NISA Accounts', author: 'Micah Zimmerman', ago: 410, read: 3 },
	{ id: 'r11', cat: 'Culture', title: 'Why the Next Generation of Bitcoin Art Lives Off-Chain — and in Print', author: 'Editorial Staff', ago: 520, read: 9, img: '/bmag/products/p31.webp' },
	{ id: 'r12', cat: 'Markets', title: 'Abu Dhabi Exchange to List Grayscale’s Spot Bitcoin ETF Starting Dec. 9', author: 'Micah Zimmerman', ago: 205, read: 3 }
].sort((a, b) => a.ago - b.ago) as Story[];

/** Stories that "file" while the page is open (mock live desk). */
export const incoming: Story[] = [
	{ id: 'n1', cat: 'Technology', tag: 'Breaking', title: 'Developers Publish Draft BIP for a Post-Quantum Output Type', dek: 'The proposal is opt-in and soft-fork compatible; review is expected to run well into 2027.', author: 'Shinobi', ago: 0, read: 3 }
];

export const riverFilters = ['All', 'Markets', 'Policy', 'Technology', 'Mining', 'Culture'] as const;

/** Opinion — typographic, quote-led. */
export const opinion = [
	{
		id: 'o1',
		quote: 'Quantum isn’t a reason to panic. It’s a reason to ship — slowly, carefully, and in public.',
		title: 'Bitcoin’s Quantum Plan Should Be Boring. That’s the Point.',
		author: 'Shinobi',
		role: 'Technical Editor'
	},
	{
		id: 'o2',
		quote: 'Every index committee that kicks out a bitcoin company is just pricing in the next one they’ll have to add back.',
		title: 'The MSCI Exit Was the Best Thing to Happen to Treasury Companies',
		author: 'Nik Hoffman',
		role: 'Markets Editor'
	},
	{
		id: 'o3',
		quote: 'A magazine is a promise that some things are worth slowing down for. Bitcoin is the same promise, in code.',
		title: 'Why We Still Print a Bitcoin Magazine in 2026',
		author: 'The Editors',
		role: 'Editorial'
	}
];

/** Section fronts — classic newspaper blocks. */
export const fronts: { name: Section; blurb: string; stories: Story[] }[] = [
	{
		name: 'Markets',
		blurb: 'Price, flows & treasuries',
		stories: [
			{ id: 'f1', cat: 'Markets', title: 'Strategy Adds 2,140 BTC, Bringing Holdings to 652,000 Coins', author: 'Nik Hoffman', ago: 170 },
			{ id: 'f2', cat: 'Markets', title: 'Spot ETF Flows Turn Positive for Third Straight Session', author: 'Markets Desk', ago: 22 },
			{ id: 'f3', cat: 'Markets', title: 'Options Market Prices a 70% Chance of $70K by March Expiry', author: 'Nik Hoffman', ago: 600 }
		]
	},
	{
		name: 'Policy',
		blurb: 'Law, regulation & the state',
		stories: [
			{ id: 'f4', cat: 'Policy', title: 'Senate Banking Schedules Market Structure Markup', author: 'Frank Corva', ago: 72 },
			{ id: 'f5', cat: 'Policy', title: 'Putin Calls on Lawmakers to Pass Crypto Tax Rules by New Year', author: 'Micah Zimmerman', ago: 380 },
			{ id: 'f6', cat: 'Policy', title: 'Texas Strategic Bitcoin Reserve Makes Its Second Purchase', author: 'Frank Corva', ago: 1400 }
		]
	},
	{
		name: 'Technology',
		blurb: 'Protocol, wallets & Lightning',
		stories: [
			{ id: 'f7', cat: 'Technology', title: 'Bitcoin Core 31.0 RC Brings Faster Initial Block Download', author: 'Shinobi', ago: 38 },
			{ id: 'f8', cat: 'Technology', title: 'The Quantum Question, Answered', author: 'Shinobi', ago: 1500 },
			{ id: 'f9', cat: 'Technology', title: 'Lightning Liquidity Crosses 6,000 BTC', author: 'Shinobi', ago: 240 }
		]
	},
	{
		name: 'Mining',
		blurb: 'Hashrate, energy & miners',
		stories: [
			{ id: 'f10', cat: 'Mining', title: 'Hashprice Slides to Cycle Low as Difficulty Adjusts Up 4.2%', author: 'Micah Zimmerman', ago: 95 },
			{ id: 'f11', cat: 'Mining', title: 'American Bitcoin Gets Up to $460M to Leave Hut 8 Sites', author: 'Micah Zimmerman', ago: 260 },
			{ id: 'f12', cat: 'Mining', title: 'Ethiopia’s Grid Operator Signs Three New Mining Offtake Deals', author: 'Juan Galt', ago: 2200 }
		]
	}
];

/** Markets snapshot table (sidebar). The BTC row is filled from the live snapshot (snapshot.ts), not from here. */
export const markets = [
	{ sym: 'BTC', name: 'Bitcoin', px: '', chg: 0 },
	{ sym: 'MSTR', name: 'Strategy', px: '214.80', chg: 8.4 },
	{ sym: 'IBIT', name: 'iShares Bitcoin', px: '34.62', chg: 3.0 },
	{ sym: 'MARA', name: 'MARA Holdings', px: '11.27', chg: -1.6 },
	{ sym: 'XAU', name: 'Gold', px: '4,182', chg: 0.4 },
	{ sym: 'DXY', name: 'US Dollar Index', px: '101.9', chg: -0.3 }
];

/** BMTV programming. */
export const shows = [
	{ time: '9:30 AM', title: 'BMTV', note: 'The live markets show, every weekday', live: true }
];

/*
 * BMTV is one show: live every weekday at 9:30 AM ET (8:30 CT), for about two hours.
 * These are its real recent episodes and clips, from Bitcoin Magazine's YouTube channel
 * (its feed and bitcoinmagazine.com's BMTV playlist, December 8, 2026), so every link
 * and player in the demo opens the real thing.
 * `aired` is the day the episode went out live; `secs` its length, 0 while the day's
 * show is still the live replay.
 */
export const episodes: { show: string; title: string; aired: string; secs: number; video: string }[] = [
	{ show: 'BMTV', title: 'Community Responds to Bitcoin Core Draft for Post-Quantum Upgrade', aired: '2026-12-08', secs: 0, video: 'XtlKp0Bi8Z4' },
	{ show: 'BMTV', title: 'Bitcoin’s Quantum Leap & Satoshi’s Coins', aired: '2026-12-07', secs: 8986, video: 'OhrSJd2u1po' },
	{ show: 'BMTV', title: '“Welcome to the Singularity”: Bitcoin’s AI Selloff', aired: '2026-12-04', secs: 8756, video: 'FkOY2qGXAMA' },
	{ show: 'BMTV', title: 'Bitcoin Drops 10% to $50K on AI-Cryptography Risk', aired: '2026-12-03', secs: 7415, video: 'c2YXPfWC0hs' },
	{ show: 'BMTV', title: 'Bitcoin’s Worst Month Since 2022: Is the Bottom In?', aired: '2026-12-02', secs: 7136, video: 'RJmADYl8kjA' },
	{ show: 'BMTV', title: 'Bitcoin Faces Longest Bear Market in History: 2027 Outlook', aired: '2026-12-01', secs: 6650, video: '-wZoyl294JE' }
];

/** BMTV's clips: the channel's Shorts cut from the shows, newest first. Vertical video. */
export const clips: { title: string; who?: string; aired: string; video: string }[] = [
	{ title: 'Bitcoin is safe, but the clock is ticking', who: 'Felipe Demartini, UTXO Management', aired: '2026-12-07', video: 'Peac88WlDFU' },
	{ title: 'The NSA’s cryptography mistake risks ceding the AI race to China', who: 'Peter Tchir, Academy Securities', aired: '2026-12-07', video: '16S1h76C31k' },
	{ title: 'Quantum fear is outselling Bitcoin’s fixes', who: 'Adam Back', aired: '2026-12-07', video: 'L6ldNlHQlL4' },
	{ title: 'Quantum news is bringing Bitcoin to consensus faster', who: 'Adam Back', aired: '2026-12-07', video: '_LB4YJd1fLE' },
	{ title: 'The two upgrades that could make Bitcoin quantum-proof', who: 'Rob Hamilton', aired: '2026-12-07', video: '_qCM-125xTA' }
];

/** Print archive — real covers from the store. Each links to the product that carries the same photograph. */
const cover = (t: string, img: string) => {
	const p = allProducts.find((x) => x.img === img);
	return { t, img, href: p ? productHref(p) : STORE_PATH };
};
export const covers = [
	cover('The Core Issue', '/bmag/products/p16.webp'),
	cover('Censorship Resistant', '/bmag/products/p5.webp'),
	cover('Executive Order 6102', '/bmag/products/p22.webp'),
	cover('To The Moon', '/bmag/products/p6.webp'),
	cover('Venice', '/bmag/products/p44.webp'),
	cover('El Salvador', '/bmag/products/p7.webp'),
	cover('The 2036 Issue', '/bmag/products/p13.webp'), // the cover itself reads "The 2036 Issue"; the store lists it the same way
	cover('10th Anniversary', '/bmag/products/p8.webp'),
	cover('Issue #1 · CGC 9.8', '/bmag/products/p9.webp'),
	cover('The Quantum Issue', '/bmag/products/p10.webp')
];

export const navSections = ['News', 'Markets', 'Policy', 'Technology', 'Mining', 'Culture', 'Opinion', 'Learn', 'BMTV', 'Print', 'Shop'] as const;

/** Everything searchable from the ⌘K palette. */
export function allStories(): Story[] {
	const seen = new Set<string>();
	const out: Story[] = [];
	for (const s of [lead, ...leadRelated, ...topStories, ...river, ...mostRead, ...fronts.flatMap((f) => f.stories)]) {
		const k = s.title.toLowerCase();
		if (seen.has(k)) continue;
		seen.add(k);
		out.push(s);
	}
	return out;
}
