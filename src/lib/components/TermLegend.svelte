<script lang="ts">
	/** «S término menor · M medio · P término mayor». */
	import { reduccion } from '#lib/content/reduccion.js';
	import { TERMS } from '#lib/logic/syllogism.js';
	import Term from './Term.svelte';

	const { shared } = reduccion;
</script>

<p class="legend">
	{#each TERMS as term (term)}
		<span>
			<span class="visually-hidden">{shared.termLabel(term)}</span><span aria-hidden="true">
				<Term {term} />
				{shared.terms[term]}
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
