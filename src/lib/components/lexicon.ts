/**
 * The terms the propositions of a page are written with, passed down by
 * context to every component that writes a proposition or a term: null for
 * S, M and P, or a triple of nouns. A page sets it; outside a page that set
 * it, the terms are S, M and P. (A plain module, so that typed lint can
 * follow the import.)
 *
 * A page may also say which terms the student has identified so far: the
 * others are written without the colour of their role, so that the colours
 * do not give the roles away (the resolution of syllogisms, step 1).
 */
import { getContext, setContext } from 'svelte';
import type { Lexicon } from '#lib/content/reduccion.js';
import type { TermId } from '#lib/logic/syllogism.js';

export interface LexiconContext {
	readonly current: Lexicon;
	/** Whether a term is written in the colour of its role. */
	shows(term: TermId): boolean;
}

const KEY = Symbol('lexicon');

/**
 * Called by a page while it is created; `get` and `known` are read
 * reactively. Without `known` every term shows its role.
 */
export function setLexicon(get: () => Lexicon, known?: () => readonly TermId[]): void {
	setContext<LexiconContext>(KEY, {
		get current() {
			return get();
		},
		shows: (term) => known === undefined || known().includes(term)
	});
}

/** The lexicon of the enclosing page; S, M and P when none was set. */
export function lexicon(): LexiconContext {
	return getContext<LexiconContext | undefined>(KEY) ?? { current: null, shows: () => true };
}
