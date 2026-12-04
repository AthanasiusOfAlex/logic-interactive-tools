/**
 * The content of each language. The Spanish is part of the main bundle; the
 * other languages are fetched when a page in them is opened, by a dynamic
 * import of their directory.
 *
 * A build carries a language only once it is released: `__RELEASED_EN__` and
 * `__RELEASED_IT__` are constants of the build (vite.config.ts, from
 * `RELEASED` in i18n/routes.ts), so the import of a language that is not
 * released is dropped. The dev server can load every language; it is asked
 * for one that is not released only by `npm run dev:pseudo`.
 */

import type { Lang } from '#lib/i18n/routes.js';
import { es } from './es/index';
import type { Content } from './types';

export function contentFor(lang: Lang): Content | Promise<Content> {
	switch (lang) {
		case 'es':
			return es;
		case 'en':
			// `import.meta.env.DEV` is spelled out so that a build can drop the import.
			if (import.meta.env.DEV || __RELEASED_EN__) {
				return import('./en/index').then(({ english }) => english);
			}
			return es;
		case 'it':
			if (import.meta.env.DEV || __RELEASED_IT__) {
				return import('./it/index').then(({ italian }) => italian);
			}
			return es;
		default: {
			const unreachable: never = lang;
			return unreachable;
		}
	}
}
