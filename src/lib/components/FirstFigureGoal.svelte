<script lang="ts">
	/** «Meta: primera figura», with a small sketch of sub-prae: the middle as subject above, as predicate below. */
	import { useContent } from '#lib/content/context.js';
	import Term from './Term.svelte';

	const { reduccion } = useContent();

	const { shared } = reduccion;
</script>

<span class="goal">
	<span>{shared.goal}</span>
	<span class="visually-hidden">{shared.goalSketch}</span>
	<span class="sketch" aria-hidden="true">
		<span class="cell"><Term term="M" /></span><span class="cell hole"></span>
		<span class="cell hole"></span><span class="cell"><Term term="M" /></span>
	</span>
</span>

<style>
	.goal {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.sketch {
		display: inline-grid;
		grid-template-columns: repeat(2, 1rem);
		gap: 2px;
		font-size: var(--text-sm);
	}

	.cell {
		display: grid;
		place-items: center;
		height: 1rem;
		line-height: 1;
	}

	.hole {
		border: 1px solid var(--rule-strong);
		border-radius: 3px;
	}
</style>
