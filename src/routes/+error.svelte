<script lang="ts">
	import { page } from '$app/state';
	import { link } from '#lib/i18n/links.js';
	import { useContent } from '#lib/content/context.js';

	const { shell } = useContent();

	const notFound = $derived(page.status === 404);
	const title = $derived(notFound ? shell.error.notFoundTitle : shell.error.otherTitle);
</script>

<svelte:head>
	<title>{title} · {shell.app.name}</title>
</svelte:head>

<section>
	<p class="eyebrow">{page.status}</p>
	<h1>{title}</h1>
	<p class="body">{notFound ? shell.error.notFoundBody : shell.error.otherBody}</p>
	<a class="back" href={link('')}><span aria-hidden="true">←</span> {shell.error.back}</a>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
		max-width: var(--measure);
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
		font-weight: 600;
		color: var(--accent);
	}
</style>
