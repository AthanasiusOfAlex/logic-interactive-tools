/**
 * The content of each language. The Spanish is part of the main bundle; the
 * other languages will be fetched when a page in them is opened, by a dynamic
 * import of their directory. Until one is written it has no pages, except on
 * the dev server of `npm run dev:pseudo`, which shows it in the
 * pseudo-language (testing/pseudo.ts).
 */

import { PSEUDO, type Lang } from '#lib/i18n/routes.js';
import { es } from './es/index';
import type { Content } from './types';

export function contentFor(lang: Lang): Content | Promise<Content> {
	switch (lang) {
		case 'es':
			return es;
		case 'en':
		case 'it':
			// `import.meta.env.DEV` is spelled out so that a build drops the import.
			if (import.meta.env.DEV && PSEUDO) {
				return import('./testing/pseudo').then(({ pseudo }) => pseudo(es));
			}
			return es;
		default: {
			const unreachable: never = lang;
			return unreachable;
		}
	}
}
