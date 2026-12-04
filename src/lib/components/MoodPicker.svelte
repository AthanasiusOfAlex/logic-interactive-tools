<script lang="ts">
	/**
	 * A list of moods to pick from, grouped by figure (in the order of the
	 * figures, only those the given moods have). The current mood is marked.
	 * With `heading` (and optionally `note`) each group reads as a section of a
	 * reference index: a serif heading, a line under it, more room between groups.
	 */
	import { useContent } from '#lib/content/context.js';
	import { FIGURES, type Figure, type Mood, type MoodId } from '#lib/logic/syllogism.js';

	let {
		moods,
		current,
		onpick,
		label,
		heading,
		note
	}: {
		moods: readonly Mood[];
		current: MoodId | null;
		onpick: (mood: Mood) => void;
		/** Accessible name of the whole group. */
		label: string;
		/** The heading of a figure, in place of the eyebrow «Primera figura». */
		heading?: (figure: Figure) => string;
		/** A line under the heading of a figure (only with `heading`). */
		note?: (figure: Figure) => string;
	} = $props();

	const { reduccion } = useContent();

	const uid = $props.id();

	const groups = $derived(
		FIGURES.map((figure) => ({
			figure,
			moods: moods.filter((m) => m.figure === figure)
		})).filter((g) => g.moods.length > 0)
	);
</script>

<div class="picker" class:indexed={heading !== undefined} role="group" aria-label={label}>
	{#each groups as group (group.figure)}
		{@const headingId = `${uid}-figure-${group.figure}`}
		<div class="figure">
			{#if heading}
				<h2 class="heading" id={headingId}>{heading(group.figure)}</h2>
				{#if note}<p class="note">{note(group.figure)}</p>{/if}
			{:else}
				<h2 class="eyebrow" id={headingId}>{reduccion.shared.figure(group.figure)}</h2>
			{/if}
			<ul aria-labelledby={headingId}>
				{#each group.moods as mood (mood.id)}
					<li>
						<button
							type="button"
							aria-current={mood.id === current ? 'true' : undefined}
							onclick={() => onpick(mood)}
						>
							{mood.name}
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/each}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.figure {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	/* ----- as a reference index ----- */

	.picker.indexed {
		gap: var(--space-5);
	}

	.heading {
		font-size: var(--text-lg);
	}

	.note {
		max-width: var(--measure);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	button {
		min-height: var(--tap);
		padding: 0 var(--space-4);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-family: var(--font-serif);
		font-size: var(--text-base);
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}

	button:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		button:hover {
			border-color: var(--accent);
		}
	}

	button[aria-current='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-weight: 600;
	}
</style>
