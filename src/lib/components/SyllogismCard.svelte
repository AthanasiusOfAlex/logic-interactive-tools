<script lang="ts">
	/**
	 * The chrome around a syllogism: an eyebrow and a title line over its rows.
	 *  - `printed`: the original, printed on the page, with a rule at the left;
	 *  - `card`: the working copy, a card (green when `done`).
	 * The title line shows `name` and `figure`, or the `title` snippet when given.
	 * Extra attributes go to the section.
	 */
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		variant,
		eyebrow,
		name,
		figure,
		done = false,
		title,
		headId,
		children,
		...rest
	}: {
		variant: 'printed' | 'card';
		eyebrow: string;
		name?: string;
		figure?: string;
		done?: boolean;
		title?: Snippet;
		/** Id of the header, for an `aria-labelledby` on the section. */
		headId?: string;
		children: Snippet;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children' | 'title'> = $props();
</script>

<section class={variant} class:done {...rest}>
	<header class="head" id={headId}>
		<p class="eyebrow">{eyebrow}</p>
		<p class="title">
			{#if title}
				{@render title()}
			{:else}
				{#if name}<span class="name">{name}</span>{/if}
				{#if figure}<span class="figure">{figure}</span>{/if}
				{#if done}<span class="mark" aria-hidden="true">✓</span>{/if}
			{/if}
		</p>
	</header>
	{@render children()}
</section>

<style>
	.head {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin-bottom: var(--space-3);
	}

	.title {
		display: flex;
		align-items: baseline;
		gap: var(--space-3);
		/* Fits the sketch of the goal, so the rows do not move when it gives way to a name. */
		min-height: calc(2rem + 2px);
	}

	.name {
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: var(--leading-tight);
	}

	.figure {
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	/* The original: printed on the page. */
	.printed {
		padding: var(--space-3) var(--space-4) var(--space-4);
		border-left: 2px solid var(--rule-strong);
	}

	/* The working copy: a card whose propositions can be picked up. */
	.card {
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
	}

	.card.done {
		border-color: var(--ok);
	}

	.mark {
		color: var(--ok);
		font-weight: 700;
	}

	@media (max-width: 30rem) {
		.printed {
			padding-inline: var(--space-3);
		}

		.card {
			padding: var(--space-3);
		}
	}
</style>
