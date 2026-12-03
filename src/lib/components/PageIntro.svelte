<script lang="ts">
	/**
	 * The heading of a page of the reduction: a link back to the tool as an
	 * eyebrow, the title and the lead, then `children` if given. `back.href`
	 * is a route of the app.
	 */
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import type { RouteId } from '$app/types';

	let {
		back,
		title,
		lead,
		children
	}: {
		back: { href: string; label: string };
		title: string;
		lead: string;
		children?: Snippet;
	} = $props();
</script>

<header class="intro">
	<a class="eyebrow back" href={resolve(back.href as RouteId)}>{back.label}</a>
	<h1>{title}</h1>
	<p class="lead">{lead}</p>
	{@render children?.()}
</header>

<style>
	/* As in ExerciseHeader. */
	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.back {
		text-decoration: none;
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.lead {
			font-size: var(--text-base);
		}
	}
</style>
