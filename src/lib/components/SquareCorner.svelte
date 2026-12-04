<script lang="ts" module>
	export type CornerTone = 'plain' | 'given' | 'empty' | 'selected' | 'correct' | 'wrong';
</script>

<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import type { Snippet } from 'svelte';
	import type { Species } from '#lib/logic/proposition.js';

	const { cuadro } = useContent();

	let {
		species,
		tone,
		onclick,
		label,
		id,
		children,
		footer
	}: {
		species: Species;
		tone: CornerTone;
		/** When provided the card is a button, pressed while `tone` is `selected`. */
		onclick?: () => void;
		/** Read before the content, in place of the visible letter and marks. */
		label?: string;
		id?: string;
		children?: Snippet;
		footer?: Snippet;
	} = $props();
</script>

{#snippet body()}
	{#if label}<span class="visually-hidden">{label}</span>{/if}
	<span class="head" aria-hidden={label ? 'true' : undefined}>
		<span class="letter">{species}</span>
		{#if tone === 'correct'}
			<span class="mark" aria-hidden="true">✓</span>
		{:else if tone === 'wrong'}
			<span class="mark" aria-hidden="true">✕</span>
		{/if}
		{#if tone === 'given'}
			<span class="tag">{cuadro.ui.given}</span>
		{/if}
	</span>
	<span class="content">{@render children?.()}</span>
	{#if footer}
		<span class="footer">{@render footer()}</span>
	{/if}
{/snippet}

{#if onclick}
	<button type="button" {id} class="card {tone}" aria-pressed={tone === 'selected'} {onclick}>
		{@render body()}
	</button>
{:else}
	<div {id} class="card {tone}">
		{@render body()}
	</div>
{/if}

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		width: 100%;
		height: 100%;
		min-height: 6.5rem;
		padding: var(--space-3);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius);
		color: var(--ink);
		text-align: left;
		transition:
			border-color var(--fast) var(--ease),
			background-color var(--fast) var(--ease);
	}

	button.card {
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	button.card:focus-visible {
		border-radius: var(--radius);
		box-shadow: var(--focus-ring);
	}

	@media (hover: hover) {
		button.card:hover {
			border-color: var(--accent);
		}
	}

	.head {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 1.75rem;
	}

	.letter {
		display: grid;
		place-items: center;
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-sm);
		background: var(--paper);
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: 1;
		color: var(--ink);
	}

	.mark {
		font-size: var(--text-base);
		font-weight: 700;
		line-height: 1;
	}

	.tag {
		margin-left: auto;
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.content {
		display: block;
		flex: 1;
		min-width: 0;
	}

	.footer {
		display: block;
		font-size: var(--text-xs);
		color: var(--ink-soft);
	}

	/* Tones */

	.given {
		border-color: var(--rule-strong);
	}

	.empty {
		border-style: dashed;
		border-color: var(--rule-strong);
		background: var(--surface-sunk);
	}

	.selected,
	button.selected:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.selected .letter {
		border-color: var(--accent);
		color: var(--accent);
	}

	.correct,
	button.correct:hover {
		border-color: var(--ok);
		background: var(--ok-soft);
	}

	.correct .letter,
	.correct .mark {
		border-color: var(--ok);
		color: var(--ok);
	}

	.wrong,
	button.wrong:hover {
		border-color: var(--bad);
		background: var(--bad-soft);
	}

	.wrong .letter,
	.wrong .mark {
		border-color: var(--bad);
		color: var(--bad);
	}
</style>
