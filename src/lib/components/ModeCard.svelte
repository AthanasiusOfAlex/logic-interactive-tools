<script lang="ts">
	import { link } from '#lib/i18n/links.js';
	import { useContent } from '#lib/content/context.js';
	import type { ModeText } from '#lib/content/types.js';

	let { mode }: { mode: ModeText<string> } = $props();

	const { shell } = useContent();
</script>

<a class="card" class:quiet={!mode.available} href={link(mode.route)}>
	<span class="text">
		<h3>{mode.title}</h3>
		<p>{mode.description}</p>
	</span>
	{#if mode.available}
		<span class="open">{shell.status.open} <span aria-hidden="true">→</span></span>
	{:else}
		<span class="pill">{shell.status.comingSoon}</span>
	{/if}
</a>

<style>
	.card {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		padding: var(--space-5);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
		color: var(--ink);
		text-decoration: none;
		transition:
			border-color var(--fast) var(--ease),
			transform var(--fast) var(--ease),
			box-shadow var(--fast) var(--ease);
	}

	.card:hover,
	.card:focus-visible {
		border-color: var(--accent);
		transform: translateY(-2px);
		box-shadow: var(--shadow);
	}

	.card:focus-visible {
		box-shadow: var(--shadow), var(--focus-ring);
		border-radius: var(--radius-lg);
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
	}

	.quiet h3 {
		color: var(--ink-soft);
	}

	p {
		color: var(--ink-soft);
		font-size: var(--text-base);
	}

	.open {
		font-size: var(--text-sm);
		font-weight: 600;
		color: var(--accent);
		white-space: nowrap;
	}

	.pill {
		padding: 0.125rem var(--space-3);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		font-size: var(--text-xs);
		color: var(--ink-faint);
		white-space: nowrap;
	}

	@media (max-width: 30rem) {
		.card {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
