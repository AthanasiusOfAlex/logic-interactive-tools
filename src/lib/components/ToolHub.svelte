<script lang="ts">
	/**
	 * The page of a tool: its heading and lead, the cards of its modes, and the
	 * progress of those of its modes that are exercises (`exercises`).
	 */
	import { onMount } from 'svelte';
	import type { ModeText } from '#lib/content/types.js';
	import type { ExerciseId } from '#lib/logic/progress.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import ModeCard from './ModeCard.svelte';
	import ProgressSummary from './ProgressSummary.svelte';

	let {
		eyebrow,
		heading,
		intro,
		modesHeading,
		modes,
		exercises
	}: {
		eyebrow: string;
		heading: string;
		intro: string;
		modesHeading: string;
		modes: readonly ModeText<string>[];
		/** The modes that keep stats, in the order of the summary. */
		exercises: readonly { id: ExerciseId; title: string }[];
	} = $props();

	onMount(() => progress.load());
</script>

<section class="intro">
	<p class="eyebrow">{eyebrow}</p>
	<h1>{heading}</h1>
	<p class="lead">{intro}</p>
</section>

<section class="modes">
	<h2>{modesHeading}</h2>
	<div class="list">
		{#each modes as mode (mode.id)}
			<ModeCard {mode} />
		{/each}
	</div>
</section>

<ProgressSummary rows={exercises} />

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
