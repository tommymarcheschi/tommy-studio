/* ============================================================
   Bitcoin's Anatomy — hub content (static mock).
   The chapter explainers and figures are real protocol facts.
   The article list under each chapter is placeholder editorial:
   titles, authors and read times stand in for CMS entries.
   ============================================================ */

export type Level = 'Start here' | 'Explainer' | 'Deep dive';
export type AnatomyArticle = { title: string; level: Level; read: number; author: string };
export type Chapter = {
	id: string;
	n: string;
	title: string;
	/** one line for the chapter index */
	hook: string;
	/** the plain-English explanation */
	body: string[];
	/** the number worth remembering */
	figure: { value: string; unit: string; note: string };
	articles: AnatomyArticle[];
};

export const chapters: Chapter[] = [
	{
		id: 'blocks',
		n: '01',
		title: 'Blocks',
		hook: 'What a block is, what’s inside one, and why they arrive every ten minutes.',
		body: [
			'A block is a batch of transactions with a small header stapled to the front. The header is only 80 bytes — six fields — and one of them is the fingerprint of the block before it. That single reference is what turns a pile of blocks into a chain: change anything in an old block and every header after it stops matching.',
			'The rest of the block is the transactions themselves, summarised in the header by one more fingerprint, the Merkle root. A block can carry up to four million weight units — in practice a few thousand transactions.'
		],
		figure: { value: '80', unit: 'bytes', note: 'The entire block header. Everything Bitcoin’s proof of work protects hangs off it.' },
		articles: [
			{ title: 'What Is a Bitcoin Block? The Ten-Minute Version', level: 'Start here', read: 5, author: 'Editorial Staff' },
			{ title: 'Reading a Block Header, Field by Field', level: 'Explainer', read: 8, author: 'Shinobi' },
			{ title: 'Merkle Trees: How One Hash Vouches for Thousands of Transactions', level: 'Deep dive', read: 12, author: 'Shinobi' }
		]
	},
	{
		id: 'mempool',
		n: '02',
		title: 'The mempool',
		hook: 'Where transactions wait, and how miners choose between them.',
		body: [
			'When you send bitcoin, the transaction doesn’t go into a block straight away. It is passed from node to node, and each node that accepts it holds it in memory: its mempool. There is no single mempool — every node keeps its own, and they mostly agree.',
			'Miners build the next block from what’s waiting. Space is limited, so they take the transactions that pay the most for the room they use. When the queue is long, cheap transactions wait; when it’s short, almost anything gets in.'
		],
		figure: { value: '~10', unit: 'minutes', note: 'The average wait for the next block — though any single block can take seconds or an hour.' },
		articles: [
			{ title: 'Where Does My Transaction Go After I Hit Send?', level: 'Start here', read: 4, author: 'Editorial Staff' },
			{ title: 'There Is No “The” Mempool', level: 'Explainer', read: 7, author: 'Shinobi' },
			{ title: 'Replace-by-Fee and Child-Pays-for-Parent: Unsticking a Stuck Transaction', level: 'Deep dive', read: 11, author: 'Micah Zimmerman' }
		]
	},
	{
		id: 'fees',
		n: '03',
		title: 'Fees',
		hook: 'Why you pay per byte, and what a “sat/vB” actually buys.',
		body: [
			'A Bitcoin fee isn’t a percentage of what you send. You are paying for block space, so the price is quoted per unit of space: satoshis per virtual byte, or sat/vB. Sending a million dollars and sending ten can cost exactly the same.',
			'What makes a transaction big is how many separate coins it spends, not how much they’re worth. Fees are also how miners will be paid as the block subsidy keeps halving — which is why the fee market matters to Bitcoin’s long-term security.'
		],
		figure: { value: '100,000,000', unit: 'sats', note: 'In one bitcoin. Fees are priced in sats because a whole coin is far too large a unit.' },
		articles: [
			{ title: 'Why Did My Bitcoin Transaction Cost That Much?', level: 'Start here', read: 5, author: 'Editorial Staff' },
			{ title: 'Sat/vB, Explained With a Parking Garage', level: 'Explainer', read: 6, author: 'Juan Galt' },
			{ title: 'After the Subsidy: Can Fees Alone Secure Bitcoin?', level: 'Deep dive', read: 14, author: 'Nik Hoffman' }
		]
	},
	{
		id: 'mining',
		n: '04',
		title: 'Mining & difficulty',
		hook: 'Hashrate, proof of work and the two-week adjustment.',
		body: [
			'Miners compete to find a block header whose hash falls below a target number. There’s no shortcut: they change a field called the nonce and hash again, trillions of times a second. Finding a valid header is hard; checking one takes a single hash. That asymmetry is proof of work.',
			'If more machines join, blocks would come faster — so every 2,016 blocks the network looks at how long the last batch took and moves the target to pull the average back to ten minutes. Nobody votes on it. It just happens.'
		],
		figure: { value: '2,016', unit: 'blocks', note: 'Between difficulty adjustments — about two weeks at ten minutes a block.' },
		articles: [
			{ title: 'What Bitcoin Miners Actually Do All Day', level: 'Start here', read: 6, author: 'Micah Zimmerman' },
			{ title: 'The Difficulty Adjustment Is Bitcoin’s Most Underrated Idea', level: 'Explainer', read: 8, author: 'Shinobi' },
			{ title: 'Hashprice, Hashrate and the Economics of a Mining Rig', level: 'Deep dive', read: 13, author: 'Micah Zimmerman' }
		]
	},
	{
		id: 'halving',
		n: '05',
		title: 'The halving',
		hook: 'The supply schedule, epoch by epoch.',
		body: [
			'Each block lets its miner create a fixed amount of new bitcoin: the subsidy. It started at 50 BTC in 2009 and is cut in half every 210,000 blocks, roughly every four years. Since block 840,000, in April 2024, it has been 3.125 BTC.',
			'Because the subsidy keeps halving, the total can never pass 21 million. The schedule was written into the software on day one and has run without exception since — which is the whole point.'
		],
		figure: { value: '210,000', unit: 'blocks', note: 'Between halvings. The next one is at block 1,050,000.' },
		articles: [
			{ title: 'The Halving in Five Minutes', level: 'Start here', read: 5, author: 'Editorial Staff' },
			{ title: 'Why 21 Million? The Arithmetic Behind the Cap', level: 'Explainer', read: 7, author: 'Nik Hoffman' },
			{ title: 'Four Halvings, Four Markets: What Actually Happened Each Time', level: 'Deep dive', read: 15, author: 'Nik Hoffman' }
		]
	},
	{
		id: 'transactions',
		n: '06',
		title: 'Keys & transactions',
		hook: 'Inputs, outputs and what it means to own a coin.',
		body: [
			'Bitcoin has no accounts and no balances. What exists is a set of unspent outputs — individual coins of arbitrary size, each locked to a condition, usually “whoever can sign with this key.” Your wallet’s balance is just the coins your keys can unlock, added up.',
			'A transaction spends some of those coins as inputs and creates new ones as outputs. The first transaction in every block is different: the coinbase has no inputs at all. It is where new bitcoin, and all the block’s fees, enter the world.'
		],
		figure: { value: '100', unit: 'blocks', note: 'How long a miner must wait before spending a coinbase reward.' },
		articles: [
			{ title: 'Not Your Keys: What “Owning” Bitcoin Really Means', level: 'Start here', read: 6, author: 'Editorial Staff' },
			{ title: 'UTXOs: Why Bitcoin Thinks in Coins, Not Balances', level: 'Explainer', read: 9, author: 'Shinobi' },
			{ title: 'From Legacy to Taproot: A Field Guide to Address Types', level: 'Deep dive', read: 12, author: 'Shinobi' }
		]
	}
];

/** The six header fields, in order, and the chapter that explains each. */
export const headerFields: { k: string; v: string; to: string }[] = [
	{ k: 'Version', v: '0x20000000', to: 'blocks' },
	{ k: 'Previous block', v: '0000…a3f1c2', to: 'blocks' },
	{ k: 'Merkle root', v: '7d2e…9b40e1', to: 'blocks' },
	{ k: 'Timestamp', v: 'Dec 2, 2026 14:32', to: 'mining' },
	{ k: 'Target (bits)', v: '0x17023a04', to: 'mining' },
	{ k: 'Nonce', v: '2,841,907,331', to: 'mining' }
];

export const glossary: [string, string][] = [
	['Sat', 'A satoshi: one hundred-millionth of a bitcoin, the smallest unit.'],
	['vB', 'Virtual byte: the unit of block space that fees are priced in.'],
	['UTXO', 'Unspent transaction output: one spendable coin.'],
	['Mempool', 'A node’s holding area for valid transactions not yet in a block.'],
	['Hashrate', 'How many guesses per second all miners are making, combined.'],
	['Difficulty', 'How hard it currently is to find a valid block, reset every 2,016 blocks.'],
	['Nonce', 'The header field miners change on each guess.'],
	['Coinbase', 'The first transaction in a block, which pays the miner.']
];
