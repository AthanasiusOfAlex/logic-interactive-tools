/**
 * The content of each language. The Spanish is part of the main bundle; the
 * other languages will be fetched when a page in them is opened, by a dynamic
 * import of their directory. Until they are written, they show the Spanish.
 */

import type { Lang } from '#lib/i18n/routes.js';
import { es } from './es/index';
import type { Content } from './types';

export function contentFor(lang: Lang): Content | Promise<Content> {
	switch (lang) {
		case 'es':
		case 'en':
		case 'it':
			return es;
		default: {
			const unreachable: never = lang;
			return unreachable;
		}
	}
}
