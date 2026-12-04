<script lang="ts">
	/**
	 * The end of a proof ad absurdum: two propositions that contradict each
	 * other, then the closing sentence. In the colour of «indeterminado», never
	 * red: the contradiction is the point of the proof, not a mistake.
	 * Extra attributes go to the box.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import type { Categorical } from '#lib/logic/syllogism.js';
	import CategoricalSentence from './CategoricalSentence.svelte';
	import TermProse from './TermProse.svelte';

	const { reduccion } = useContent();

	let {
		first,
		second,
		closing,
		...rest
	}: {
		first: Categorical;
		second: Categorical;
		closing: string;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> = $props();
</script>

<div class="clash" {...rest}>
	<p class="pair">
		<span><CategoricalSentence proposition={first} /></span>
		<span class="versus">{reduccion.absurdum.contradicts}</span>
		<span><CategoricalSentence proposition={second} /></span>
	</p>
	<p><TermProse text={closing} /></p>
</div>

<style>
	.clash {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--open);
		border-radius: var(--radius);
		background: var(--open-soft);
		font-size: var(--text-sm);
	}

	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-3);
		font-size: var(--text-lg);
	}

	.versus {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--open);
	}
</style>
