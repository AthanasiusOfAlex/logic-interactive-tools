<script lang="ts">
	/** «S término menor · M medio · P término mayor», or with nouns «gato · término menor». */
	import { useContent } from '#lib/content/context.js';
	import { TERMS } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';
	import Term from './Term.svelte';

	const { reduccion } = useContent();

	const { shared } = reduccion;
	const lex = lexicon();
</script>

<p class="legend">
	{#each TERMS.filter((t) => lex.shows(t)) as term (term)}
		{@const entry = shared.legendEntry(term, lex.current)}
		<span>
			<span class="visually-hidden">{shared.termLabel(term, lex.current)}</span><span
				aria-hidden="true"
			>
				<Term {term} text={lex.current === null ? undefined : entry.term} />
				{entry.role}
			</span>
		</span>
	{/each}
</p>

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		margin-top: var(--space-3);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}
</style>
