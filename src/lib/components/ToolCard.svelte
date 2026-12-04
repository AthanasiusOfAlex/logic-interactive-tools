<script lang="ts">
	import { link } from '#lib/i18n/links.js';
	import { useContent } from '#lib/content/context.js';
	import type { ToolText } from '#lib/content/types.js';
	import ToolGlyph from './ToolGlyph.svelte';

	let { tool }: { tool: ToolText } = $props();

	const { shell } = useContent();
</script>

<a class="card" class:quiet={!tool.available} href={link(tool.route)}>
	<span class="top">
		<span class="numeral">{tool.numeral}</span>
		<span class="glyph"><ToolGlyph tool={tool.id} /></span>
	</span>
	<h3>{tool.title}</h3>
	<p>{tool.description}</p>
	<span class="bottom">
		<span class="eyebrow">{tool.unit}</span>
		{#if tool.available}
			<span class="open">{shell.status.open} <span aria-hidden="true">→</span></span>
		{:else}
			<span class="pill">{shell.status.comingSoon}</span>
		{/if}
	</span>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		height: 100%;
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

	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		margin-bottom: var(--space-2);
	}

	.numeral {
		font-family: var(--font-serif);
		font-size: var(--text-xl);
		line-height: 1;
		color: var(--ink-faint);
	}

	.glyph {
		color: var(--accent);
	}

	.quiet .glyph {
		color: var(--ink-faint);
	}

	.quiet h3 {
		color: var(--ink-soft);
	}

	h3 {
		font-size: var(--text-xl);
	}

	p {
		color: var(--ink-soft);
		font-size: var(--text-base);
	}

	.bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		margin-top: auto;
		padding-top: var(--space-4);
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
</style>
