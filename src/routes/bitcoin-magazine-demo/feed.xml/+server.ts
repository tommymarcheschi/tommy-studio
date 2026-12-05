/* Bitcoin Magazine (concept demo) — the RSS feed: the newest thirty articles.
   Podcast apps, readers and aggregators take the paper from here. Content: src/lib/bm/cms.ts. */
import { listArticles } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import { ARTICLE_PATH, MAG_PATH } from '$lib/data/bm-articles';
import type { RequestHandler } from './$types';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

export const GET: RequestHandler = async ({ url }) => {
	const now = Date.now();
	const list = await listArticles(snapshotAt(now), { limit: 30 });
	const items = list
		.map((a) => {
			const link = `${url.origin}${ARTICLE_PATH}/${a.slug}`;
			return `<item><title>${esc(a.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${esc(a.dek)}</description><category>${esc(a.cat)}</category><dc:creator>${esc(a.author)}</dc:creator><pubDate>${new Date(now - a.ago * 60_000).toUTCString()}</pubDate></item>`;
		})
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Bitcoin Magazine (concept demo)</title>
<link>${url.origin}${MAG_PATH}</link>
<atom:link href="${url.origin}${url.pathname}" rel="self" type="application/rss+xml" />
<description>Sample articles for a redesign proposal. Not real reporting.</description>
<language>en-us</language>
${items}
</channel>
</rss>`;
	return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'max-age=300' } });
};
