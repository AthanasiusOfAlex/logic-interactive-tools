<script lang="ts">
	import { link } from '#lib/i18n/links.js';
	import { useContent } from '#lib/content/context.js';

	let { eyebrow, title }: { eyebrow: string; title: string } = $props();

	const { shell } = useContent();
</script>

<section>
	<p class="eyebrow">{eyebrow}</p>
	<h1>{title}</h1>
	<p class="pill">{shell.placeholder.heading}</p>
	<p class="body">{shell.placeholder.body}</p>
	<a class="back" href={link('')}><span aria-hidden="true">←</span> {shell.placeholder.back}</a>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
		max-width: var(--measure);
	}

	h1 {
		margin-bottom: var(--space-2);
	}

	.pill {
		padding: 0.125rem var(--space-3);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	.body {
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	.back {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap);
		color: var(--accent);
		font-weight: 600;
		font-size: var(--text-sm);
	}
</style>
