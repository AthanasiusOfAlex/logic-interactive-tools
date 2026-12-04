<script lang="ts">
	/**
	 * The solution written out step by step: an eyebrow and a numbered list.
	 * Meant as a child of `ResultPanel`, whose column sets the gap between the
	 * two, so they are returned without a wrapper.
	 */
	import { useContent } from '#lib/content/context.js';
	import TermProse from './TermProse.svelte';

	let { steps }: { steps: readonly string[] } = $props();

	const { resolucion } = useContent();
	const { builder } = resolucion.resolver;
</script>

<p class="eyebrow">{builder.solutionHeading}</p>
<ol class="solution">
	{#each steps as step, i (i)}
		<li><TermProse text={step} /></li>
	{/each}
</ol>

<style>
	.solution {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--text-sm);
	}
</style>
