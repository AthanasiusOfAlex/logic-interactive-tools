<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import type { SentenceParts } from '#lib/content/types.js';
	import type { Terms } from '#lib/logic/render.js';

	const { cuadro } = useContent();

	let {
		parts,
		terms,
		size = 'display'
	}: {
		parts: SentenceParts;
		terms: Terms;
		/** `corner` steps down on narrow screens so a sentence fits in a corner card. */
		size?: 'corner' | 'display';
	} = $props();

	const abstract = $derived(terms === null);
</script>

{#snippet blank()}
	<span class="blank"><span class="visually-hidden">{cuadro.ui.blank}</span></span>
{/snippet}

<!-- prettier-ignore -->
<span class="proposition sentence" class:corner={size === 'corner'}>{#if parts.quantifier === null}{@render blank()}{:else}<span class="piece">{parts.quantifier}</span>{/if} <span class:term={abstract}>{parts.subject}</span> {#if parts.copula === null}{@render blank()}{:else}<span class="piece">{parts.copula}</span>{/if} <span class:term={abstract}>{parts.predicate}</span></span>

<style>
	.sentence {
		display: inline;
		color: var(--ink);
		overflow-wrap: break-word;
		/* Words wrap whole; one is only broken if it cannot fit on a line by itself. */
		hyphens: manual;
	}

	.piece {
		font-weight: 600;
	}

	.blank {
		display: inline-block;
		width: 2.5em;
		height: 1em;
		vertical-align: -0.12em;
		border-bottom: 1px solid var(--rule-strong);
	}

	@media (max-width: 40rem) {
		.corner {
			font-size: var(--text-base);
		}

		/* Short enough that «___ S ___ P» stays on one line in a narrow corner. */
		.corner .blank {
			width: 1.6em;
		}
	}

	@media (max-width: 22.4rem) {
		.corner {
			font-size: var(--text-sm);
		}
	}
</style>
