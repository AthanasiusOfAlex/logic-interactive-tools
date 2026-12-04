<script lang="ts">
	/**
	 * Prose in which the terms are set as terms: with S, M and P, the letters
	 * standing alone; with the nouns of the lexicon of the page, every form of
	 * them (singular and plural), as whole words, longest first.
	 */
	import { useContent } from '#lib/content/context.js';
	import type { Lexicon } from '#lib/logic/triples.js';
	import { TERMS, type TermId } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';
	import Term from './Term.svelte';

	let { text }: { text: string } = $props();

	const { locale } = useContent();

	const lex = lexicon();

	interface Piece {
		text: string;
		term?: TermId;
	}

	function escape(s: string): string {
		return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	}

	/** The forms of the nouns, lower case, each with its role. */
	function formsOf(l: NonNullable<Lexicon>): Record<string, TermId> {
		const forms: Record<string, TermId> = {};
		for (const t of TERMS) {
			forms[l.terms[t].sg.toLocaleLowerCase(locale)] = t;
			forms[l.terms[t].pl.toLocaleLowerCase(locale)] = t;
		}
		return forms;
	}

	function split(source: string, l: Lexicon): Piece[] {
		if (l === null) {
			// The capture group keeps the terms: odd indices are S, M or P.
			return source
				.split(/(?<!\p{L})([SMP])(?!\p{L})/u)
				.map((part, i) => (i % 2 === 1 ? { text: part, term: part as TermId } : { text: part }));
		}
		const forms = formsOf(l);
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

	const pieces = $derived(split(text, lex.current));
</script>

<!-- prettier-ignore -->
{#each pieces as piece, i (i)}{#if piece.term && lex.current === null}<Term term={piece.term} />{:else if piece.term}<Term term={piece.term} text={piece.text} />{:else}{piece.text}{/if}{/each}
