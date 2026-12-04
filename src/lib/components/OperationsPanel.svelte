<script lang="ts">
	/**
	 * The operations of a direct reduction, in three states: the premises still
	 * open (convert, transpose, claim the first figure); the conclusion drawn
	 * (convert it, check the reduction); done (next mood).
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import { CONVERSION_KINDS, type ConversionKind } from '#lib/logic/conversion.js';
	import type { Target } from '#lib/logic/reduction.js';
	import ActionButton from './ActionButton.svelte';

	let {
		selected,
		settled,
		done,
		onconvert,
		ontranspose,
		onconclude,
		oncheck,
		onnext,
		checkId,
		nextId,
		...rest
	}: {
		/** The proposition the conversions act on. */
		selected: Target | null;
		/** The conclusion is drawn: the premises no longer change. */
		settled: boolean;
		done: boolean;
		onconvert: (kind: ConversionKind) => void;
		ontranspose: () => void;
		onconclude: () => void;
		oncheck: () => void;
		onnext: () => void;
		checkId?: string;
		nextId?: string;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> = $props();

	const { reduccion } = useContent();

	const { panel } = reduccion.directa;
</script>

<section class="panel" {...rest}>
	{#if done}
		<ActionButton variant="primary" id={nextId} onclick={onnext}>{panel.next}</ActionButton>
	{:else}
		<div class="group">
			<p class="eyebrow">
				{selected ? panel.convert(selected) : panel.convertHeading}
			</p>
			{#if selected}
				<div class="buttons">
					{#each CONVERSION_KINDS as kind (kind)}
						<ActionButton variant="secondary" onclick={() => onconvert(kind)}>
							{panel[kind]}
						</ActionButton>
					{/each}
				</div>
			{:else}
				<p class="prompt">{panel.prompt}</p>
			{/if}
		</div>
		{#if settled}
			<ActionButton variant="primary" id={checkId} onclick={oncheck}>{panel.check}</ActionButton>
		{:else}
			<div class="group">
				<p class="eyebrow">{panel.premises}</p>
				<div class="buttons">
					<ActionButton variant="secondary" onclick={ontranspose}>
						<span aria-hidden="true">⇅</span>
						{panel.transpose}
					</ActionButton>
					<ActionButton variant="primary" onclick={onconclude}>{panel.conclude}</ActionButton>
				</div>
			</div>
		{/if}
	{/if}
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.prompt {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--ink-soft);
		font-size: var(--text-sm);
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-3);
		}
	}
</style>
