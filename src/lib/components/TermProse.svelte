<script lang="ts">
	/**
	 * Prose in which the terms are set as terms: with S, M and P, the letters
	 * standing alone; with the nouns of the lexicon of the page, every form of
	 * them (singular and plural), as whole words, longest first.
	 */
	import { useContent } from '#lib/content/context.js';
	import { lexicon } from './lexicon.js';
	import { splitProse } from './term-prose.js';
	import Term from './Term.svelte';

	let { text }: { text: string } = $props();

	const { locale } = useContent();

	const lex = lexicon();

	const pieces = $derived(splitProse(text, lex.current, locale));
</script>

<!-- prettier-ignore -->
{#each pieces as piece, i (i)}{#if piece.term && lex.current === null}<Term term={piece.term} />{:else if piece.term}<Term term={piece.term} text={piece.text} />{:else}{piece.text}{/if}{/each}
