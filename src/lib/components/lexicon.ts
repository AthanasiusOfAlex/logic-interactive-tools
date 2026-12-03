/**
 * The terms the propositions of a page are written with, passed down by
 * context to every component that writes a proposition or a term: null for
 * S, M and P, or a triple of nouns. A page sets it; outside a page that set
 * it, the terms are S, M and P. (A plain module, so that typed lint can
 * follow the import.)
 */
import { getContext, setContext } from 'svelte';
import type { Lexicon } from '#lib/content/reduccion.js';

export interface LexiconContext {
	readonly current: Lexicon;
}

const KEY = Symbol('lexicon');

/** Called by a page while it is created; `get` is read reactively. */
export function setLexicon(get: () => Lexicon): void {
	setContext<LexiconContext>(KEY, {
		get current() {
			return get();
		}
	});
}

/** The lexicon of the enclosing page; S, M and P when none was set. */
export function lexicon(): LexiconContext {
	return getContext<LexiconContext | undefined>(KEY) ?? { current: null };
}
