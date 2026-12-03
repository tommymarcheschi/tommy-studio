/* ============================================================
   Bitcoin Magazine homepage — content model (static mock).
   Shapes mirror what the CMS feed will return so the page can
   swap to the shared BMAG/Supabase backend without layout churn.

   One rule: every story lives ONCE in `pool`. The page's slots
   (lead, related, tops, river, section fronts, most read) each
   claim stories from it, and `auditSlots()` fails loudly in dev
   if two slots ever claim the same one.

   The pool deliberately includes awkward content — a 150-char
   headline, stories with no dek, no image, no read time — so the
   layout is exercised the way a real CMS will exercise it.
   ============================================================ */

export type Section = 'Markets' | 'Policy' | 'Technology' | 'Mining' | 'Culture' | 'Opinion';

export type Story = {
	id: string;
	cat: Section;
	title: string;
	dek?: string;
	author: string;
	/** minutes before "now" */
	ago: number;
	/** 16:9 featured image, as the CMS supplies it */
	img?: string;
	/** object-position for the crop (mock images are portrait) */
	pos?: string;
	credit?: string;
	read?: number; // minutes
	tag?: 'Breaking' | 'Exclusive' | 'Analysis' | 'Live';
};

/** The mock "now": Wed Dec 2 2026, 2:34 PM ET. */
export const NOW = new Date('2026-12-02T14:34:00-05:00');
export const NOW_LABEL = 'Wednesday, December 2, 2026';
export const NOW_SHORT = 'Wed, Dec 2';
export const UPDATED_LABEL = '2:34 PM ET';

/** Block height "now" — the paper is dated in blocks. */
export const TIP_HEIGHT = 977_614;
/** Fourth halving at 840,000; fifth at 1,050,000. */
export const HALVING_FROM = 840_000;
export const HALVING_TO = 1_050_000;

export function agoLabel(min: number): string {
	if (min < 1) return 'now';
	if (min < 60) return `${Math.round(min)}m`;
	if (min < 60 * 24) return `${Math.floor(min / 60)}h`;
	const d = new Date(NOW.getTime() - min * 60_000);
	return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
}

export const slug = (s: Story) =>
	`#/${s.cat.toLowerCase()}/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64)}`;

/* ------------------------------------------------------------
   THE POOL — every story, once.
   ------------------------------------------------------------ */
export const pool: Story[] = [
	// ---- today's front ----
	{
		id: 'msci', cat: 'Markets', tag: 'Analysis', ago: 118, read: 6, author: 'Nik Hoffman',
		title: 'Bitcoin Climbs Near $61,000 as Strategy Jumps Following MSCI Exit',
		dek: 'A sharp reversal puts bitcoin back in the green for the week, with the largest corporate holder leading equities higher after index-exclusion fears cleared.',
		img: '/b27/b25-expo.webp', pos: 'center 38%',
		credit: 'The expo floor at Bitcoin 2025, Las Vegas. Photo: Bitcoin Magazine'
	},
	{ id: 'msci-explainer', cat: 'Markets', ago: 96, read: 4, author: 'Nik Hoffman', title: 'What the MSCI decision means for every public bitcoin treasury company' },
	{ id: 'strategy-buy', cat: 'Markets', ago: 170, read: 3, author: 'Nik Hoffman', title: 'Strategy Adds 2,140 BTC, Bringing Holdings to 652,000 Coins' },
	{
		id: 'fireblocks', cat: 'Technology', tag: 'Exclusive', ago: 61, read: 5, author: 'Micah Zimmerman',
		title: 'Fireblocks Cuts Cost of Quantum-Safe Bitcoin Transactions to About $3',
		dek: 'Open-source research makes quantum-resistant transactions roughly 20× cheaper — with no change to consensus rules.',
		img: '/b27/b25-crowd.webp', pos: 'center 30%'
	},
	{
		id: 'jordan', cat: 'Policy', ago: 140, read: 4, author: 'Micah Zimmerman',
		title: 'Jordan’s Central Bank Publishes Rules Letting Banks Hold Bitcoin',
		dek: 'At least 90% in cold storage, private keys kept inside the country.',
		img: '/b27/b24-crowd.webp', pos: 'center 40%'
	},
	{
		// no image on purpose — the text-only card variant
		id: 'abudhabi', cat: 'Markets', ago: 205, read: 3, author: 'Micah Zimmerman',
		title: 'Abu Dhabi Exchange to List Grayscale’s Spot Bitcoin ETF Starting Dec. 9',
		dek: 'The listing gives Gulf institutions their first locally traded, dirham-settled route into spot bitcoin.'
	},

	// ---- the last six hours (the river) ----
	{ id: 'etf-flows', cat: 'Markets', tag: 'Live', ago: 14, read: 2, author: 'Markets Desk', title: 'Spot Bitcoin ETFs Log $412M in Net Inflows as Price Reclaims $60K' },
	{ id: 'core-31', cat: 'Technology', ago: 38, read: 7, author: 'Shinobi', title: 'Bitcoin Core 31.0 Release Candidate Lands With Faster Initial Block Download' },
	{ id: 'senate', cat: 'Policy', ago: 72, read: 4, author: 'Frank Corva', title: 'Senate Banking Committee Schedules Market Structure Markup for Next Week' },
	{ id: 'hashprice', cat: 'Mining', ago: 95, read: 5, author: 'Micah Zimmerman', title: 'Hashprice Slides to Cycle Low as Difficulty Adjusts Up 4.2%' },
	{ id: 'library', cat: 'Culture', ago: 130, read: 6, author: 'Juan Galt', title: 'The Bitcoin Library Movement Opens Its 100th Branch — in Lagos' },
	{ id: 'bip360', cat: 'Technology', ago: 150, author: 'Shinobi', title: 'BIP-360 Reference Implementation Passes Its First Round of Review' },
	{ id: 'lightning', cat: 'Technology', ago: 240, read: 8, author: 'Shinobi', title: 'Lightning Liquidity Crosses 6,000 BTC as Ark and Splicing Go Mainstream' },
	{ id: 'american-btc', cat: 'Mining', ago: 260, read: 4, author: 'Micah Zimmerman', title: 'American Bitcoin Gets Up to $460M to Leave Hut 8 Mining Sites' },
	{
		// deliberately long — real wire headlines run past 140 characters
		id: 'hkma', cat: 'Policy', ago: 290, read: 5, author: 'Frank Corva',
		title: 'Hong Kong Monetary Authority Says Licensed Stablecoin Issuers May Hold Bitcoin in Reserve, but Only Through Approved Custodians and Under New Disclosure Rules'
	},
	{ id: 'options', cat: 'Markets', ago: 310, read: 3, author: 'Nik Hoffman', title: 'Options Market Prices a 70% Chance of $70K by March Expiry' },
	{ id: 'art', cat: 'Culture', ago: 330, read: 9, author: 'Editorial Staff', title: 'Why the Next Generation of Bitcoin Art Lives Off-Chain — and in Print' },

	// ---- earlier (section fronts) ----
	{ id: 'metaplanet', cat: 'Markets', ago: 420, author: 'Nik Hoffman', title: 'Metaplanet Raises ¥30B to Extend Its Bitcoin Treasury' },
	{ id: 'gold-ratio', cat: 'Markets', ago: 900, author: 'Markets Desk', title: 'Gold-to-Bitcoin Ratio Falls to Its Lowest Level Since 2021' },
	{ id: 'treasuries', cat: 'Markets', ago: 1300, author: 'Nik Hoffman', title: 'Corporate Treasuries Now Hold 6% of Supply, Report Finds' },
	{ id: 'putin', cat: 'Policy', ago: 380, author: 'Micah Zimmerman', title: 'Putin Calls on Russian Lawmakers to Pass Crypto Tax Rules by New Year' },
	{ id: 'japan', cat: 'Policy', ago: 410, author: 'Micah Zimmerman', title: 'Japan Plans to Keep Bitcoin ETFs Out of Tax-Free NISA Accounts' },
	{ id: 'texas-reserve', cat: 'Policy', ago: 1400, author: 'Frank Corva', title: 'Texas Strategic Bitcoin Reserve Makes Its Second Purchase' },
	{ id: 'ark', cat: 'Technology', ago: 480, author: 'Shinobi', title: 'Ark Mainnet Passes 1,000 Daily Active Users' },
	{ id: 'silent', cat: 'Technology', ago: 800, author: 'Shinobi', title: 'Silent Payments Ship in Three More Mobile Wallets' },
	{ id: 'opreturn', cat: 'Technology', ago: 1700, author: 'Shinobi', title: 'Inside the Debate Over Raising the Default OP_RETURN Limit — Again' },
	{ id: 'ercot', cat: 'Mining', ago: 640, author: 'Juan Galt', title: 'Texas Grid Operator Pays Miners $31M for November Curtailment' },
	{ id: 'stratum', cat: 'Mining', ago: 1100, author: 'Micah Zimmerman', title: 'Stratum V2 Reaches 20% of Network Hashrate' },
	{ id: 'ethiopia', cat: 'Mining', ago: 2200, author: 'Juan Galt', title: 'Ethiopia’s Grid Operator Signs Three New Mining Offtake Deals' },

	// ---- evergreen (most read) ----
	{ id: 'quantum-q', cat: 'Technology', ago: 1500, author: 'Shinobi', title: 'The Quantum Question, Answered: What Bitcoin Actually Needs to Change' },
	{ id: 'print-shop', cat: 'Culture', ago: 2900, author: 'Editorial Staff', title: 'Inside the Print Shop: How Issue #1 Became Bitcoin’s Rarest Artifact' },
	{ id: 'halving-charts', cat: 'Mining', ago: 3100, author: 'Micah Zimmerman', title: 'What Happens to Miners After the Next Halving? Five Charts' },
	{ id: 'treasury-guide', cat: 'Markets', ago: 4300, author: 'Nik Hoffman', title: 'A Field Guide to Every Public Bitcoin Treasury Company' },
	{ id: 'self-custody', cat: 'Technology', ago: 6000, author: 'Editorial Staff', title: 'Self-Custody in 2026: A Plain-English Guide' }
];

const byId = new Map(pool.map((s) => [s.id, s]));
const get = (id: string): Story => {
	const s = byId.get(id);
	if (!s) throw new Error(`[bm] unknown story id "${id}"`);
	return s;
};

/* ------------------------------------------------------------
   SLOTS — the editor's choices, by id.
   ------------------------------------------------------------ */
export const lead = get('msci');
export const leadRelated = ['msci-explainer', 'strategy-buy'].map(get);
export const topStories = ['fireblocks', 'jordan', 'abudhabi'].map(get);
export const mostRead = ['quantum-q', 'print-shop', 'halving-charts', 'treasury-guide', 'self-custody'].map(get);

const claimed = new Set([lead, ...leadRelated, ...topStories, ...mostRead].map((s) => s.id));
/** How far back the river reaches before a story belongs to its section front. */
const RIVER_WINDOW = 360;

/** The Latest river — newest first, everything from the window not already on the front. */
export const river: Story[] = pool
	.filter((s) => s.ago < RIVER_WINDOW && !claimed.has(s.id))
	.sort((a, b) => a.ago - b.ago);

export const riverFilters = ['All', 'Markets', 'Policy', 'Technology', 'Mining', 'Culture'] as const;

/** Section fronts — the three newest stories per section from before the river window. */
export const fronts: { name: Section; blurb: string; stories: Story[] }[] = (
	[
		['Markets', 'Price, flows & treasuries'],
		['Policy', 'Law, regulation & the state'],
		['Technology', 'Protocol, wallets & Lightning'],
		['Mining', 'Hashrate, energy & miners']
	] as const
).map(([name, blurb]) => ({
	name,
	blurb,
	stories: pool
		.filter((s) => s.cat === name && s.ago >= RIVER_WINDOW && !claimed.has(s.id))
		.sort((a, b) => a.ago - b.ago)
		.slice(0, 3)
}));

/** Stories that "file" while the page is open (mock live desk). */
export const incoming: Story[] = [
	{ id: 'pq-bip', cat: 'Technology', tag: 'Breaking', title: 'Developers Publish Draft BIP for a Post-Quantum Output Type', author: 'Shinobi', ago: 0, read: 3 }
];

/** Throws if any story is claimed by two slots. Called once in dev. */
export function auditSlots(): void {
	const seen = new Map<string, string>();
	const slots: [string, Story[]][] = [
		['lead', [lead]], ['related', leadRelated], ['tops', topStories], ['mostRead', mostRead],
		['river', river], ...fronts.map((f) => [`front:${f.name}`, f.stories] as [string, Story[]])
	];
	for (const [name, list] of slots)
		for (const s of list) {
			const prev = seen.get(s.id);
			if (prev) throw new Error(`[bm] "${s.id}" is in both ${prev} and ${name}`);
			seen.set(s.id, name);
		}
}

/* ------------------------------------------------------------
   OPINION — the pull quote is optional; most CMS entries won't
   have one, and the card falls back to a headline-led layout.
   ------------------------------------------------------------ */
export const opinion: { id: string; quote?: string; title: string; author: string; role: string }[] = [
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
	{ id: 'o3', title: 'Why We Still Print a Bitcoin Magazine in 2026', author: 'The Editors', role: 'Editorial' }
];

/* ------------------------------------------------------------
   MARKETS — BTC comes from the live price; the rest are delayed
   quotes. `px` is USD so the page can restate it in sats.
   ------------------------------------------------------------ */
export const markets: { sym: string; name: string; px: number; chg: number; dp: number; index?: boolean }[] = [
	{ sym: 'MSTR', name: 'Strategy', px: 214.8, chg: 8.4, dp: 2 },
	{ sym: 'IBIT', name: 'iShares Bitcoin', px: 34.62, chg: 3.0, dp: 2 },
	{ sym: 'MARA', name: 'MARA Holdings', px: 11.27, chg: -1.6, dp: 2 },
	{ sym: 'XAU', name: 'Gold, oz', px: 4182, chg: 0.4, dp: 0 },
	{ sym: 'DXY', name: 'Dollar Index', px: 101.9, chg: -0.3, dp: 1, index: true }
];

/* ------------------------------------------------------------
   BMTV — the schedule drives the card; nothing claims to be
   live unless the clock says it is.
   ------------------------------------------------------------ */
export const shows = [
	{ start: 9 * 60 + 30, mins: 60, time: '9:30 AM', title: 'The Open', note: 'Markets open & the macro tape' },
	{ start: 12 * 60, mins: 15, time: '12:00 PM', title: 'Bitcoin Brief', note: 'The day in five stories' },
	{ start: 16 * 60, mins: 45, time: '4:00 PM', title: 'The Close', note: 'Flows, treasuries & what moved' }
];

export function tvState(nowMin: number) {
	const live = shows.find((s) => nowMin >= s.start && nowMin < s.start + s.mins);
	const next = shows.find((s) => s.start > nowMin);
	const last = [...shows].reverse().find((s) => s.start + s.mins <= nowMin);
	if (live) return { state: 'live' as const, show: live, last };
	if (next) return { state: 'next' as const, show: next, wait: next.start - nowMin, last };
	return { state: 'replay' as const, show: last ?? shows[0], last };
}

/* ------------------------------------------------------------
   PRINT ARCHIVE — covers on a block-height timeline.
   Heights and prices are approximate placeholders for the demo;
   the real values come from the store catalogue's issue dates.
   ------------------------------------------------------------ */
export type ArchiveItem =
	| { kind: 'cover'; t: string; no: string; img: string; year: number; height: number; px: number }
	| { kind: 'halving'; n: string; height: number; year: number };

export const archive: ArchiveItem[] = [
	{ kind: 'cover', t: 'Issue #1', no: 'CGC 9.8', img: '/bmag/products/p9.webp', year: 2012, height: 180_000, px: 5 },
	{ kind: 'halving', n: 'First halving', height: 210_000, year: 2012 },
	{ kind: 'halving', n: 'Second halving', height: 420_000, year: 2016 },
	{ kind: 'halving', n: 'Third halving', height: 630_000, year: 2020 },
	{ kind: 'cover', t: 'The El Salvador Issue', no: '#24', img: '/bmag/products/p7.webp', year: 2021, height: 700_000, px: 47_000 },
	{ kind: 'cover', t: 'To The Moon', no: '#25', img: '/bmag/products/p6.webp', year: 2022, height: 722_000, px: 42_000 },
	{ kind: 'cover', t: 'Censorship Resistant', no: '#26', img: '/bmag/products/p5.webp', year: 2022, height: 740_000, px: 30_000 },
	{ kind: 'cover', t: '10th Anniversary', no: 'Collector’s', img: '/bmag/products/p8.webp', year: 2022, height: 756_000, px: 20_000 },
	{ kind: 'halving', n: 'Fourth halving', height: 840_000, year: 2024 },
	{ kind: 'cover', t: 'The Core Issue', no: '#40', img: '/bmag/products/p16.webp', year: 2026, height: 950_000, px: 54_000 },
	{ kind: 'cover', t: 'The 2036 Issue', no: '#41', img: '/bmag/products/p13.webp', year: 2026, height: 964_000, px: 57_000 },
	{ kind: 'cover', t: 'The Quantum Issue', no: '#42 · Current', img: '/bmag/products/p10.webp', year: 2026, height: 977_000, px: 60_000 }
];

export const navSections = ['News', 'Markets', 'Policy', 'Technology', 'Mining', 'Culture', 'Opinion', 'BMTV', 'Print'] as const;

/** Everything searchable from the ⌘K palette. */
export function allStories(): Story[] {
	return [...pool].sort((a, b) => a.ago - b.ago);
}
