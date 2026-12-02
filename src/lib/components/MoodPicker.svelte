<script lang="ts">
	/**
	 * A list of moods to pick from, grouped by figure (in the order of the
	 * figures, only those the given moods have). The current mood is marked.
	 */
	import { reduccion } from '#lib/content/reduccion.js';
	import { FIGURES, type Mood, type MoodId } from '#lib/logic/syllogism.js';

	let {
		moods,
		current,
		onpick,
		label
	}: {
		moods: readonly Mood[];
		current: MoodId | null;
		onpick: (mood: Mood) => void;
		/** Accessible name of the whole group. */
		label: string;
	} = $props();

	const uid = $props.id();

	const groups = $derived(
		FIGURES.map((figure) => ({
			figure,
			moods: moods.filter((m) => m.figure === figure)
		})).filter((g) => g.moods.length > 0)
	);
</script>

<div class="picker" role="group" aria-label={label}>
	{#each groups as group (group.figure)}
		{@const headingId = `${uid}-figure-${group.figure}`}
		<div class="figure">
			<h2 class="eyebrow" id={headingId}>{reduccion.shared.figure(group.figure)}</h2>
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
