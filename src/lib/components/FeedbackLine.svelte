<script lang="ts">
	/**
	 * The comment on the last action, between the card and the panel: a live
	 * region that stays in the page (and keeps its height) while idle.
	 * Neutral for an operation applied, red for a refusal, green for success.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import ActionButton from './ActionButton.svelte';
	import TermProse from './TermProse.svelte';

	const { reduccion } = useContent();

	let {
		tone,
		text,
		onundo,
		id,
		...rest
	}: {
		tone: 'idle' | 'info' | 'ok' | 'bad';
		text: string | null;
		/** When given, an inline «Deshacer» follows the text. */
		onundo?: () => void;
		id?: string;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'id'> = $props();
</script>

<div {id} class="feedback {tone}" aria-live="polite" {...rest}>
	{#if text}
		<span class="mark" aria-hidden="true">
			{tone === 'ok' ? '✓' : tone === 'bad' ? '✕' : '→'}
		</span>
		<p>
			<TermProse {text} />
			{#if onundo}
				<ActionButton variant="link" inline onclick={onundo}>
					{reduccion.directa.steps.undo}
				</ActionButton>
			{/if}
		</p>
	{/if}
</div>

<style>
	.feedback {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		/* Room for three lines on a phone, so the panel below does not jump. */
		min-height: 4.75rem;
		padding: var(--space-3) var(--space-4);
		border-left: 3px solid var(--rule-strong);
		border-radius: var(--radius-sm);
		background: var(--surface-sunk);
		font-size: var(--text-sm);
	}

	@media (min-width: 54rem) {
		.feedback {
			min-height: 3.25rem;
		}
	}

	.mark {
		font-weight: 700;
		line-height: var(--leading-body);
		color: var(--ink-faint);
	}

	.ok {
		border-left-color: var(--ok);
		background: var(--ok-soft);
	}

	.ok .mark {
		color: var(--ok);
	}

	.bad {
		border-left-color: var(--bad);
		background: var(--bad-soft);
	}

	.bad .mark {
		color: var(--bad);
	}
</style>
