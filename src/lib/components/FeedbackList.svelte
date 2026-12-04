<script lang="ts" module>
	import type { Species } from '#lib/logic/proposition.js';

	export interface FeedbackItem {
		species: Species;
		/** ok and bad mark the student's answer; shown is a solution that was shown. */
		status: 'ok' | 'bad' | 'shown';
		text: string;
		/** A further, quieter paragraph. */
		aside?: string | null;
	}
</script>

<script lang="ts">
	import { useContent } from '#lib/content/context.js';

	const { cuadro } = useContent();

	/**
	 * Feedback after checking, one item per corner. The live region is always in
	 * the page; while there are no items it is empty and out of the flow.
	 */
	let {
		items,
		headingId,
		note = null
	}: {
		items: readonly FeedbackItem[];
		/** Id of the heading, which takes focus after checking (tabindex -1). */
		headingId: string;
		note?: string | null;
	} = $props();
</script>

<div class="feedback" class:idle={items.length === 0} aria-live="polite">
	{#if items.length > 0}
		<h2 class="feedback-heading" id={headingId} tabindex="-1">
			{cuadro.ui.feedbackHeading}
		</h2>
		{#if note}
			<p class="note">{note}</p>
		{/if}
		<ul>
			{#each items as item (item.species)}
				<li class={item.status}>
					<span class="badge" aria-hidden="true">{item.species}</span>
					<span class="mark" aria-hidden="true">{item.status === 'ok' ? '✓' : '✕'}</span>
					<div class="text">
						<p>{item.text}</p>
						{#if item.aside}
							<p class="aside">{item.aside}</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	/* Out of the flow while empty, so it adds no gap, but still a live region. */
	.feedback.idle {
		position: absolute;
	}

	.feedback {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.feedback-heading {
		font-size: var(--text-xl);
	}

	.feedback-heading:focus-visible {
		border-radius: var(--radius-sm);
	}

	.note {
		padding-left: var(--space-3);
		border-left: 2px solid var(--rule-strong);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: auto auto 1fr;
		align-items: start;
		gap: var(--space-2) var(--space-3);
		padding: var(--space-3) var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-left-width: 3px;
		border-radius: var(--radius);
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

	.mark {
		align-self: center;
		font-weight: 700;
		line-height: 1;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		align-self: center;
	}

	.aside {
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	li.ok {
		border-left-color: var(--ok);
	}

	li.ok .badge,
	li.ok .mark {
		border-color: var(--ok);
		color: var(--ok);
	}

	li.bad {
		border-left-color: var(--bad);
	}

	li.bad .badge,
	li.bad .mark {
		border-color: var(--bad);
		color: var(--bad);
	}

	/* The solution was shown, not found: no tick, neutral marks. */
	li.shown {
		grid-template-columns: auto 1fr;
		border-left-color: var(--rule-strong);
	}

	li.shown .mark {
		display: none;
	}

	li.shown .badge {
		border-color: var(--rule-strong);
		color: var(--ink);
	}
</style>
