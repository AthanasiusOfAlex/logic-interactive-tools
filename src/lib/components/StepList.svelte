<script lang="ts" module>
	import type { Categorical } from '#lib/logic/syllogism.js';

	/** One step taken: its label, and the proposition it changed (`from`) or gave (`to`). */
	export interface StepItem {
		label: string;
		from?: Categorical;
		to?: Categorical;
	}
</script>

<script lang="ts">
	/**
	 * «Pasos»: the thread of the steps taken, each with its before and after.
	 * Without `onundo` and `onrestart` it is read-only; `heading` null drops the
	 * heading (the list is then named from outside, e.g. by `aria-labelledby`).
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import ActionButton from './ActionButton.svelte';
	import CategoricalSentence from './CategoricalSentence.svelte';

	const { reduccion } = useContent();

	let {
		steps,
		onundo,
		onrestart,
		heading = reduccion.directa.steps.heading,
		...rest
	}: {
		steps: readonly StepItem[];
		onundo?: () => void;
		onrestart?: () => void;
		heading?: string | null;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> = $props();

	const { steps: text } = reduccion.directa;
</script>

<section class="steps" {...rest}>
	{#if heading !== null || onundo || onrestart}
		<header>
			{#if heading !== null}<h2>{heading}</h2>{/if}
			{#if onundo}
				<ActionButton variant="small" disabled={steps.length === 0} onclick={onundo}>
					{text.undo}
				</ActionButton>
			{/if}
			{#if onrestart}
				<ActionButton variant="link" disabled={steps.length === 0} onclick={onrestart}>
					{text.restart}
				</ActionButton>
			{/if}
		</header>
	{/if}
	{#if steps.length === 0}
		<p class="none">{text.none}</p>
	{:else}
		<ol>
			{#each steps as step, i (i)}
				<li>
					<span class="label">{step.label}</span>
					{#if step.to}
						<span class="change">
							{#if step.from}<CategoricalSentence proposition={step.from} />
								<span aria-hidden="true">→</span>{/if}
							<CategoricalSentence proposition={step.to} />
						</span>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
</section>

<style>
	.steps {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: 0 var(--space-4);
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	h2 {
		margin-right: auto;
		font-size: var(--text-lg);
	}

	.none {
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	ol {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: step;
	}

	li {
		position: relative;
		display: flex;
		flex-direction: column;
		padding: 0 0 var(--space-3) var(--space-6);
		counter-increment: step;
	}

	li::before {
		content: counter(step);
		position: absolute;
		left: 0;
		top: 0.1em;
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid var(--accent);
		border-radius: 50%;
		background: var(--paper);
		color: var(--accent);
		font-size: 0.75rem;
		font-weight: 700;
	}

	/* The thread that joins one step to the next. */
	li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: calc(0.6875rem - 0.5px);
		top: 1.6rem;
		bottom: 0;
		border-left: 1px solid var(--rule-strong);
	}

	/* The operations are written in the accent, as in the course figure. */
	.label {
		color: var(--accent-strong);
		font-size: var(--text-sm);
		font-weight: 600;
	}

	.change {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.steps {
			padding-inline: var(--space-1);
		}
	}
</style>
