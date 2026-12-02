<script lang="ts">
	/**
	 * The buttons of the reduction board: `primary` and `secondary` pills, the
	 * `small` pill of the steps, and the quiet `link`. `inline` sets a link inside
	 * a line of text (the «Deshacer» of the feedback line).
	 */
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let {
		variant,
		inline = false,
		children,
		...rest
	}: {
		variant: 'primary' | 'secondary' | 'small' | 'link';
		inline?: boolean;
		children: Snippet;
	} & Omit<HTMLButtonAttributes, 'type' | 'class' | 'children'> = $props();
</script>

<button type="button" class={variant} class:inline {...rest}>{@render children()}</button>

<style>
	.primary,
	.secondary {
		flex: 1 1 auto;
		min-height: var(--tap);
		padding: 0 var(--space-4);
		border-radius: var(--radius-pill);
		font-size: var(--text-base);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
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

	.secondary[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.small {
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-3);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
	}

	.primary:focus-visible,
	.secondary:focus-visible,
	.small:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		.primary:hover {
			border-color: var(--accent-strong);
			background: var(--accent-strong);
		}

		.secondary:hover,
		.small:hover:not(:disabled) {
			border-color: var(--accent);
		}
	}

	.link {
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font-size: var(--text-sm);
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--rule-strong);
		text-underline-offset: 0.2em;
		cursor: pointer;
	}

	.link.inline {
		min-height: 0;
		margin-left: var(--space-1);
		color: inherit;
		text-decoration-color: currentColor;
	}

	.link:disabled,
	.small:disabled {
		color: var(--ink-faint);
		cursor: default;
		text-decoration: none;
	}
</style>
