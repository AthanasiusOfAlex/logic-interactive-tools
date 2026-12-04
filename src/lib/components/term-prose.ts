/**
 * How TermProse.svelte cuts a message into its terms: with S, M and P, the
 * letters standing alone; with the nouns of a lexicon, every form of them
 * (singular and plural), as whole words, longest first. (A plain module, so
 * that it can be tested without a browser.)
 */
import type { Lexicon } from '#lib/logic/triples.js';
import { TERMS, type TermId } from '#lib/logic/syllogism.js';

/** A stretch of a message: plain text, or a term with the role it has. */
export interface Piece {
	text: string;
	term?: TermId;
}

function escape(s: string): string {
	return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The forms of the nouns, lower case, each with its role. */
function formsOf(l: NonNullable<Lexicon>, locale: string): Record<string, TermId> {
	const forms: Record<string, TermId> = {};
	for (const t of TERMS) {
		forms[l.terms[t].sg.toLocaleLowerCase(locale)] = t;
		forms[l.terms[t].pl.toLocaleLowerCase(locale)] = t;
	}
	return forms;
}

/** A message cut into its terms and what lies between them. `locale` folds the case of the nouns. */
export function splitProse(source: string, lexicon: Lexicon, locale: string): Piece[] {
	if (lexicon === null) {
		// The capture group keeps the terms: odd indices are S, M or P.
		return source
			.split(/(?<!\p{L})([SMP])(?!\p{L})/u)
			.map((part, i) => (i % 2 === 1 ? { text: part, term: part as TermId } : { text: part }));
	}
	const forms = formsOf(lexicon, locale);
	const alternatives = Object.keys(forms)
		.sort((a, b) => b.length - a.length)
		.map(escape);
	const pattern = new RegExp(`(?<!\\p{L})(${alternatives.join('|')})(?!\\p{L})`, 'iu');
	return source.split(pattern).map((part, i) => {
		if (i % 2 === 0) return { text: part };
		const term = Object.hasOwn(forms, part.toLocaleLowerCase(locale))
			? forms[part.toLocaleLowerCase(locale)]
			: undefined;
		return term ? { text: part, term } : { text: part };
	});
}
