import { error } from '@sveltejs/kit';
import { findSection, sectionArticles } from '$lib/data/bm-articles';
import type { PageLoad } from './$types';

// rendered on the server so link previews get the section's own title
export const ssr = true;
export const prerender = false;

export const load: PageLoad = ({ params }) => {
	const section = findSection(params.name);
	if (!section) error(404, 'We couldn’t find that section.');
	return { section, articles: sectionArticles(section.name) };
};
