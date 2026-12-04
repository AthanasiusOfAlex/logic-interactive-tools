<script lang="ts">
	/**
	 * The four conditions of the premises, each with its state: a number while
	 * it is pending, a ✓ when it is met, the dashed «open» treatment when it
	 * fails (a finding, never red). A settled condition carries the line that
	 * explains it. A screen reader hears the label, then the state, then the
	 * line; the number and the ✓ are not read. The page places the list in its
	 * grid through the attributes it passes; they go to the section.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import { CONDITIONS, type Resolution } from '#lib/logic/resolution.js';
	import { lexicon } from './lexicon.js';
	import type { ConditionStates } from './resolution-view.js';
	import TermProse from './TermProse.svelte';

	const { resolucion } = useContent();
	const { conditions } = resolucion.shared;

	let {
		resolution,
		states,
		...rest
	}: {
		resolution: Resolution;
		states: ConditionStates;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> = $props();

	const lex = lexicon();
</script>

<section class="conditions" {...rest}>
	<p class="eyebrow">{conditions.heading}</p>
	<ol>
		{#each CONDITIONS as id, i (id)}
			{@const state = states[id]}
			<li data-state={state}>
				<span class="n" aria-hidden="true">{state === 'met' ? '✓' : i + 1}</span>
				<span class="what">
					<span class="label">
						{conditions.labels[id]}<span class="visually-hidden">: {conditions[state]}.</span>
					</span>
					{#if state !== 'pending'}
						<span class="detail">
							<TermProse text={resolucion.conditionDetail(id, resolution, lex.current)} />
						</span>
					{/if}
				</span>
				<span class="status" aria-hidden="true">{conditions[state]}</span>
			</li>
		{/each}
	</ol>
</section>

<style>
	.conditions {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
	}

	ol {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--rule);
	}

	li {
		display: grid;
		grid-template-columns: 1.375rem minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: baseline;
		padding: var(--space-2) var(--space-2);
		border-bottom: 1px solid var(--rule);
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	.n {
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-size: var(--text-xs);
		font-weight: 600;
	}

	.what {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	.detail {
		font-size: var(--text-xs);
		color: var(--ink-soft);
	}

	.status {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	li[data-state='met'] {
		color: var(--ink);
	}

	li[data-state='met'] .n {
		color: var(--on-accent);
		background: var(--ink);
		border-color: var(--ink);
	}

	/* A condition that fails is a finding, not a wrong answer: the «open» colour, never red. */
	li[data-state='failed'] {
		color: var(--open);
		background: var(--open-soft);
		border: 1px dashed var(--open);
		border-radius: var(--radius-sm);
	}

	li[data-state='failed'] .label,
	li[data-state='failed'] .detail {
		color: var(--ink);
	}
</style>
