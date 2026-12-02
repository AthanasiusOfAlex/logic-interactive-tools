<script lang="ts">
	import { es, cuadroModes } from '#lib/content/es.js';
	import { onMount } from 'svelte';
	import { progress } from '#lib/stores/progress.svelte.js';
	import ProgressSummary from '#lib/components/ProgressSummary.svelte';
	import ModeCard from '#lib/components/ModeCard.svelte';

	onMount(() => progress.load());
</script>

<svelte:head>
	<title>{es.cuadro.heading} · {es.app.name}</title>
</svelte:head>

<section class="intro">
	<p class="eyebrow">{es.cuadro.eyebrow}</p>
	<h1>{es.cuadro.heading}</h1>
	<p class="lead">{es.cuadro.intro}</p>
</section>

<section class="modes">
	<h2>{es.cuadro.modesHeading}</h2>
	<div class="list">
		{#each cuadroModes as mode (mode.id)}
			<ModeCard {mode} />
		{/each}
	</div>
</section>

<ProgressSummary />

<style>
	.intro {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		margin-bottom: var(--space-7);
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	.modes {
		max-width: 44rem;
	}

	h2 {
		margin-bottom: var(--space-5);
	}

	.list {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}
</style>
