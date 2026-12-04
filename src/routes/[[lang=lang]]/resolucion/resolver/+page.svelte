<script lang="ts">
	/*
	 * «Resolver»: the student is given two premises with concrete nouns and
	 * either builds the conclusion that follows from them or says there is none
	 * and names the condition that fails; the feedback points to the step that
	 * went wrong.
	 */
	import { onMount, tick } from 'svelte';
	import { es, tools } from '#lib/content/es.js';
	import { hintTexts, resolucion, solutionSteps, verdictText } from '#lib/content/resolucion.js';
	import { ternas } from '#lib/content/ternas.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		CASE_KEYS,
		caseKeyOf,
		generateResolution,
		type ResolutionExercise
	} from '#lib/logic/exercises/resolucion.js';
	import { diagnose, type Verdict } from '#lib/logic/resolution.js';
	import type { Categorical } from '#lib/logic/syllogism.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import ConclusionBuilder from '#lib/components/ConclusionBuilder.svelte';
	import ConditionList from '#lib/components/ConditionList.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import PremisesCard from '#lib/components/PremisesCard.svelte';
	import {
		BLANK_VIEW,
		EMPTY_DRAFT,
		answerOf,
		builtOf,
		settledView,
		verdictTone,
		type Draft,
		type ResolutionView
	} from '#lib/components/resolution-view.js';
	import ResolutionSteps from '#lib/components/ResolutionSteps.svelte';
	import ResultPanel from '#lib/components/ResultPanel.svelte';

	const { resolver } = resolucion;
	const { builder } = resolver;
	const tool = tools.find((t) => t.id === 'resolucion')!;

	const cardId = 'resolver-card';
	const cardHeadId = 'resolver-card-head';
	const nextId = 'resolver-next';

	interface Note {
		tone: 'info' | 'ok' | 'bad';
		text: string;
	}

	let rng: Rng | null = null;

	let exercise = $state.raw<ResolutionExercise | null>(null);
	let note = $state.raw<Note | null>(null);
	/** The conclusion being built, or «none» with its reason. */
	let draft = $state.raw<Draft>(EMPTY_DRAFT);
	/** The verdict on the last answer checked. */
	let verdict = $state.raw<Verdict | null>(null);
	let solutionShown = $state(false);
	/** How many times «Pista» has been pressed. */
	let hints = $state(0);

	/** No wrong check, no hint and no solution in this exercise so far. */
	let clean = true;
	/** The exercise has been recorded in the progress. */
	let recorded = false;

	const r = $derived(exercise?.resolution ?? null);
	const lex = $derived(exercise?.triple ?? null);

	/** The exercise is over: answered right, or the solution shown. */
	const finished = $derived(verdict?.kind === 'correct' || solutionShown);

	/** What the card and the list show: nothing identified while the student answers. */
	const shown = $derived<ResolutionView>(r && finished ? settledView(r) : BLANK_VIEW);

	setLexicon(
		() => lex,
		() => shown.known
	);

	/** What the conclusion row of the card shows. */
	const shownConclusion = $derived.by<Categorical | null>(() => {
		if (!r) return null;
		if (finished) return r.conclusion;
		return builtOf(draft);
	});

	const noConclusionShown = $derived(r !== null && (finished ? r.conclusion === null : draft.none));

	const concluded = $derived(finished && r !== null && r.conclusion !== null);
	const success = $derived(verdict?.kind === 'correct');

	/** Moves focus once the page has been updated. */
	function focusById(id: string) {
		void tick().then(() => document.getElementById(id)?.focus());
	}

	/** Records the exercise once, with whether it was right at the first attempt. */
	function recordOnce(firstAttemptCorrect: boolean) {
		if (recorded || !exercise) return;
		recorded = true;
		progress.record('resolver', caseKeyOf(exercise.pair), firstAttemptCorrect);
	}

	function generate() {
		if (!rng) return;
		exercise = generateResolution({
			rng,
			bank: ternas,
			weights: progress.weightsFor('resolver', CASE_KEYS),
			previous: exercise ? { pair: exercise.pair.id, source: exercise.source } : undefined
		});
		note = null;
		draft = EMPTY_DRAFT;
		verdict = null;
		solutionShown = false;
		hints = 0;
		clean = true;
		recorded = false;
	}

	onMount(() => {
		progress.load();
		const seed =
			typeof crypto !== 'undefined' && 'getRandomValues' in crypto
				? crypto.getRandomValues(new Uint32Array(1))[0]
				: Date.now();
		rng = mulberry32(seed);
		generate();
	});

	function change(next: Draft) {
		// Going to «No hay conclusión» and back clears the comment on the last answer.
		if (next.none !== draft.none) note = null;
		draft = next;
	}

	function check() {
		if (!r || !lex || finished) return;
		const answer = answerOf(draft);
		if (answer === 'incomplete') return;
		if (answer === 'non-canonical') {
			clean = false;
			note = { tone: 'bad', text: builder.nonCanonical };
			return;
		}
		const result = diagnose(answer, r);
		verdict = result;
		note = { tone: verdictTone(result), text: verdictText(result, answer, r, lex) };
		if (result.kind !== 'correct') {
			// The builder stays as it is, and so does the focus.
			clean = false;
			return;
		}
		recordOnce(clean);
		focusById(nextId);
	}

	function hint() {
		if (!r || !lex || finished) return;
		// The first press gives the light hint; the next ones, the pointed one.
		clean = false;
		note = { tone: 'info', text: hintTexts(r, lex)[Math.min(hints, 1)] };
		hints += 1;
	}

	function showSolution() {
		if (!r || finished) return;
		clean = false;
		solutionShown = true;
		note = { tone: 'info', text: builder.solutionShown };
		recordOnce(false);
		focusById(nextId);
	}

	function next() {
		generate();
		focusById(cardId);
	}
</script>

<svelte:head>
	<title>{resolver.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ href: '/resolucion', label: tool.short }}
		title={resolver.title}
		lead={resolver.lead}
	/>

	{#if exercise && r && lex}
		<div class="board">
			<PremisesCard
				resolution={r}
				conclusion={shownConclusion}
				none={noConclusionShown}
				marked={shown.marked}
				named={concluded}
				done={success}
				headId={cardHeadId}
				id={cardId}
				tabindex={-1}
				aria-labelledby={cardHeadId}
				data-part="card"
			/>

			<div class="side">
				<!-- The comment on the last answer. -->
				<FeedbackLine
					tone={note?.tone ?? 'idle'}
					text={note?.text ?? builder.idle}
					data-part="feedback"
				/>

				{#if finished}
					<ResultPanel {nextId} onnext={next} data-part="panel">
						{#if solutionShown}
							<ResolutionSteps steps={solutionSteps(r, lex)} />
						{/if}
					</ResultPanel>
				{:else}
					<ConclusionBuilder {draft} onchange={change} oncheck={check} data-part="panel" />
					<BoardHelp onhint={hint} onsolution={showSolution} data-part="help" />
				{/if}
			</div>

			{#if shown.conditions}
				<ConditionList resolution={r} states={shown.conditions} data-part="conditions" />
			{/if}
		</div>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		max-width: 58rem;
		margin-inline: auto;
	}

	/* The board: the card, then the feedback and the panel, then the conditions. */
	.board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
	}

	@media (min-width: 54rem) {
		.board {
			grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
			grid-template-areas:
				'card side'
				'list side';
			grid-template-rows: auto 1fr;
			column-gap: var(--space-6);
			align-items: start;
		}

		.board > :global([data-part='card']) {
			grid-area: card;
		}

		.side {
			grid-area: side;
		}

		.board > :global([data-part='conditions']) {
			grid-area: list;
		}
	}
</style>
