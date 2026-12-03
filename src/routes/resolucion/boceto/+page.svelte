<script lang="ts">
	/*
	 * The mock of the resolution of syllogisms (M2): the look and the flow of
	 * the guided mode and of the free mode, on the real engine, with the
	 * wording of the tool (content/resolucion.ts). Throwaway: it was approved
	 * by the user; since M4 it is built from the shared components, and the
	 * pages are built from it.
	 */
	import { onMount, tick } from 'svelte';
	import { es, tools } from '#lib/content/es.js';
	import { reduccion } from '#lib/content/reduccion.js';
	import { ternas } from '#lib/content/ternas.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		drawSetting,
		exerciseFor,
		generateResolution,
		type ResolutionExercise
	} from '#lib/logic/exercises/resolucion.js';
	import {
		PAIRS,
		diagnose,
		pairById,
		resolvePair,
		type ConditionId,
		type Verdict
	} from '#lib/logic/resolution.js';
	import { FIGURES, type Categorical } from '#lib/logic/syllogism.js';
	import ActionButton from '#lib/components/ActionButton.svelte';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import ConclusionBuilder from '#lib/components/ConclusionBuilder.svelte';
	import ConditionList from '#lib/components/ConditionList.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import PremisesCard from '#lib/components/PremisesCard.svelte';
	import QuestionPanel from '#lib/components/QuestionPanel.svelte';
	import {
		BLANK_VIEW,
		EMPTY_DRAFT,
		answerOf,
		builtOf,
		guidedView,
		settledView,
		verdictTone,
		type Draft,
		type ResolutionView
	} from '#lib/components/resolution-view.js';
	import ResolutionSteps from '#lib/components/ResolutionSteps.svelte';
	import ResultPanel from '#lib/components/ResultPanel.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import TermProse from '#lib/components/TermProse.svelte';
	import {
		guidedClosing,
		hintTexts,
		questionsFor,
		resolucion,
		solutionSteps,
		verdictText
	} from '#lib/content/resolucion.js';

	const { shared } = reduccion;
	const { shared: common, resolver } = resolucion;
	const { builder } = resolver;

	/** The words of the mock itself: they are not part of the tool. */
	const mock = {
		title: 'Resolución de silogismos (boceto)',
		heading: 'Controles del boceto',
		view: 'Modo',
		views: { guiada: resolucion.guiada.title, resolver: resolver.title },
		pair: 'Premisas',
		random: 'Al azar',
		terms: 'Otros términos',
		reversed: 'concluyen con los extremos invertidos',
		short: {
			negatives: 'dos negativas',
			particulars: 'dos particulares',
			middle: 'medio',
			extremes: 'mayor'
		} satisfies Record<ConditionId, string>
	};
	const tool = tools.find((t) => t.id === 'resolucion')!;

	type View = 'guiada' | 'resolver';
	const VIEWS: readonly View[] = ['guiada', 'resolver'];

	interface Note {
		tone: 'info' | 'ok' | 'bad';
		text: string;
	}

	const questionId = 'boceto-question';
	const nextId = 'boceto-next';

	let rng: Rng | null = null;

	let view = $state<View>('guiada');
	let exercise = $state.raw<ResolutionExercise | null>(null);
	let note = $state.raw<Note | null>(null);

	// The guided mode: how many questions have been answered, and the wrong tries at this one.
	let answered = $state(0);
	let tried = $state.raw<string[]>([]);

	// The free mode: the conclusion being built, or «none» with its reason.
	let draft = $state.raw<Draft>(EMPTY_DRAFT);
	let verdict = $state.raw<Verdict | null>(null);
	let solutionShown = $state(false);
	let hints = $state(0);

	const r = $derived(exercise?.resolution ?? null);
	const lex = $derived(exercise?.triple ?? null);

	const questions = $derived(r && lex ? questionsFor(r, lex) : []);
	const question = $derived(questions.at(answered) ?? null);
	const answeredIds = $derived(questions.slice(0, answered).map((q) => q.id));
	const guidedDone = $derived(questions.length > 0 && answered === questions.length);
	const freeDone = $derived(verdict?.kind === 'correct' || solutionShown);
	const finished = $derived(view === 'guiada' ? guidedDone : freeDone);

	/** What the card and the list show: the terms identified, the marks, the conditions. */
	const shown = $derived.by<ResolutionView>(() => {
		if (!r) return BLANK_VIEW;
		if (view === 'resolver') return freeDone ? settledView(r) : BLANK_VIEW;
		return guidedView(r, answeredIds, guidedDone);
	});

	setLexicon(
		() => lex,
		() => shown.known
	);

	/** What the conclusion row of the card shows. */
	const shownConclusion = $derived.by<Categorical | null>(() => {
		if (!r) return null;
		if (view === 'guiada') return guidedDone ? r.conclusion : null;
		if (solutionShown) return r.conclusion;
		return builtOf(draft);
	});

	const noConclusionShown = $derived(
		r !== null &&
			((view === 'guiada' && guidedDone && r.conclusion === null) ||
				(view === 'resolver' && (solutionShown ? r.conclusion === null : draft.none)))
	);

	const concluded = $derived(finished && r !== null && r.conclusion !== null);
	const success = $derived(view === 'guiada' ? guidedDone : verdict?.kind === 'correct');

	/** The pairs of the selector, by figure. */
	const pairOptions = FIGURES.map((figure) => ({
		label: shared.figureNames[figure],
		pairs: PAIRS.filter((pair) => pair.figure === figure).map((pair) => {
			const resolution = resolvePair(pair);
			const what = resolution.mood
				? resolution.mood.name
				: resolution.failed.map((id) => mock.short[id]).join(', ') +
					(resolution.reversed ? ' *' : '');
			return { id: pair.id, text: `${pair.id} · ${what}` };
		})
	}));

	function focusById(id: string) {
		void tick().then(() => document.getElementById(id)?.focus());
	}

	function reset() {
		note = null;
		answered = 0;
		tried = [];
		draft = EMPTY_DRAFT;
		verdict = null;
		solutionShown = false;
		hints = 0;
	}

	function load(next: ResolutionExercise) {
		exercise = next;
		reset();
	}

	function random() {
		if (!rng) return;
		load(
			generateResolution({
				rng,
				bank: ternas,
				previous: exercise ? { pair: exercise.pair.id, source: exercise.source } : undefined
			})
		);
	}

	function choosePair(id: string) {
		if (!rng) return;
		const pair = pairById(id);
		load(exerciseFor(pair, drawSetting(pair, ternas, rng)));
	}

	function otherTerms() {
		if (!rng || !exercise) return;
		const { pair, source } = exercise;
		load(exerciseFor(pair, drawSetting(pair, ternas, rng, source)));
	}

	function setView(next: View) {
		view = next;
		reset();
	}

	onMount(() => {
		const seed =
			typeof crypto !== 'undefined' && 'getRandomValues' in crypto
				? crypto.getRandomValues(new Uint32Array(1))[0]
				: Date.now();
		rng = mulberry32(seed);
		choosePair('AA-3');
	});

	// ----- the guided mode -----

	function choose(id: string) {
		if (!question || tried.includes(id)) return;
		if (id !== question.answer) {
			note = { tone: 'bad', text: question.wrong(id) };
			tried = [...tried, id];
			return;
		}
		note = { tone: 'ok', text: question.right };
		tried = [];
		answered += 1;
		focusById(answered === questions.length ? nextId : questionId);
	}

	function next() {
		random();
	}

	// ----- the free mode -----

	function change(next: Draft) {
		// Going to «No hay conclusión» and back clears the comment on the last answer.
		if (next.none !== draft.none) note = null;
		draft = next;
	}

	function check() {
		if (!r || !lex) return;
		const answer = answerOf(draft);
		if (answer === 'incomplete') return;
		if (answer === 'non-canonical') {
			note = { tone: 'bad', text: builder.nonCanonical };
			return;
		}
		const result = diagnose(answer, r);
		verdict = result;
		note = { tone: verdictTone(result), text: verdictText(result, answer, r, lex) };
		if (result.kind === 'correct') focusById(nextId);
	}

	function hint() {
		if (!r || !lex) return;
		// The first press gives the light hint; the next ones, the pointed one.
		note = { tone: 'info', text: hintTexts(r, lex)[Math.min(hints, 1)] };
		hints += 1;
	}

	function showSolution() {
		solutionShown = true;
		note = { tone: 'info', text: builder.solutionShown };
		focusById(nextId);
	}
</script>

<svelte:head>
	<title>{mock.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ href: '/resolucion', label: tool.short }}
		title={mock.title}
		lead={resolucion[view].lead}
	/>

	<!-- Not part of the design: the controls of the mock. -->
	<section class="mock" aria-label={mock.heading}>
		<p class="eyebrow">{mock.heading}</p>
		<div class="controls">
			<div class="views" role="group" aria-label={mock.view}>
				{#each VIEWS as v (v)}
					<button type="button" aria-pressed={view === v} onclick={() => setView(v)}>
						{mock.views[v]}
					</button>
				{/each}
			</div>
			<label>
				<span>{mock.pair}</span>
				<select
					value={exercise?.pair.id ?? 'AA-3'}
					onchange={(event) => choosePair(event.currentTarget.value)}
				>
					{#each pairOptions as group (group.label)}
						<optgroup label={group.label}>
							{#each group.pairs as option (option.id)}
								<option value={option.id}>{option.text}</option>
							{/each}
						</optgroup>
					{/each}
				</select>
			</label>
			<ActionButton variant="small" onclick={otherTerms}>{mock.terms}</ActionButton>
			<ActionButton variant="small" onclick={random}>{mock.random}</ActionButton>
		</div>
		<p class="small">* {mock.reversed}</p>
	</section>

	{#if exercise && r && lex}
		{#if view === 'guiada'}
			<Stepper steps={[...common.steps]} current={question ? question.step : concluded ? 4 : 1} />
		{/if}

		<div class="board" class:wide-list={view === 'guiada'}>
			<PremisesCard
				resolution={r}
				conclusion={shownConclusion}
				none={noConclusionShown}
				marked={shown.marked}
				named={concluded}
				done={success}
				data-part="card"
			/>

			<div class="side">
				<FeedbackLine
					tone={note?.tone ?? 'idle'}
					text={note?.text ?? (view === 'resolver' ? builder.idle : null)}
					data-part="feedback"
				/>

				{#if view === 'guiada'}
					{#if question}
						<QuestionPanel
							eyebrow={common.stepEyebrow(question.step + 1)}
							question={question.text}
							options={question.options.map((o) => ({ ...o, tried: tried.includes(o.id) }))}
							onchoose={choose}
							{questionId}
							data-part="panel"
						/>
					{:else}
						<ResultPanel {nextId} onnext={next} onrestart={reset} data-part="panel">
							<p><TermProse text={guidedClosing(r, lex)} /></p>
						</ResultPanel>
					{/if}
				{:else if freeDone}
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

	.eyebrow {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	/* ----- the controls of the mock ----- */

	.mock {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border: 1px dashed var(--rule-strong);
		border-radius: var(--radius);
		font-size: var(--text-sm);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
	}

	.views {
		display: inline-flex;
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		overflow: hidden;
	}

	.views button {
		min-height: 2.25rem;
		padding: 0 var(--space-3);
		font: inherit;
		color: var(--ink-soft);
		background: transparent;
		border: 0;
		cursor: pointer;
	}

	.views button[aria-pressed='true'] {
		color: var(--on-accent);
		background: var(--accent);
	}

	.mock label {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0;
		max-width: 100%;
	}

	.mock select {
		flex: 1 1 auto;
		min-width: 0;
		max-width: 100%;
		min-height: 2.25rem;
		padding: 0 var(--space-2);
		font: inherit;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-sm);
	}

	.small {
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	/* ----- the board: the card, then the feedback and the panel, then the conditions ----- */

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
