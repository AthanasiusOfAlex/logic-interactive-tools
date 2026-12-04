<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import ToolCard from '#lib/components/ToolCard.svelte';
	const { shell } = useContent();
</script>

<svelte:head>
	<title>{shell.app.name}</title>
</svelte:head>

<section class="intro">
	<p class="eyebrow">{shell.home.eyebrow}</p>
	<h1>{shell.home.heading}</h1>
	<p class="lead">{shell.home.intro}</p>
</section>

<section>
	<h2 class="visually-hidden">{shell.home.toolsHeading}</h2>
	<div class="grid">
		{#each shell.tools as tool (tool.id)}
			<ToolCard {tool} />
		{/each}
	</div>
</section>

<style>
	.intro {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		margin-bottom: var(--space-8);
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-5);
	}

	@media (max-width: 46rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
