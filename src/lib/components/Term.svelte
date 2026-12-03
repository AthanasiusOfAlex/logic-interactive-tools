<script lang="ts">
	/**
	 * One of the terms S, M, P, in the colour of its figures: the letter,
	 * italic and bold, as in the course; or, with `text`, a concrete term
	 * written as a word, upright. A term the student has not identified yet
	 * (see lexicon.ts) is written in the ink of the text around it.
	 */
	import type { TermId } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';

	let { term, text }: { term: TermId; text?: string } = $props();

	const lex = lexicon();
	const colour = $derived(lex.shows(term) ? `t-${term}` : 'plain');
</script>

{#if text === undefined}
	<span class="t {colour}">{term}</span>
{:else}
	<span class="w {colour}">{text}</span>
{/if}

<style>
	.t {
		font-family: var(--font-serif);
		font-style: italic;
		font-weight: 700;
	}

	.w {
		font-style: normal;
		font-weight: 600;
	}

	.t-S {
		color: var(--term-s);
	}
	.t-M {
		color: var(--term-m);
	}
	.t-P {
		color: var(--term-p);
	}
</style>
