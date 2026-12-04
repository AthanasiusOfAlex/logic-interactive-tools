<script lang="ts">
	/**
	 * The row of the steps of a guided exercise. `current` is 0-based;
	 * `steps.length` means that all are done. Past steps show ✓, the current one
	 * carries `aria-current="step"`; screen readers hear «Paso 2 de 4: …».
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';

	let {
		steps,
		current,
		...rest
	}: {
		steps: readonly string[];
		current: number;
	} & Omit<HTMLAttributes<HTMLOListElement>, 'class' | 'children'> = $props();

	const { reduccion } = useContent();

	const { absurdum } = reduccion;
</script>

<ol class="stepper" {...rest}>
	{#each steps as name, i (i)}
		<li class:past={i < current} aria-current={i === current ? 'step' : undefined}>
			<span class="n" aria-hidden="true">{i < current ? '✓' : i + 1}</span>
			<span aria-hidden="true">{name}</span>
			<span class="visually-hidden">
				{absurdum.stepOf(i + 1, steps.length, name)}{#if i < current}, {absurdum.stepDone}{/if}
			</span>
		</li>
	{/each}
</ol>

<style>
	.stepper {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0;
	}

	.n {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-size: 0.75rem;
		font-weight: 700;
	}

	.past {
		color: var(--ink-soft);
	}

	[aria-current] {
		color: var(--accent-strong);
		font-weight: 600;
	}
</style>
