<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Species } from '#lib/logic/proposition.js';

	/**
	 * The panel under the square where the selected corner is answered. With no
	 * corner selected it shows `prompt`; before the exercise exists it only
	 * keeps its place.
	 */
	let {
		species,
		heading,
		prompt,
		pending = false,
		note = null,
		children
	}: {
		species: Species | null;
		heading: string;
		prompt: string;
		pending?: boolean;
		/** A quiet remark under the choices. */
		note?: string | null;
		children: Snippet;
	} = $props();
</script>

<section class="panel" class:pending data-answer-panel>
	{#if !pending && species}
		<h2 class="panel-heading" aria-live="polite">
			<span class="badge" aria-hidden="true">{species}</span>
			<span>{heading}</span>
		</h2>
		{@render children()}
		{#if note}
			<p class="note">{note}</p>
		{/if}
	{:else if !pending}
		<p class="prompt">{prompt}</p>
	{/if}
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-5);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.panel.pending {
		min-height: 14rem;
	}

	.panel-heading {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-lg);
	}

	.badge {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		background: var(--paper);
		color: var(--accent);
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: 1;
	}

	.note {
		padding-left: var(--space-3);
		border-left: 2px solid var(--rule-strong);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.prompt {
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-4);
		}
	}
</style>
