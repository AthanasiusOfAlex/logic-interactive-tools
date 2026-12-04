import type { LayoutLoad } from './$types';
import { contentFor } from '#lib/content/index.js';
import { langOf } from '#lib/i18n/routes.js';

export const prerender = true;

// The error page has no params, so the language also comes from the path.
// The content is not serialised: this `load` runs again in the browser.
export const load: LayoutLoad = async ({ params, url }) => {
	const lang = params.lang ?? langOf(url.pathname);
	return { lang, content: await contentFor(lang) };
};
