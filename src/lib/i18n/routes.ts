/**
 * The routes of the app in every language: pure data and pure functions.
 * No imports from `$app/*`, `svelte` or `@sveltejs/kit`: this file is read by
 * `vite.config.ts`, the hooks, `src/params.ts` and the tests.
 *
 * The pages live under `src/routes/[[lang=lang]]/` at their Spanish paths (the
 * route key). A translated public path is mapped to that internal path by the
 * `reroute` hook (`internalPath`).
 */

export const ALL_LANGS = ['es', 'en', 'it'] as const;
export type Lang = (typeof ALL_LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

/**
 * The languages that are released. A language is released by adding it here;
 * nothing else needs to change (vite.config.ts reads this list to decide
 * which languages a build carries).
 */
export const RELEASED: readonly Lang[] = ['es', 'en', 'it'];

/**
 * `npm run dev:pseudo`: the dev server offers every language, released or
 * not. Never in a build. (`import.meta.env` is absent when `vite.config.ts`
 * reads this file, hence the cast.)
 */
const env = (import.meta as { env?: { DEV?: boolean; VITE_PSEUDO?: string } }).env;
export const PSEUDO: boolean = env?.DEV === true && env.VITE_PSEUDO === '1';

/** The languages that are built and offered. */
export const LANGS: readonly Lang[] = PSEUDO ? ALL_LANGS : RELEASED;

export type RouteKey =
	| ''
	| 'cuadro'
	| 'cuadro/construir'
	| 'cuadro/inferir'
	| 'cuadro/explorar'
	| 'reduccion'
	| 'reduccion/directa'
	| 'reduccion/absurdum'
	| 'reduccion/modos'
	| 'resolucion'
	| 'resolucion/guiada'
	| 'resolucion/resolver'
	| 'resolucion/algoritmo';

export const ROUTE_KEYS: readonly RouteKey[] = [
	'',
	'cuadro',
	'cuadro/construir',
	'cuadro/inferir',
	'cuadro/explorar',
	'reduccion',
	'reduccion/directa',
	'reduccion/absurdum',
	'reduccion/modos',
	'resolucion',
	'resolucion/guiada',
	'resolucion/resolver',
	'resolucion/algoritmo'
];

/**
 * The path of each route in each language, without prefix or leading slash.
 * A translation has as many segments as the Spanish path: the relative links
 * of a prerendered page are computed from the internal path (routes.test.ts).
 */
export const paths = {
	'': { es: '', en: '', it: '' },
	cuadro: { es: 'cuadro', en: 'square', it: 'quadrato' },
	'cuadro/construir': {
		es: 'cuadro/construir',
		en: 'square/build',
		it: 'quadrato/costruire'
	},
	'cuadro/inferir': { es: 'cuadro/inferir', en: 'square/infer', it: 'quadrato/inferire' },
	'cuadro/explorar': {
		es: 'cuadro/explorar',
		en: 'square/explore',
		it: 'quadrato/esplorare'
	},
	reduccion: { es: 'reduccion', en: 'reduction', it: 'riduzione' },
	'reduccion/directa': {
		es: 'reduccion/directa',
		en: 'reduction/direct',
		it: 'riduzione/diretta'
	},
	'reduccion/absurdum': {
		es: 'reduccion/absurdum',
		en: 'reduction/absurdum',
		it: 'riduzione/absurdum'
	},
	'reduccion/modos': {
		es: 'reduccion/modos',
		en: 'reduction/moods',
		it: 'riduzione/modi'
	},
	resolucion: { es: 'resolucion', en: 'solving', it: 'risoluzione' },
	'resolucion/guiada': {
		es: 'resolucion/guiada',
		en: 'solving/guided',
		it: 'risoluzione/guidata'
	},
	'resolucion/resolver': {
		es: 'resolucion/resolver',
		en: 'solving/solve',
		it: 'risoluzione/risolvere'
	},
	'resolucion/algoritmo': {
		es: 'resolucion/algoritmo',
		en: 'solving/algorithm',
		it: 'risoluzione/algoritmo'
	}
} satisfies Record<RouteKey, Record<Lang, string>>;

/** The non-default languages of the list: the ones that carry a URL prefix. */
export function prefixedLangs(langs: readonly Lang[] = LANGS): Lang[] {
	return langs.filter((lang) => lang !== DEFAULT_LANG);
}

/** The public pathname of a route, with a leading slash. */
export function pathFor(key: RouteKey, lang: Lang): `/${string}` {
	const path = paths[key][lang];
	if (lang === DEFAULT_LANG) return `/${path}`;
	return path === '' ? `/${lang}` : `/${lang}/${path}`;
}

function segments(pathname: string): string[] {
	const trimmed = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
	return trimmed.split('/').slice(1);
}

function isLang(value: string | undefined, langs: readonly Lang[]): value is Lang {
	return value !== undefined && (langs as readonly string[]).includes(value);
}

/** The language and route of a public pathname, for the given languages only. */
export function parsePath(
	pathname: string,
	langs: readonly Lang[] = LANGS
): { lang: Lang; key: RouteKey } | null {
	if (!pathname.startsWith('/')) return null;
	const parts = segments(pathname);
	let lang: Lang = DEFAULT_LANG;
	if (parts.length > 0 && isPrefix(parts[0])) {
		if (!isLang(parts[0], prefixedLangs(langs))) return null;
		lang = parts[0];
		parts.shift();
	} else if (!langs.includes(DEFAULT_LANG)) {
		return null;
	}
	const rest = parts.join('/');
	for (const key of ROUTE_KEYS) {
		if (paths[key][lang] === rest) return { lang, key };
	}
	return null;
}

function isPrefix(value: string | undefined): value is Lang {
	return (ALL_LANGS as readonly string[]).includes(value ?? '') && value !== DEFAULT_LANG;
}

/** A path that no route answers. */
export const NO_PAGE = '/-';

/**
 * For `reroute`: the internal route path of a public path of a non-default
 * language, or `undefined` for everything else. Never throws.
 *
 * A path under the prefix of a language that is no page of it goes nowhere:
 * otherwise `/en/cuadro/construir`, an internal path, would show the page.
 */
export function internalPath(pathname: string, langs: readonly Lang[] = LANGS): string | undefined {
	const parsed = parsePath(pathname, langs);
	if (parsed === null) {
		return isLang(pathname.split('/')[1], prefixedLangs(langs)) ? NO_PAGE : undefined;
	}
	if (parsed.lang === DEFAULT_LANG) return undefined;
	const internal = paths[parsed.key][DEFAULT_LANG];
	return internal === '' ? `/${parsed.lang}` : `/${parsed.lang}/${internal}`;
}

/** The language a path belongs to by its first segment alone. */
export function langOf(pathname: string, langs: readonly Lang[] = LANGS): Lang {
	const first = pathname.split('/')[1];
	return isLang(first, prefixedLangs(langs)) ? first : DEFAULT_LANG;
}

/** Every public path of the non-default languages, for `prerender.entries`. */
export function localizedEntries(langs: readonly Lang[] = LANGS): `/${string}`[] {
	return prefixedLangs(langs).flatMap((lang) => ROUTE_KEYS.map((key) => pathFor(key, lang)));
}
