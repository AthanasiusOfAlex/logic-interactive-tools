/**
 * The languages as the switcher offers them: each named in itself, so the
 * same on every page whatever its language.
 */

import type { Lang } from '#lib/i18n/routes.js';

export interface LanguageName {
	/** What the switcher shows. */
	short: string;
	/** What a screen reader hears. */
	name: string;
}

export const languages: Readonly<Record<Lang, LanguageName>> = {
	es: { short: 'ES', name: 'Español' },
	en: { short: 'EN', name: 'English' },
	it: { short: 'IT', name: 'Italiano' }
};
