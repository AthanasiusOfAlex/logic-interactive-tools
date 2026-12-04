<script lang="ts">
	import { useContent } from '#lib/content/context.js';

	const { cuadro } = useContent();

	/**
	 * The buttons under an exercise.
	 *  - answering: «Comprobar», enabled when `canCheck`;
	 *  - passed: all correct, or the solution was shown: «Siguiente ejercicio»;
	 *  - failed: «Volver a intentarlo» and «Ver la solución».
	 */
	let {
		step,
		canCheck,
		checkId,
		oncheck,
		onnext,
		onretry,
		onsolution
	}: {
		step: 'answering' | 'passed' | 'failed';
		canCheck: boolean;
		/** Id of «Comprobar», so the page can move focus to it. */
		checkId: string;
		oncheck: () => void;
		onnext: () => void;
		onretry: () => void;
		onsolution: () => void;
	} = $props();
</script>

<div class="actions">
	{#if step === 'answering'}
		<button type="button" class="primary" id={checkId} disabled={!canCheck} onclick={oncheck}>
			{cuadro.actions.check}
		</button>
	{:else if step === 'passed'}
		<button type="button" class="primary" onclick={onnext}>{cuadro.actions.next}</button>
	{:else}
		<button type="button" class="primary" onclick={onretry}>{cuadro.actions.retry}</button>
		<button type="button" class="secondary" onclick={onsolution}>
			{cuadro.actions.solution}
		</button>
	{/if}
</div>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.primary,
	.secondary {
		min-height: var(--tap);
		padding: 0 var(--space-5);
		border-radius: var(--radius-pill);
		font-size: var(--text-base);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.primary {
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--on-accent);
	}

	.secondary {
		border: 1px solid var(--rule-strong);
		background: var(--surface);
		color: var(--ink);
	}

	.primary:focus-visible,
	.secondary:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		.primary:hover:not(:disabled) {
			border-color: var(--accent-strong);
			background: var(--accent-strong);
		}

		.secondary:hover {
			border-color: var(--accent);
		}
	}

	.primary:disabled {
		border-color: var(--rule-strong);
		background: var(--surface-sunk);
		color: var(--ink-faint);
		cursor: not-allowed;
	}

	@media (max-width: 30rem) {
		.actions > button {
			flex: 1 1 auto;
		}
	}
</style>
