/* Bitcoin Magazine (concept demo) — the XML site map search engines read: every
   article, section, author, topic, episode and product, with the last two days'
   stories marked up for Google News. (The page at /sitemap is the human one.)
   Content: src/lib/bm/cms.ts. The demo itself stays noindex (BmHead). */
import { listArticles, listAuthors, listTopics, listEpisodes, authorHref, topicHref, episodeHref } from '$lib/bm/cms';
import { snapshotAt } from '$lib/bm/snapshot';
import { ARTICLE_PATH, MAG_PATH, SECTIONS, sectionHref } from '$lib/data/bm-articles';
import { allProducts, productHref, STORE_PATH } from '$lib/data/bm-store';
import type { RequestHandler } from './$types';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);
const PAGES = ['', '/bmtv', '/anatomy', '/glossary', '/print', '/newsletter', '/authors', '/topics'];

export const GET: RequestHandler = async ({ url }) => {
	const now = Date.now();
	const o = url.origin;
	const [articles, authors, topics, episodes] = await Promise.all([listArticles(snapshotAt(now)), listAuthors(), listTopics(), listEpisodes()]);
	const loc = (path: string, extra = '') => `<url><loc>${esc(o + path)}</loc>${extra}</url>`;
	const urls = [
		...PAGES.map((p) => loc(MAG_PATH + p)),
		...SECTIONS.map((s) => loc(sectionHref(s.name))),
		...articles.map((a) => {
			const when = new Date(now - a.ago * 60_000).toISOString();
			// Google News takes stories from the last two days
			const news = a.ago < 2 * 1440
				? `<news:news><news:publication><news:name>Bitcoin Magazine</news:name><news:language>en</news:language></news:publication><news:publication_date>${when}</news:publication_date><news:title>${esc(a.title)}</news:title></news:news>`
				: '';
			return loc(`${ARTICLE_PATH}/${a.slug}`, `<lastmod>${when}</lastmod>${news}`);
		}),
		...authors.map((a) => loc(authorHref(a.name))),
		...topics.map((t) => loc(topicHref(t.name))),
		...episodes.map((e) => loc(episodeHref(e))),
		loc(STORE_PATH),
		...allProducts.filter((p) => p.slug).map((p) => loc(productHref(p)))
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls.join('\n')}
</urlset>`;
	return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'max-age=300' } });
};
