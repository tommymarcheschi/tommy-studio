/* ============================================================
   Bitcoin Magazine homepage (concept demo) — article copy.
   Written sample text for the article pages, keyed by slug
   (see bm-articles.ts for how a headline becomes a slug).
   • News and opinion: illustrative copy for a demo dated
     December 2, 2026. The events are invented to match the mock
     headlines on the homepage. It is not real reporting, and no
     one is quoted.
   • Learn: the explainers linked from Bitcoin's anatomy. These
     describe how Bitcoin actually works.
   An article without an entry here falls back to placeholder text.
   ============================================================ */

export const COPY: Record<string, { dek?: string; body: string[] }> = {
	/* ---------------- Markets ---------------- */
	"what-the-msci-decision-means-for-every-public-bitcoin-treasury-company": {
		dek: "The index question hung over one stock, but the answer sets the terms for every company that holds bitcoin on its balance sheet.",
		body: [
			"For most of the autumn, the largest corporate holder of bitcoin traded with an asterisk. An index provider was deciding whether companies whose main asset is bitcoin still belonged in its flagship benchmarks, and a removal would have forced every fund tracking those benchmarks to sell. That question is now settled, and the asterisk is gone.",
			"The decision matters well beyond one ticker. More than a hundred listed companies now hold bitcoin as a treasury asset, and most of them are too small to be in a major index today. What they wanted to know was whether the door would still be open when they grew into it. An exclusion rule written for the largest holder would have applied to all of them eventually.",
			"It also changes how these companies are financed. Convertible debt and preferred shares are easier to sell when the buyer knows that passive funds will keep holding the common stock underneath. With the index overhang removed, the cost of raising money to buy more bitcoin falls, which is the entire model.",
			"None of this makes the trade safe. A treasury company is still a leveraged position in a volatile asset, and a stock that trades at a premium to the bitcoin it holds can lose that premium quickly. What has changed is narrower: the risk now lies in the asset and the balance sheet, not in a committee’s definition of an operating company."
		]
	},
	"spot-etf-flows-turn-positive-for-a-third-straight-session": {
		dek: "After two weeks of redemptions, money is moving back into the spot funds, led by the largest of them.",
		body: [
			"Spot bitcoin exchange-traded funds took in new money for a third session running, the longest streak of inflows since October. The turn follows two weeks in which the same funds were the main source of selling pressure in the market.",
			"The flows are concentrated. The largest fund accounted for more than half of the day’s total, with the remainder spread across four others. Several smaller products were flat, and none of the major funds recorded a net redemption.",
			"Three days is a short run, and flows tend to follow price as much as lead it. But the direction matters for a rally that began with corporate holders rather than fund buyers. A move supported by both has more behind it than a move supported by one."
		]
	},
	"spot-bitcoin-etfs-log-412m-in-net-inflows-as-price-reclaims-60k": {
		body: [
			"Spot bitcoin exchange-traded funds recorded $412 million in net inflows as the price moved back above $60,000, their strongest single day in more than a month. BlackRock’s IBIT accounted for more than half of the total.",
			"Trading volume rose with the flows. Turnover across the group ran well above its thirty-day average, with most of it arriving in the first two hours of the U.S. session, as the price crossed the level it had failed at twice in November.",
			"The inflow extends a run that began at the start of the week. Fund holdings are now back to where they stood before the mid-November selloff, which means the redemptions of the past fortnight have been fully replaced."
		]
	},
	"abu-dhabi-exchange-to-list-grayscales-spot-bitcoin-etf-starting-dec-9": {
		dek: "The listing gives investors in the Gulf a locally traded way to hold spot bitcoin, in local market hours.",
		body: [
			"The Abu Dhabi Securities Exchange will list Grayscale’s spot bitcoin fund on December 9, the exchange said, giving investors in the Gulf a way to buy the product on a local venue and in local trading hours.",
			"The listing is a cross-listing of the existing fund, not a new product. Shares will trade in dirhams and settle through the exchange’s own clearing system, which makes the fund available to regional institutions whose mandates restrict them to locally listed securities.",
			"Abu Dhabi has spent several years building a regulatory framework for digital assets, and its sovereign funds have disclosed holdings in U.S. spot bitcoin ETFs. A domestic listing is the next step in that direction: the same exposure, without leaving the home market."
		]
	},
	"strategy-adds-2-140-btc-bringing-holdings-to-652-000-coins": {
		dek: "The latest purchase was funded by share sales and takes the company’s holdings past 3% of the supply that will ever exist.",
		body: [
			"Strategy bought another 2,140 bitcoin last week, according to a filing, bringing its total holdings to 652,000 coins. The purchase was paid for with proceeds from its ongoing sale of common and preferred shares.",
			"At that size the company holds a little more than 3% of the 21 million bitcoin that will ever exist. Its average purchase price remains well below the market, which leaves it with a substantial unrealized gain even after the autumn drawdown.",
			"The pace of buying has slowed from earlier in the year, when weekly purchases regularly ran to five figures. The company has said it will keep buying for as long as it can raise capital on terms that add bitcoin per share, and the removal of the index question should make that easier."
		]
	},
	"options-market-prices-a-70-chance-of-70k-by-march-expiry": {
		dek: "Traders are paying up for upside again, though the options market’s odds are not a forecast.",
		body: [
			"Bitcoin options expiring in March now imply roughly a 70% chance that the price trades at $70,000 at some point before they expire, up from about even odds a week ago. The shift followed this week’s rebound.",
			"The change is visible in what traders are buying. Open interest in calls at $70,000 and $75,000 has risen sharply, and the premium that puts had commanded over calls since mid-November has disappeared.",
			"Implied odds deserve some caution. They describe what options cost, which reflects hedging demand and positioning as well as belief, and they measure the chance of touching a price, not of staying there. They are a record of where money is going more than a prediction of where the price will be."
		]
	},

	/* ---------------- News / Technology ---------------- */
	"fireblocks-cuts-cost-of-quantum-safe-bitcoin-transactions-to-about-3": {
		body: [
			"Researchers at Fireblocks have published open-source work that brings the cost of a quantum-resistant bitcoin transaction down to about $3 at current fee rates, roughly a twentieth of what earlier constructions required. The method needs no change to Bitcoin’s consensus rules.",
			"The obstacle has always been size. Signatures designed to resist a quantum computer are far larger than the ones Bitcoin uses today, and Bitcoin charges by the byte. The new construction commits to the bulky data with a hash and reveals only what a given spend needs, so most of it never reaches the chain.",
			"There are trade-offs. The scheme works inside the script rules that exist now, which makes it more awkward to use than a purpose-built output type would be, and wallets would have to add support. Its authors describe it as a bridge: something holders can use if they want protection before the network agrees on a permanent answer."
		]
	},
	"bitcoin-core-31-0-release-candidate-lands-with-faster-initial-block-download": {
		body: [
			"The first release candidate for Bitcoin Core 31.0 is available for testing, and the change most users will notice is how quickly a new node gets up to date. Initial block download, the process of fetching and verifying the whole chain, is substantially faster on ordinary hardware.",
			"Part of the gain comes from assumeutxo, which lets a node start from a recent snapshot of the set of unspent coins and become usable within hours, then verify the full history in the background. The snapshot is checked against a hash built into the software, so the node is never asked to trust the peer that supplied it.",
			"Release candidates exist to be broken. Developers are asking people to run the build on spare machines, sync from scratch, and report anything unexpected before the final version is tagged. A node that is easier to start is a node more people will run, which is the reason the work gets done."
		]
	},
	"lightning-liquidity-crosses-6-000-btc-as-ark-and-splicing-go-mainstream": {
		dek: "Capacity on the payment network has reached a new high, and two upgrades have changed how that capacity gets used.",
		body: [
			"Public capacity on the Lightning Network has passed 6,000 BTC for the first time. The figure counts only channels announced to the network, so the true amount is higher, but the direction is clear after a long plateau.",
			"Two developments explain most of the growth. Splicing lets a channel be resized without closing it, so a wallet can add or remove funds in a single on-chain transaction instead of two. That removes the choice users once faced between keeping money in a channel and keeping it available.",
			"Ark addresses a different problem: getting a new user started without opening a channel for them first. A service provider batches many users into one on-chain output, each keeping the ability to leave on their own. Wallets built on it can receive a first payment with no setup, which is where most new users used to give up."
		]
	},
	"developers-publish-draft-bip-for-a-post-quantum-output-type": {
		body: [
			"A group of Bitcoin developers has published a draft proposal for a new output type designed to resist attack by a quantum computer. It would be opt-in and could be added as a soft fork, so coins that never use it would be unaffected.",
			"The draft specifies an output that commits to a hash-based signature scheme alongside the existing one, so that a holder can spend normally today and still have a quantum-safe path if one is ever needed. Signatures on that path are much larger, and the proposal spends most of its length on keeping that cost contained.",
			"Publication is the start of the process. The draft now goes to the mailing list for review, where its cryptographic choices, its effect on block space and its handling of old exposed coins will all be argued over. Its authors expect that to run well into 2027."
		]
	},
	"the-quantum-question-answered-what-bitcoin-actually-needs-to-change": {
		dek: "The threat is specific, the timeline is uncertain, and the fix is mostly a matter of deciding. A plain account of all three.",
		body: [
			"Start with what a quantum computer could and could not do. Bitcoin relies on two kinds of mathematics: hash functions, which secure mining and addresses, and elliptic-curve signatures, which prove ownership. A large enough quantum computer would weaken the first only modestly. It would break the second outright, by deriving a private key from a public key.",
			"That makes exposure the question. A public key is revealed when coins are spent, and in some older and newer output types it is visible from the start. Coins behind a hashed address that has never been spent from are protected until they move. Coins whose public key is already on the chain, including many of the earliest ones, would be the first at risk.",
			"No machine capable of this exists, and estimates of when one might range from a decade to never. But migration is slow. Every holder has to move their own coins, and the network has to agree on what to move them to. That argues for settling the design early and leaving the deadline open.",
			"What needs to change is therefore short to state: a new signature scheme, a new output type to carry it, and wallet support. The hard part is a question with no technical answer, which is what to do about exposed coins whose owners never move them."
		]
	},

	/* ---------------- Policy ---------------- */
	"jordans-central-bank-publishes-rules-letting-banks-hold-bitcoin": {
		body: [
			"Jordan’s central bank has published rules that allow licensed banks to hold bitcoin on their own balance sheets and on behalf of customers. The framework takes effect at the start of the new year.",
			"The conditions are strict. At least 90% of holdings must be kept in cold storage, private keys must be generated and held inside the country, and banks must maintain capital against the full value of the position. Custody may be outsourced only to a provider licensed locally.",
			"The rules follow a law passed earlier in the year that brought digital assets under formal supervision. Banks that want to offer the service will need separate approval, and the central bank has said it will review the limits after the first year of operation."
		]
	},
	"senate-banking-committee-schedules-market-structure-markup-for-next-week": {
		dek: "The bill that would divide oversight of digital assets between two regulators moves to its first committee vote.",
		body: [
			"The Senate Banking Committee has scheduled a markup of its digital asset market structure bill for next week, the first formal vote on the legislation in the chamber.",
			"The bill sets out which assets fall under the Securities and Exchange Commission and which under the Commodity Futures Trading Commission, and creates a registration path for exchanges and brokers. Bitcoin’s own status is not in dispute: it is treated as a commodity in every version of the text. The argument is over everything else, and over how much authority each agency receives.",
			"A markup is where amendments are offered and counted, so the text that leaves the room may differ from the one that enters it. The bill would then need floor time in a crowded calendar, and would have to be reconciled with the version the House passed."
		]
	},
	"japan-plans-to-keep-bitcoin-etfs-out-of-tax-free-nisa-accounts": {
		dek: "Even if spot bitcoin funds are approved in Japan, they are set to stay outside the country’s most popular savings wrapper.",
		body: [
			"Japan’s financial regulator plans to exclude bitcoin exchange-traded funds from NISA, the tax-free investment accounts held by millions of households, according to a proposal under discussion. The exclusion would apply even if spot bitcoin funds are approved for listing.",
			"NISA was built to move household savings out of bank deposits and into long-term investments, and the products eligible for it are screened for that purpose. Officials have indicated that an asset as volatile as bitcoin does not fit the programme’s aims, whatever its legal status.",
			"The effect would be to separate two questions that are often run together. Japan is moving toward treating digital assets as financial products and lowering the tax on gains from them. Allowing them into a tax-free account designed for retirement savings is a different step, and one the regulator is not prepared to take."
		]
	},
	"putin-calls-on-russian-lawmakers-to-pass-crypto-tax-rules-by-new-year": {
		dek: "The Kremlin wants the tax treatment of mining and digital assets settled in law before January.",
		body: [
			"Russia’s president has asked lawmakers to pass rules on the taxation of digital assets before the end of the year, pressing parliament to finish work that has been in committee since the summer.",
			"The measures would set how income from mining and from the sale of digital assets is taxed for companies and individuals, and would require miners to report their output to the tax authority. Mining was legalized in the country in 2024, and industrial operations have expanded since, particularly in regions with surplus power.",
			"Russian policy on the subject has moved in one direction for several years: toward permitting and taxing the activity instead of banning it, while keeping restrictions on domestic payments. The remaining questions are mostly about rates and reporting, which is what the deadline is meant to settle."
		]
	},
	"texas-strategic-bitcoin-reserve-makes-its-second-purchase": {
		dek: "The state’s reserve fund has bought again, and this time it is taking custody of the coins itself.",
		body: [
			"The Texas Strategic Bitcoin Reserve has made its second purchase, the state comptroller’s office said, adding to the position it opened earlier in the year.",
			"The reserve was created by the legislature as a fund separate from the state’s general revenue, with authority to hold assets above a set market value, a test that only bitcoin currently meets. Its first purchase was made through an exchange-traded fund while custody arrangements were put in place. The second was made directly.",
			"The amounts are small beside the state’s budget, and the fund’s managers have described it as a long-term holding, not a trading position. Its significance is as a precedent. Several other states have passed or are considering similar laws, and they are watching how Texas handles custody, reporting and audit."
		]
	},

	/* ---------------- Mining ---------------- */
	"american-bitcoin-gets-up-to-460m-to-leave-hut-8-mining-sites": {
		dek: "The agreement would hand the sites back to their owner and leave the miner looking for somewhere new to plug in.",
		body: [
			"American Bitcoin will receive up to $460 million to vacate the mining sites it occupies under its arrangement with Hut 8, according to terms the companies disclosed. The payment depends on how quickly the facilities are handed back.",
			"The reason is what the sites are worth for other uses. Large power connections that are already built and energized are scarce, and demand for them from data-centre operators has pushed their value above what mining at current margins can earn. For the owner of the site, paying a tenant to leave can be the better trade.",
			"For the miner, the money funds a move. Machines can be relocated, and the company has said it intends to redeploy its fleet elsewhere. Securing cheap power takes longer than moving hardware, however, and some hashrate is likely to be offline in the meantime."
		]
	},
	"hashprice-slides-to-cycle-low-as-difficulty-adjusts-up-4-2": {
		body: [
			"Hashprice, the revenue a miner earns per unit of computing power, has fallen to its lowest level of the current cycle after the network’s difficulty adjusted upward by 4.2%. The adjustment reflects new machines coming online faster than the price has risen.",
			"The pressure is uneven. Operators with recent hardware and cheap power still earn a margin at these levels. Those running older machines or paying market rates for electricity are close to break-even, and transaction fees, which remain low, are not making up the difference.",
			"The response among smaller public miners has been to lean on a second business. Several have signed contracts to host computing for artificial intelligence companies at the same sites, which pays a fixed rate regardless of the bitcoin price. With the next halving due in 2028, the firms that reach it will be the ones whose costs are lowest or whose revenue is least dependent on mining."
		]
	},
	"ethiopias-grid-operator-signs-three-new-mining-offtake-deals": {
		dek: "The state utility is selling more of its surplus hydropower to miners, and collecting foreign currency for it.",
		body: [
			"Ethiopia’s state power utility has signed three more agreements to supply electricity to bitcoin mining operations, adding to the contracts it has built up over the past three years.",
			"The logic is surplus. The country has built hydroelectric capacity faster than it has built the transmission lines to deliver that power to homes and industry, which leaves generation stranded near the dams. Miners can set up next to the source and pay for electricity that would otherwise earn nothing, and they pay in foreign currency.",
			"The arrangement has its critics, since much of the population still lacks reliable electricity. The utility’s position is that the revenue helps pay for the grid expansion that would change that, and that the contracts can be scaled back as domestic demand catches up."
		]
	},

	/* ---------------- Culture ---------------- */
	"the-bitcoin-library-movement-opens-its-100th-branch-in-lagos": {
		dek: "What began as a shelf of donated books is now a hundred reading rooms, and the newest is in Nigeria’s largest city.",
		body: [
			"The hundredth branch of a volunteer network of Bitcoin libraries has opened in Lagos, in two rooms above a print shop in Yaba. It holds a few hundred books, a row of secondhand laptops and a noticeboard of meetup times.",
			"The model is the same everywhere. Each branch is run by local volunteers, stocked with donated books on money, economics and software, and open to anyone. Most also run free evening classes: how to set up a wallet, how to back it up, how to tell a real opportunity from a scam.",
			"That last subject fills the room. In places where people have lost savings to schemes dressed up as cryptocurrency, the most useful thing a library can offer is a way to tell the difference. The organizers measure success less by adoption than by how many people leave able to explain to someone else what they have just learned."
		]
	},
	"why-the-next-generation-of-bitcoin-art-lives-off-chain-and-in-print": {
		dek: "After the rush to put images on a blockchain, the artists who stayed are making things you can hang on a wall.",
		body: [
			"The first wave of Bitcoin art was posters and memes, made to be passed around. The second arrived with the idea that an image could itself live on a blockchain, and for a while that was where the attention and the money went.",
			"What has lasted is quieter. The artists still working on the subject are mostly making physical things: screen prints, letterpress, engravings in numbered editions. The scarcity is the old kind, the kind a print studio has always produced, and what the buyer receives is an object.",
			"There is a logic to it. Bitcoin’s own claim is that some things should be hard to make more of, and a signed print in an edition of a few hundred makes the same claim without needing a network to back it. The work has also moved on from logos. The better pieces are about time, energy, trust and the people who built the thing."
		]
	},
	"inside-the-print-shop-how-issue-1-became-bitcoins-rarest-artifact": {
		dek: "A magazine printed in 2012 for a few thousand readers was never meant to be kept. That is why so few copies survive.",
		body: [
			"The first issue of Bitcoin Magazine was printed in 2012, when the network was three years old and a bitcoin cost a few dollars. It was put together by a small group of volunteers for a readership that could have fitted into a lecture hall.",
			"Nobody treated it as an artifact. Copies were read, lent, folded into bags and thrown away, as magazines are. The print run was small to begin with, and the number of copies that survive in good condition is smaller by an order of magnitude.",
			"That is what makes a graded copy rare. Professional grading encases a magazine in a sealed holder and assigns it a score for condition, and a high score on a first issue means it passed through more than a decade without the handling a magazine normally gets. The few that did have become the nearest thing the subject has to a first edition."
		]
	},

	/* ---------------- Opinion ---------------- */
	"bitcoins-quantum-plan-should-be-boring-thats-the-point": {
		body: [
			"There are two ways to get the quantum question wrong. One is to wave it away as a problem for some other decade. The other is to treat it as an emergency that justifies rushing a change into the protocol. Both mistakes come from confusing how serious a problem is with how quickly it needs solving.",
			"The serious part is real. A large quantum computer would break the signatures that prove ownership of coins, and replacing a signature scheme across a network with no one in charge takes years. Starting early is plain prudence.",
			"But the way to start is slowly and in public. Write the proposal. Let cryptographers attack it. Measure what it does to block space. Build it into wallets as an option long before anyone needs it. None of this makes for a dramatic announcement, and that is as it should be.",
			"Bitcoin’s record on upgrades is a record of patience. The changes that worked were the ones argued over for years and activated only once the objections ran out. A quantum plan that follows that pattern will look dull from the outside. Dull, here, means it is being done properly."
		]
	},
	"the-msci-exit-was-the-best-thing-to-happen-to-treasury-companies": {
		body: [
			"For months the argument against bitcoin treasury companies came down to a definition. They were said not to be real operating businesses, and so not to belong in an index of them. The threat of exclusion did what threats do: it forced the question to be answered.",
			"The answer mattered less than the fact of having one. Uncertainty was the cost. Lenders priced it into every convertible, and the equity carried a discount for a risk that had nothing to do with bitcoin or with how the companies were run. That discount is now gone.",
			"It also made the weaker companies show themselves. A firm with real cash flow, sensible leverage and a clear policy could explain why it held bitcoin. A firm that had simply copied the trade could not. The pressure of the review separated the two more effectively than any analyst report.",
			"Index committees change their minds, and they will again. But each time the rules are tested and the companies are still standing, the next challenge gets harder to mount. The exit, in the end, was a stress test, and the model passed it."
		]
	},
	"why-we-still-print-a-bitcoin-magazine-in-2026": {
		body: [
			"We are asked, fairly often, why a publication about digital money still ships paper. The news is online within the minute. The price is on every screen. What is the printed issue for?",
			"It is for the things that do not expire by the afternoon. An argument that takes six thousand words to make. A piece of art given a full spread. An interview that still reads well in five years. A magazine is a decision about what was worth keeping from a period of time, and print makes that decision permanent.",
			"There is a parallel we find hard to ignore. Bitcoin’s whole design is a refusal to be edited after the fact. A printed page has the same property. Once it is on the press it cannot be quietly updated, corrected without a trace, or taken down. We have to be right, or be wrong on the record.",
			"So we print. Not out of nostalgia, and not because it is easy, since it is the hardest thing we do. We print because some things are worth slowing down for, and because a shelf of issues is a history of this subject that no one can revise."
		]
	},

	/* ================= Learn: Bitcoin's anatomy ================= */
	"what-is-a-bitcoin-block-the-ten-minute-version": {
		body: [
			"A block is a batch of transactions that the network has agreed on. Roughly every ten minutes a miner gathers a few thousand waiting transactions, checks that each one is valid, and publishes them together. Once a block is accepted, the payments inside it are part of the record.",
			"Every block has two parts. The larger part is the list of transactions. The smaller part is the header, eighty bytes that summarize the block and, crucially, include a fingerprint of the block that came before. That reference is what turns separate blocks into a chain: change an old block and every header after it stops matching.",
			"Blocks have a size limit, which is why space in them is scarce and why transactions bid for it with fees. The first transaction in each block is special. It pays the miner the newly issued bitcoin plus the fees from everything else in the block, and it is the only way new bitcoin comes into existence.",
			"The ten-minute rhythm is an average, not a schedule. Blocks can arrive seconds apart or an hour apart. The network adjusts how hard they are to produce so that, over time, the average holds."
		]
	},
	"reading-a-block-header-field-by-field": {
		body: [
			"A block header is eighty bytes long and has six fields. Everything that secures a block is in those eighty bytes, which is why a device that stores only headers can still check that a chain is genuine.",
			"The first field is the version, four bytes that miners also use to signal readiness for upgrades. The second is the hash of the previous block’s header, thirty-two bytes that link this block to its parent. The third is the merkle root, another thirty-two bytes: a single hash that commits to every transaction in the block.",
			"The last three fields are four bytes each. The timestamp records roughly when the block was mined. The field called bits is a compact encoding of the target, the number the header’s hash must fall below. The nonce is a counter that miners change over and over, hashing the header each time, looking for a result under the target.",
			"Four billion nonce values are not enough for modern hardware, which runs through them in a fraction of a second. So miners also alter data inside the first transaction, which changes the merkle root and gives them a fresh header to try. The search continues until someone finds a hash low enough, and that header becomes the proof of the work done."
		]
	},
	"merkle-trees-how-one-hash-vouches-for-thousands-of-transactions": {
		body: [
			"A block can hold several thousand transactions, yet its header has room for only one thirty-two-byte value to represent them. The structure that makes that possible is a merkle tree.",
			"It is built from the bottom up. Each transaction is hashed. The hashes are paired and each pair is hashed together, giving half as many values. That row is paired and hashed again, and so on, until one hash remains. If a row has an odd number of entries, the last one is paired with itself. The final value is the merkle root, and it goes in the header.",
			"Change any transaction and its hash changes, which changes its parent, and its parent’s parent, all the way to the root. So the root commits to every transaction and to their order. No one can swap, add or remove one without producing a different header, and a different header means the mining work has to be done again.",
			"The useful consequence is the short proof. To show that a transaction is in a block you do not need the other transactions. You need only the sibling hash at each level of the tree, about twelve hashes for a block of four thousand transactions. A phone wallet can check that against a header and know the payment was included."
		]
	},
	"where-does-my-transaction-go-after-i-hit-send": {
		body: [
			"When you send bitcoin, your wallet builds a transaction, signs it with your private key and hands it to a node, one of the computers that run the network. Nothing has been settled at this point. You have made an announcement.",
			"The node checks it: are the coins real, are they unspent, is the signature valid, is the fee high enough to bother with? If it passes, the node keeps a copy and tells the nodes it is connected to, which run the same checks and pass it on. Within a few seconds most of the network has seen it. This waiting area is called the mempool.",
			"Miners choose from that pool when they build a block. Since space is limited they generally take the transactions paying the most per unit of size. If yours pays a competitive fee it is likely to be in the next block or two. If it pays less than everyone else, it waits.",
			"Once a block containing your transaction is mined, it has one confirmation. Each block built on top of that one adds another, and each makes the payment harder to undo. For everyday amounts one or two are plenty. For large ones, six has long been the convention."
		]
	},
	"there-is-no-the-mempool": {
		body: [
			"People speak of the mempool as if it were a single place. It is not. Every node keeps its own list of the unconfirmed transactions it has heard about, in its own memory, and no two lists are guaranteed to match.",
			"They differ for ordinary reasons. Transactions take time to travel, so a node may not have seen the newest ones. Each node has a memory limit, three hundred megabytes by default, and when the list is full it drops the lowest-paying transactions and raises its minimum fee. Operators can change that limit and other settings, and a node that was recently restarted begins nearly empty.",
			"Nodes also apply policy: rules about which transactions they will relay that are stricter than the rules for what is valid in a block. A transaction can be perfectly valid and still be refused by nodes whose policy excludes it. Those rules are local choices, and they vary.",
			"This matters in practice. A website showing the mempool is showing one node’s view. A transaction that has been dropped from some nodes may still be held by others, including a miner’s. Because nothing forces agreement before a block is mined, the block is where agreement actually happens."
		]
	},
	"replace-by-fee-and-child-pays-for-parent-unsticking-a-stuck-transaction": {
		body: [
			"A transaction gets stuck when its fee is too low for miners to include it. It has not failed. It is waiting in line behind transactions that pay more, and it may wait for hours or days. There are two standard ways to move it forward.",
			"The first is replace-by-fee. The sender creates a new version of the same transaction, spending the same coins, with a higher fee. Nodes accept the replacement if it pays enough more than the original, and miners, who earn more from it, mine the new version instead. Only one of the two can ever confirm, because both spend the same coins.",
			"The second is child-pays-for-parent, and it works even for the person receiving the payment. You spend the unconfirmed output of the stuck transaction in a new transaction and attach a generous fee to that. A miner can collect the child’s fee only by confirming the parent first, so miners evaluate the two as a package and include both.",
			"Which to use depends on who you are. If you sent the payment and your wallet supports it, replacing is simpler and cheaper, since it needs no additional transaction. If you are the recipient, or the sender cannot replace, the child transaction is the tool. Most modern wallets offer at least one of them as a button labelled something like “speed up”."
		]
	},
	"why-did-my-bitcoin-transaction-cost-that-much": {
		body: [
			"The first surprise for most people is that the fee has nothing to do with the amount sent. Moving a thousand dollars and moving a million can cost exactly the same. What you pay for is space in a block, so the fee depends on how much data your transaction takes up.",
			"The size depends mostly on how many separate coins you are spending. Your wallet does not hold one balance. It holds a collection of pieces received at different times, and each piece you spend adds data to the transaction. A payment assembled from twenty small pieces is much larger, and so much more expensive, than the same payment made from one.",
			"The second factor is demand. Block space is limited and transactions compete for it, so the going rate per unit of size rises when the network is busy and falls when it is quiet. The same transaction can cost a few cents on a calm weekend and many dollars during a rush.",
			"You have some control. If a payment is not urgent, choose a lower fee rate and wait. When fees are low, combine your small pieces into one so that future payments are cheaper. And use a wallet with modern address types, which take less space for the same payment."
		]
	},
	"sat-vb-explained-with-a-parking-garage": {
		body: [
			"Think of a block as a parking garage with a fixed number of spaces that empties and refills every ten minutes. The operator wants to earn as much as possible from each fill, so the spaces go to whoever pays the most per space. That price per space is what a fee rate is.",
			"In Bitcoin the unit of space is the virtual byte, and the price is quoted in satoshis, the smallest unit of bitcoin. A fee rate of ten sat/vB means ten satoshis for each virtual byte your transaction occupies. A motorcycle and a bus pay the same rate. The bus pays more in total because it takes more spaces.",
			"The word virtual is there because not all data is charged equally. Since the SegWit upgrade, signature data counts for a quarter as much as the rest of a transaction, a discount meant to reflect that it is cheaper for the network to carry. A transaction’s virtual size is its size after applying that discount.",
			"So the fee you pay is simply rate times size. When the garage is half empty, almost any rate gets you in. When there is a queue at the entrance, you either raise your bid or wait for a quieter hour. The wallet’s fee estimate is its guess at the lowest bid that will get you into one of the next few fills."
		]
	},
	"after-the-subsidy-can-fees-alone-secure-bitcoin": {
		body: [
			"Miners are paid in two ways: newly issued bitcoin, called the subsidy, and the fees attached to transactions. Today the subsidy is 3.125 bitcoin per block and makes up nearly all of a miner’s income. It halves every four years or so and reaches zero around the year 2140. Long before then, fees will have to carry most of the weight.",
			"This matters because what miners earn is what an attacker has to outspend. The cost of rewriting recent history is tied to how much honest mining exists, and the amount of mining is tied to how much it pays. If total revenue fell far enough, the network would be cheaper to attack.",
			"The optimistic case is straightforward. The subsidy shrinks in bitcoin terms, but if the price rises, its value in purchasing power may not shrink as fast. Meanwhile demand for block space can grow, and block space is fixed, so competition for it should push fees up. A network that settles a great deal of value can support a meaningful fee per block.",
			"The cautious case is that fee income is uneven. It spikes when the network is busy and collapses when it is quiet, and a quiet period with almost no subsidy is a period of thin security. Researchers have also asked whether miners might compete to re-mine a block containing unusually large fees. None of this is urgent, and none of it is settled. It is the longest-running open question in Bitcoin’s design."
		]
	},
	"what-bitcoin-miners-actually-do-all-day": {
		body: [
			"A mining machine does one thing: it guesses. It takes a block header, runs it through a hash function, and checks whether the result is below a target number. It almost never is. So the machine changes one small value in the header and tries again, trillions of times a second.",
			"There is no shortcut. A hash function gives no hint about which input will produce a low output, so the only method is to try. That is the point. A valid block is proof that an enormous number of guesses were made, which means real energy was spent, which is what makes the record expensive to rewrite.",
			"Around the machines is a business. Someone has to choose which transactions go into the block, and most miners leave that to a pool, which also combines many miners’ effort and shares the rewards so that income arrives steadily and not as a rare jackpot. The miner’s own job is mostly to keep machines running, cool and connected to the cheapest power available.",
			"That last part decides who survives. Every miner runs similar hardware and is paid the same amount for the same work. The difference between profit and loss is the electricity bill, which is why mining gathers wherever power is cheap, surplus or otherwise wasted."
		]
	},
	"the-difficulty-adjustment-is-bitcoins-most-underrated-idea": {
		body: [
			"Bitcoin aims to produce a block every ten minutes. But the amount of computing power pointed at it changes constantly. If nothing compensated for that, more miners would mean faster blocks, and the supply schedule would run ahead of itself.",
			"The compensation is automatic. Every 2,016 blocks, about two weeks, each node looks at how long those blocks actually took. If they came faster than ten minutes on average, the target gets harder to hit. If they came slower, it gets easier. No one votes and no one is consulted. Every node does the same arithmetic and arrives at the same answer.",
			"The effect is that no amount of mining power can speed up issuance. Double the world’s hashrate and blocks arrive faster for a fortnight at most, then return to schedule. It works in reverse as well. When a large share of miners was forced offline in 2021, blocks slowed, the difficulty dropped, and the network carried on.",
			"It is easy to overlook because it never makes news. But it is the reason a decentralized system can keep time without a clock, and the reason the supply schedule can be relied on. Much of what people trust about Bitcoin rests on this one feedback loop."
		]
	},
	"hashprice-hashrate-and-the-economics-of-a-mining-rig": {
		body: [
			"Three numbers describe a mining operation. Hashrate is how many guesses per second its machines can make. Efficiency is how much electricity each machine uses per unit of hashrate. The power price is what that electricity costs. Nearly everything else follows from those.",
			"Revenue is described by hashprice: what one unit of hashrate earns in a day. It rises with the bitcoin price and with transaction fees, and it falls as network difficulty rises, because a fixed reward is being divided among more machines. A miner controls none of these.",
			"Cost is mostly power. Multiply a machine’s consumption by the electricity price and you have its daily running cost. Set that against hashprice and you have a break-even point. A new, efficient machine on cheap power stays profitable at a hashprice that would force an old machine on expensive power to switch off.",
			"That is why the industry looks the way it does. Hardware loses its edge within a few years as better models arrive. Halvings cut revenue in half on a known date. The operators that last are those with the lowest power costs and the discipline to replace machines on time, and every downturn pushes out the rest."
		]
	},
	"the-halving-in-five-minutes": {
		body: [
			"New bitcoin enters circulation as a reward to whoever mines each block. That reward is not constant. Every 210,000 blocks, roughly every four years, it is cut in half. The event is called the halving.",
			"The reward started at 50 bitcoin per block in 2009. It fell to 25 in 2012, to 12.5 in 2016, to 6.25 in 2020 and to 3.125 in 2024. The next cut, to 1.5625, comes at block 1,050,000, which is expected in 2028.",
			"The schedule is in the software that every node runs, so it is not a decision anyone makes. A block that pays its miner more than the permitted amount is simply rejected. The date is not fixed, though, because it is counted in blocks and not days, and blocks arrive at only roughly ten-minute intervals.",
			"Two things follow. The supply of new bitcoin shrinks on a known timetable, which is where the cap of 21 million comes from. And miners take an immediate cut in income each time, so the least efficient ones are squeezed. What the price does afterwards is a separate question, and one the code does not answer."
		]
	},
	"why-21-million-the-arithmetic-behind-the-cap": {
		body: [
			"The number 21 million is not written anywhere in Bitcoin’s code as a limit. It is what you get when you add up the schedule. The code specifies a starting reward and a rule for reducing it, and the total falls out of the arithmetic.",
			"The reward begins at 50 bitcoin and halves every 210,000 blocks. So the first period issues 210,000 times 50, which is 10.5 million. The second issues half that, the third half again. The series 50 + 25 + 12.5 and so on approaches 100 without reaching it, and 210,000 times 100 is 21 million.",
			"In practice the total is very slightly less. Bitcoin is counted in whole units called satoshis, a hundred-millionth of a bitcoin, and each halving rounds down to a whole number of them. After thirty-three halvings the reward rounds down to zero and issuance stops, a little short of 21 million, around the year 2140.",
			"Why those starting numbers were chosen is not recorded with any certainty. What is clear is the design intent: a supply that is known in advance, declines on a fixed timetable, and cannot be increased by anyone. The cap is enforced by every node independently checking that no block pays more than the schedule allows."
		]
	},
	"four-halvings-four-markets-what-actually-happened-each-time": {
		body: [
			"The first halving came in November 2012, when the reward fell from 50 to 25 bitcoin and the price was around twelve dollars. Few people outside a small community noticed. Over the following year the price rose past a thousand dollars and then fell by more than 80%.",
			"The second, in July 2016, cut the reward to 12.5 with the price near $650. The run that followed peaked just under $20,000 in December 2017, and was followed again by a long decline. The third, in May 2020, cut the reward to 6.25 with the price around $8,600, weeks after a global market crash. The peak came in November 2021, near $69,000.",
			"The fourth, in April 2024, was different in one respect. For the first time the price set a new record before the halving, not after it, helped by the approval of spot exchange-traded funds in the United States that January. The reward fell to 3.125.",
			"It is tempting to read a law into this, and four events are too few to support one. Each cycle also had its own causes: a new exchange era, a retail mania, a wave of monetary stimulus, a new class of fund buyer. What the halving reliably does is reduce the amount of new supply. What the market does with that has been different every time."
		]
	},
	"not-your-keys-what-owning-bitcoin-really-means": {
		body: [
			"Owning bitcoin means one thing in practice: knowing a secret number, called a private key, that can authorize spending certain coins. There is no account in your name and no register of owners. Whoever can produce a valid signature with the key can move the coins.",
			"A wallet is a tool for managing those keys. Most generate them from a seed phrase, a list of twelve or twenty-four ordinary words that you write down when you set the wallet up. Those words are the wallet. Anyone who has them can recreate every key and spend everything, and if you lose them along with the device, nothing can bring the coins back.",
			"When you keep bitcoin on an exchange, the exchange holds the keys. What you have is its promise to pay you. That is convenient, and for many people a reasonable choice for small amounts, but it carries the risks any promise does: the company can be hacked, can fail, or can freeze withdrawals.",
			"Holding your own keys removes those risks and replaces them with responsibility. There is no password reset. The sensible approach is to begin with a small amount, write the seed phrase on paper and store it somewhere safe from fire, water and other people, never type it into a website, and practise restoring the wallet before trusting it with more."
		]
	},
	"utxos-why-bitcoin-thinks-in-coins-not-balances": {
		body: [
			"A bank keeps a balance for each customer and adjusts it up and down. Bitcoin has no balances. It keeps track of individual pieces of bitcoin, each created by an earlier transaction and not yet spent. These are called unspent transaction outputs, or UTXOs.",
			"The nearest comparison is cash. If you have received payments of 0.5, 0.2 and 0.1 bitcoin, your wallet holds three separate pieces, like three notes of different value. The balance it shows you is just their sum. The network itself has no record of the total, only of the pieces.",
			"Pieces cannot be partly spent. To pay someone 0.3 you hand over the whole 0.5 piece, and the transaction creates two new ones: 0.3 for the recipient and about 0.2 back to you as change, less the fee. The original is now spent and can never be used again. That is how the network prevents the same coins being spent twice.",
			"This design has consequences worth knowing. Checking a transaction is simple, because a node only needs to confirm that the pieces being spent exist and are unspent. Fees depend on how many pieces you spend, not how much. And since your pieces are linked whenever you spend them together, how a wallet chooses them affects your privacy."
		]
	},
	"from-legacy-to-taproot-a-field-guide-to-address-types": {
		body: [
			"A bitcoin address is a compact way of writing the conditions for spending coins. Over the years several formats have been introduced, and you can tell them apart by how they begin.",
			"Addresses starting with 1 are the original format, usually called legacy. They are understood by everything but take the most block space to spend from, so they cost the most in fees. Addresses starting with 3 arrived in 2012 and can hide a more complicated arrangement, such as one requiring several signatures, behind a short address.",
			"Addresses starting with bc1q came with the SegWit upgrade in 2017. They move signature data to a part of the transaction that is charged at a discount, so spending from them is noticeably cheaper, and they use a format designed to catch typing errors. This is the most common type in use today.",
			"Addresses starting with bc1p are Taproot, activated in 2021. They use a newer signature scheme and make a simple payment and a complex contract look identical on the chain, which helps privacy and saves space. For most people the advice is short: use bc1q or bc1p if your wallet offers them, and know that sending between different types works without any special steps."
		]
	}
};
