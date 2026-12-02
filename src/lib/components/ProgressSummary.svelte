<script lang="ts">
	/**
	 * «Tu progreso»: one line for each exercise given, and the reset. The reset
	 * clears the progress of every tool, as its question says.
	 */
	import { progreso } from '#lib/content/progreso.js';
	import type { ExerciseId } from '#lib/logic/progress.js';
	import { progress } from '#lib/stores/progress.svelte.js';

	let { rows }: { rows: readonly { id: ExerciseId; title: string }[] } = $props();

	let confirming = $state(false);
	let done = $state(false);

	function reset() {
		progress.reset();
		confirming = false;
		done = true;
	}

	function summaryOf(id: ExerciseId) {
		const { attempts, correct } = progress.summary(id);
		return progreso.summary(attempts, correct);
	}
</script>

{#if progress.ready}
	<section class="progress" aria-labelledby="progress-heading">
		<h2 id="progress-heading">{progreso.heading}</h2>
		<dl>
			{#each rows as row (row.id)}
				<div class="row">
					<dt>{row.title}</dt>
					<dd>{summaryOf(row.id)}</dd>
				</div>
			{/each}
		</dl>
		<p class="note">{progreso.deviceNote}</p>

		<div class="control">
			{#if confirming}
				<p class="question" id="progress-confirm">{progreso.confirm}</p>
				<div class="buttons">
					<button type="button" class="danger" onclick={reset}>{progreso.confirmYes}</button>
					<button type="button" onclick={() => (confirming = false)}>{progreso.confirmNo}</button>
				</div>
			{:else}
				<button
					type="button"
					onclick={() => {
						done = false;
						confirming = true;
					}}
				>
					{progreso.reset}
				</button>
			{/if}
		</div>
		<p class="done" aria-live="polite">{done ? progreso.done : ''}</p>
	</section>
{/if}

<style>
	.progress {
		max-width: 44rem;
		margin-top: var(--space-8);
		padding: var(--space-5);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	dl {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin: 0;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-1) var(--space-4);
	}

	dt {
		color: var(--ink);
	}

	dd {
		margin: 0;
		color: var(--ink-soft);
		font-size: var(--text-base);
	}

	.note {
		color: var(--ink-faint);
		font-size: var(--text-sm);
	}

	.control {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.question {
		color: var(--ink);
		font-size: var(--text-base);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	button {
		min-height: var(--tap);
		padding: 0 var(--space-4);
		background: transparent;
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius);
		color: var(--ink);
		font: inherit;
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
		align-self: flex-start;
	}

	button:hover {
		border-color: var(--accent);
	}

	button:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}

	button.danger {
		color: var(--bad);
		border-color: var(--bad);
	}

	.done {
		margin: 0;
		color: var(--ink-soft);
		font-size: var(--text-sm);
		min-height: 0;
	}

	.done:empty {
		display: none;
	}
</style>
