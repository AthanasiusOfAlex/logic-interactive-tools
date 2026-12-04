<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import { link } from '#lib/i18n/links.js';

	const { shell, cuadro } = useContent();

	/**
	 * Heading of a screen of the square. With `termsMode` and `onterms` it also
	 * shows the concrete / abstract switch.
	 */
	let {
		title,
		instructions,
		termsMode,
		onterms
	}: {
		title: string;
		instructions: string;
		termsMode?: 'concrete' | 'abstract';
		onterms?: (mode: 'concrete' | 'abstract') => void;
	} = $props();
</script>

<header class="intro">
	<a class="eyebrow back" href={link('cuadro')}>{shell.cuadro.heading}</a>
	<h1>{title}</h1>
	<p class="lead">{instructions}</p>
	{#if termsMode && onterms}
		<div class="segmented" role="group" aria-label={cuadro.ui.termsLabel}>
			<button
				type="button"
				aria-pressed={termsMode === 'concrete'}
				onclick={() => onterms?.('concrete')}
			>
				{cuadro.actions.concreteTerms}
			</button>
			<button
				type="button"
				aria-pressed={termsMode === 'abstract'}
				onclick={() => onterms?.('abstract')}
			>
				{cuadro.actions.abstractTerms}
			</button>
		</div>
	{/if}
</header>

<style>
	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.back {
		text-decoration: none;
	}

	.back:hover {
		color: var(--accent);
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	/* On a phone the instructions give way so the square sits higher on the screen. */
	@media (max-width: 40rem) {
		.lead {
			font-size: var(--text-base);
		}
	}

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
