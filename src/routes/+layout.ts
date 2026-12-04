import type { LayoutLoad } from './$types';
import { langOf } from '#lib/i18n/routes.js';

export const prerender = true;

// The error page has no params, so the language also comes from the path.
export const load: LayoutLoad = ({ params, url }) => ({
	lang: params.lang ?? langOf(url.pathname)
});
