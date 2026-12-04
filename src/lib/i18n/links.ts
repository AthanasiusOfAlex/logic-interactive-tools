import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { RouteId } from '$app/types';
import { pathFor, type Lang, type RouteKey } from './routes.js';

/**
 * The href of a link. A translated path is not a route id, so it goes through
 * `resolve()` as a plain pathname (no leading slash): the kit prefixes it with
 * the base, which during prerendering is relative to the page being rendered.
 * The generated `Path` type lists only the static routes, and there are none
 * under an optional parameter, so it is `never` here: hence the one cast of `resolve`.
 */
export function href(key: RouteKey, lang: Lang): string {
	return (resolve as (pathname: string) => string)(pathFor(key, lang).slice(1));
}

/** The href of a route in the language of the current page. */
export function link(key: RouteKey): string {
	return href(key, page.data.lang);
}

type KeyOf<T extends string> = T extends '/[[lang=lang]]'
	? ''
	: T extends `/[[lang=lang]]/${infer R}`
		? R
		: never;
type Expect<T extends true> = T;
type Equal<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

// A route without paths in `routes.ts` (or the reverse) fails `npm run check`.
export type RoutesCovered = Expect<Equal<KeyOf<RouteId>, RouteKey>>;

/** The generated route id of a key, to compare with `page.route.id`. */
export function routeIdOf(key: RouteKey): RouteId {
	return key === '' ? '/[[lang=lang]]' : `/[[lang=lang]]/${key}`;
}
