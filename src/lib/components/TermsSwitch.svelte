<script lang="ts">
	/**
	 * The switch between abstract terms (S, M, P) and concrete ones, with an
	 * optional note under it. The look is that of the switch of the square
	 * (ExerciseHeader).
	 */
	import { useContent } from '#lib/content/context.js';
	import type { TermsMode } from '#lib/logic/exercises/reduccion.js';

	let {
		mode,
		onchange,
		note
	}: {
		mode: TermsMode;
		onchange: (mode: TermsMode) => void;
		note?: string;
	} = $props();

	const { reduccion } = useContent();

	const text = reduccion.shared.termsSwitch;
	const OPTIONS: readonly TermsMode[] = ['abstract', 'concrete'];
</script>

<div class="terms">
	<div class="segmented" role="group" aria-label={text.label}>
		{#each OPTIONS as option (option)}
			<button type="button" aria-pressed={mode === option} onclick={() => onchange(option)}>
				{text[option]}
			</button>
		{/each}
	</div>
	<p class="note" aria-live="polite">{note ?? ''}</p>
</div>

<style>
	.terms {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
	}

	.note {
		max-width: var(--measure);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.note:empty {
		display: none;
	}

	/* As the switch of the square (ExerciseHeader). */
	.segmented {
		display: inline-flex;
		margin-top: var(--space-2);
		padding: 3px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.segmented button {
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-4);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--ink-soft);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.segmented button[aria-pressed='true'] {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.segmented button:focus-visible {
		border-radius: var(--radius-pill);
	}
</style>
