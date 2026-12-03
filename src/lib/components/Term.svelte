<script lang="ts">
	/**
	 * One of the terms S, M, P, in the colour of its figures: the letter,
	 * italic and bold, as in the course; or, with `text`, a concrete term
	 * written as a word, upright.
	 */
	import type { TermId } from '#lib/logic/syllogism.js';

	let { term, text }: { term: TermId; text?: string } = $props();
</script>

{#if text === undefined}
	<span class="t t-{term}">{term}</span>
{:else}
	<span class="w t-{term}">{text}</span>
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
