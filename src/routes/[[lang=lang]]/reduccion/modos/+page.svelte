<script lang="ts">
	/*
	 * «Los modos»: the nineteen legitimate moods, by figure; the mood chosen is
	 * shown with its traditional reduction. A page to consult: nothing is
	 * recorded and nothing is drawn at random.
	 */
	import { tick } from 'svelte';
	import { useContent } from '#lib/content/context.js';
	import { absurdumOf, type Absurdum } from '#lib/logic/absurdum.js';
	import {
		operationsOf,
		traditionalReduction,
		type Premise,
		type Target
	} from '#lib/logic/reduction.js';
	import {
		MOODS,
		moodById,
		syllogismOf,
		type Figure,
		type Mood,
		type MoodId
	} from '#lib/logic/syllogism.js';
	import Contradiction from '#lib/components/Contradiction.svelte';
	import MoodLetters from '#lib/components/MoodLetters.svelte';
	import MoodPicker from '#lib/components/MoodPicker.svelte';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import { stepsOf } from '#lib/components/reduction-steps.js';
	import StepList from '#lib/components/StepList.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import TermProse from '#lib/components/TermProse.svelte';
	import WorkingSyllogism from '#lib/components/WorkingSyllogism.svelte';

	const { shell, reduccion } = useContent();
	const { shared, absurdum, modos } = reduccion;
	const { tags } = absurdum;
	const tool = shell.tools.find((t) => t.id === 'reduccion')!;

	const ROLES: readonly Target[] = ['major', 'minor', 'conclusion'];
	const PREMISES: readonly Premise[] = ['major', 'minor'];

	const detailId = 'modos-detail';
	const headId = 'modos-mood-head';
	const reducesToId = 'modos-reduces-to';

	let current = $state<MoodId>(MOODS[0].id);
	/** What the live region says; empty until the first pick. */
	let announcement = $state('');

	const mood = $derived(moodById(current));
	const syllogism = $derived(syllogismOf(mood));
	const traditional = $derived(traditionalReduction(mood));

	/** The direct reduction, replayed: its steps and the board it ends on. */
	const direct = $derived.by(() => {
		if (traditional.kind !== 'direct') return null;
		const { boards, steps } = stepsOf(
			mood,
			operationsOf(traditional.reduction),
			reduccion.stepLabel
		);
		return {
			perfect: traditional.reduction.perfect,
			steps,
			board: boards[boards.length - 1]
		};
	});

	/** The proof ad absurdum of Baroco and Bocardo. */
	const proof = $derived(traditional.kind === 'absurdum' ? absurdumOf(syllogism) : null);

	/** The line under the heading of a figure. */
	function schemeOf(figure: Figure): string {
		return modos.schemes[figure];
	}

	/** The tag of a premise of the new syllogism, by where it comes from. */
	function newTag(a: Absurdum, premise: Premise): string {
		return a.suppositionAs === premise ? tags.supposition : tags.grantedPremise;
	}

	function pick(picked: Mood) {
		current = picked.id;
		announcement = modos.announce(picked, traditionalReduction(picked));
		// Focus stays on the pill; the detail is brought into view if it is out of sight.
		void tick().then(() => {
			const detail = document.getElementById(detailId);
			if (!detail) return;
			const { top } = detail.getBoundingClientRect();
			if (top < 0 || top > window.innerHeight * 0.6) detail.scrollIntoView({ block: 'start' });
		});
	}
</script>

<svelte:head>
	<title>{modos.title} · {shell.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ route: 'reduccion', label: tool.short }}
		title={modos.title}
		lead={modos.intro}
	/>

	<div class="layout">
		<!-- The index of the moods. -->
		<div class="index" data-part="index">
			<MoodPicker
				moods={MOODS}
				{current}
				onpick={pick}
				label={modos.listLabel}
				heading={modos.figureHeading}
				note={schemeOf}
			/>

			<details class="consonants" data-part="consonants">
				<summary>{modos.consonants.heading}</summary>
				<p>{modos.consonants.optional}</p>
				<ul>
					<li>{modos.consonants.initial}</li>
					<li>{modos.consonants.s}</li>
					<li>{modos.consonants.p}</li>
					<li>{modos.consonants.m}</li>
					<li>{modos.consonants.c}</li>
				</ul>
			</details>
		</div>

		<!-- The mood chosen. -->
		<section class="detail" id={detailId} aria-labelledby={headId} data-part="detail">
			{#key mood.id}
				<SyllogismCard
					variant="printed"
					eyebrow={shared.figureNames[mood.figure]}
					name={mood.name}
					figure={modos.vowels(mood)}
					{headId}
					data-part="mood"
				>
					<Syllogism>
						{#each ROLES as role (role)}
							<SyllogismRow
								label={shared.roles[role]}
								proposition={syllogism[role]}
								ruled={role === 'conclusion'}
								data-row={role}
							/>
						{/each}
					</Syllogism>
					<TermLegend />
					<MoodLetters {mood} />
				</SyllogismCard>
			{/key}

			{#if traditional.kind === 'perfect'}
				<div class="block" data-part="perfect">
					<h2>{modos.perfect}</h2>
					<p class="text">{modos.perfectNote}</p>
				</div>
			{:else if direct}
				<div class="block" data-part="reduction">
					<h2>{modos.reductionHeading}</h2>
					<p class="text" id={reducesToId}>{modos.reducesTo(mood.id, direct.perfect)}</p>
					<StepList steps={direct.steps} heading={null} aria-labelledby={reducesToId} />
				</div>

				<SyllogismCard
					variant="card"
					eyebrow={modos.reduced}
					name={moodById(direct.perfect).name}
					figure={shared.figure(1)}
					data-part="reduced"
				>
					<WorkingSyllogism board={direct.board} />
				</SyllogismCard>
			{:else if proof}
				{@const a = proof}
				<div class="block" data-part="absurdum">
					<h2>{modos.absurdumOnly}</h2>
					<p class="text"><TermProse text={absurdum.noDirect(mood, a)} /></p>
					<p class="text"><TermProse text={modos.absurdumSummary(a)} /></p>
				</div>

				<SyllogismCard
					variant="card"
					eyebrow={absurdum.newSyllogism}
					name={a.mood.name}
					figure={shared.figure(1)}
					data-part="new"
				>
					<Syllogism size="board" tagged>
						{#each PREMISES as premise (premise)}
							<SyllogismRow
								label={shared.roles[premise]}
								proposition={a.syllogism[premise]}
								tag={newTag(a, premise)}
								data-row={premise}
							/>
						{/each}
						<SyllogismRow
							label={shared.roles.conclusion}
							proposition={a.syllogism.conclusion}
							ruled
							data-row="conclusion"
						/>
					</Syllogism>
				</SyllogismCard>

				<Contradiction
					first={a.syllogism.conclusion}
					second={a.original[a.refuted]}
					closing={absurdum.closing(a)}
					data-part="clash"
				/>
			{/if}
		</section>
	</div>

	<p class="visually-hidden" aria-live="polite">{announcement}</p>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		max-width: 58rem;
		margin-inline: auto;
	}

	/* The index, then the mood chosen; side by side from 54rem. */
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
	}

	@media (min-width: 54rem) {
		.layout {
			grid-template-columns: minmax(19rem, 5fr) minmax(0, 7fr);
			column-gap: var(--space-6);
			align-items: start;
		}
	}

	.index {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		min-width: 0;
	}

	/* ----- the consonants: a quiet link, as «Las letras del nombre» ----- */

	.consonants {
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

	.consonants p,
	.consonants ul {
		max-width: var(--measure);
	}

	.consonants p {
		margin-bottom: var(--space-2);
	}

	.consonants ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* ----- the mood chosen ----- */

	.detail {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
		scroll-margin-top: var(--space-4);
	}

	.block {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	/* Headings and paragraphs line up with the text of «Pasos». */
	.block h2,
	.text {
		padding-inline: var(--space-4);
	}

	.block h2 {
		font-size: var(--text-lg);
	}

	.text {
		max-width: var(--measure);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.block h2,
		.text {
			padding-inline: var(--space-1);
		}
	}
</style>
