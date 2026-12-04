<script lang="ts">
	/**
	 * The card of the resolution of syllogisms: the two premises and the row of
	 * the conclusion, under a one-line header («Premisas»; at the end, for
	 * premises that conclude, «Silogismo» with the mood and the figure). Under
	 * the rows, the legend of the terms and, while marks are shown with nouns,
	 * the key of the marks (with S, M and P the rows draw no marks).
	 * It holds no state of the exercise. Extra attributes go to the section.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import type { Resolution } from '#lib/logic/resolution.js';
	import type { Categorical, TermId } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';
	import { marksOf } from './resolution-view.js';
	import Syllogism from './Syllogism.svelte';
	import SyllogismCard from './SyllogismCard.svelte';
	import SyllogismRow from './SyllogismRow.svelte';
	import TermLegend from './TermLegend.svelte';

	const { reduccion, resolucion } = useContent();
	const { shared } = reduccion;
	const { card } = resolucion.shared;

	let {
		resolution,
		conclusion,
		none = false,
		marked = null,
		named = false,
		done = false,
		headId,
		...rest
	}: {
		resolution: Resolution;
		/** What the conclusion row shows; null for the placeholder. */
		conclusion: Categorical | null;
		/** With no `conclusion`: the row says «No hay conclusión» instead of the pending placeholder. */
		none?: boolean;
		/** The terms whose marks are shown; null when the rows keep no line for the marks. */
		marked?: readonly TermId[] | null;
		/** The exercise is over: the title line names the mood and the figure (only for premises that conclude). */
		named?: boolean;
		/** Answered right: the card turns green (only for premises that conclude). */
		done?: boolean;
		/** Id of the header, for an `aria-labelledby` on the section. */
		headId?: string;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children' | 'title'> = $props();

	const lex = lexicon();

	const concluded = $derived(named && resolution.conclusion !== null);
	const showsKey = $derived(marked !== null && marked.length > 0 && lex.current !== null);
</script>

<SyllogismCard
	variant="card"
	inline
	eyebrow={concluded ? card.syllogism : card.premises}
	name={concluded ? resolution.mood?.name : undefined}
	figure={concluded ? shared.figure(resolution.figure) : undefined}
	done={concluded && done}
	{headId}
	{...rest}
>
	<Syllogism size="board" tagged>
		<SyllogismRow
			label={shared.roles.major}
			proposition={resolution.major}
			marks={marksOf(resolution.major, marked, resolucion.marks)}
			data-row="major"
		/>
		<SyllogismRow
			label={shared.roles.minor}
			proposition={resolution.minor}
			marks={marksOf(resolution.minor, marked, resolucion.marks)}
			data-row="minor"
		/>
		<SyllogismRow
			label={shared.roles.conclusion}
			proposition={conclusion}
			placeholder={none ? card.none : card.pending}
			ruled
			data-row="conclusion"
		/>
	</Syllogism>
	<TermLegend />
	{#if showsKey}
		<p class="key">{card.marksKey}</p>
	{/if}
</SyllogismCard>

<style>
	/* What the small marks under the terms stand for. */
	.key {
		margin-top: var(--space-2);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}
</style>
