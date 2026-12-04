<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import type { Species } from '#lib/logic/proposition.js';

	const { cuadro } = useContent();

	/**
	 * Euler diagram of one species, after the course figure 3.3 (extensión
	 * AEIO): S and P in their own colours, and shaded the portion of P that the
	 * enunciation puts in play: part of P in the affirmatives (A, I), the whole of
	 * P in the negatives (E, O). In O the part of S excluded is lightly tinted.
	 */
	let { species }: { species: Species } = $props();

	const uid = $props.id();
	const clipId = `euler-lens-${uid}`;
</script>

<svg class="euler" viewBox="0 0 240 160" role="img" aria-label={cuadro.explore.euler[species]}>
	{#if species === 'A'}
		<!-- S inside P: only the part of P that is S comes into play. -->
		<circle class="p" cx="120" cy="80" r="72" />
		<circle class="s shade" cx="120" cy="101" r="38" />
		<text font-size="22" class="label p-label" x="120" y="36">P</text>
		<text font-size="22" class="label s-label" x="120" y="108">S</text>
	{:else if species === 'E'}
		<!-- Disjoint: S is excluded from the whole of P. -->
		<circle class="p shade" cx="178" cy="80" r="52" />
		<circle class="s" cx="62" cy="80" r="52" />
		<text font-size="22" class="label s-label" x="62" y="87">S</text>
		<text font-size="22" class="label p-label" x="178" y="87">P</text>
	{:else if species === 'I'}
		<!-- Overlapping: only the common part of P comes into play. -->
		<clipPath id={clipId}><circle cx="95" cy="80" r="62" /></clipPath>
		<circle class="shade-only" cx="145" cy="80" r="62" clip-path="url(#{clipId})" />
		<circle class="s" cx="95" cy="80" r="62" />
		<circle class="p" cx="145" cy="80" r="62" />
		<text font-size="22" class="label s-label" x="62" y="87">S</text>
		<text font-size="22" class="label p-label" x="178" y="87">P</text>
	{:else}
		<!-- Overlapping: the part of S outside P is excluded from the whole of P. -->
		<circle class="s tint" cx="95" cy="80" r="62" />
		<circle class="p shade" cx="145" cy="80" r="62" />
		<circle class="s" cx="95" cy="80" r="62" />
		<text font-size="22" class="label s-label" x="62" y="87">S</text>
		<text font-size="22" class="label p-label" x="178" y="87">P</text>
	{/if}
</svg>

<style>
	.euler {
		display: block;
		width: 100%;
		max-width: 14rem;
		height: auto;
		overflow: visible;
	}

	circle {
		fill: none;
		stroke-width: 2.5;
	}

	.s {
		stroke: var(--term-s);
	}

	.p {
		stroke: var(--term-p);
	}

	/* The portion of P in play. */
	.shade,
	.shade-only {
		fill: color-mix(in srgb, var(--term-p) 28%, transparent);
	}

	.shade-only {
		stroke: none;
	}

	.tint {
		fill: color-mix(in srgb, var(--term-s) 14%, transparent);
		stroke: none;
	}

	.label {
		font-family: var(--font-serif);
		font-style: italic;
		font-weight: 600;
		text-anchor: middle;
	}

	.s-label {
		fill: var(--term-s);
	}

	.p-label {
		fill: var(--term-p);
	}
</style>
