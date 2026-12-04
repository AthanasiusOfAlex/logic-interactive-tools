<script lang="ts">
	/** «Las letras del nombre»: the name of a mood spelled, and what its letters say. */
	import { useContent } from '#lib/content/context.js';
	import { decodeName } from '#lib/logic/reduction.js';
	import type { Mood } from '#lib/logic/syllogism.js';

	let { mood }: { mood: Mood } = $props();

	const { reduccion } = useContent();
	const { letters: text } = reduccion.directa;

	const letters = $derived(
		decodeName(mood).map(({ letter, meaning }) => ({
			letter,
			text: meaning === null ? null : reduccion.letterText(meaning, mood),
			strong: meaning !== null && meaning.type !== 'species'
		}))
	);
</script>

<details class="letters">
	<summary>{text.heading}</summary>
	<p class="optional">{text.optional}</p>
	<p class="visually-hidden">{text.spelled(mood.id)}</p>
	<p class="spelled" aria-hidden="true">
		{#each letters as l, i (i)}<span class:strong={l.strong} class:mute={l.text === null}>
				{l.letter}
			</span>{/each}
	</p>
	<ul>
		{#each letters as l, i (i)}
			{#if l.text}
				<li><span class="letter" class:strong={l.strong}>{l.letter}</span> {l.text}</li>
			{/if}
		{/each}
	</ul>
</details>

<style>
	.letters {
		margin-top: var(--space-2);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	summary {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--accent);
		font-weight: 600;
		cursor: pointer;
	}

	.optional {
		margin-bottom: var(--space-2);
	}

	.spelled {
		font-family: var(--font-serif);
		font-size: var(--text-xl);
		letter-spacing: 0.12em;
	}

	.spelled .mute {
		color: var(--ink-faint);
	}

	.strong {
		color: var(--accent);
		font-weight: 700;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin: var(--space-2) 0 0;
		padding: 0;
		list-style: none;
	}

	.letter {
		display: inline-block;
		width: 1.25em;
		font-family: var(--font-serif);
		font-size: var(--text-lg);
	}
</style>
