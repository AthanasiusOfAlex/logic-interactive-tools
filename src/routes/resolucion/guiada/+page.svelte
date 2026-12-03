<script lang="ts">
	/*
	 * «Resolución guiada»: the student is given two premises with concrete
	 * nouns and is led to the conclusion (or to «No hay conclusión») one
	 * question at a time, while the card marks the terms and the list of
	 * conditions fills in.
	 */
	import { onMount, tick } from 'svelte';
	import { es, tools } from '#lib/content/es.js';
	import { guidedClosing, questionsFor, resolucion } from '#lib/content/resolucion.js';
	import { ternas } from '#lib/content/ternas.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		CASE_KEYS,
		caseKeyOf,
		generateResolution,
		type ResolutionExercise
	} from '#lib/logic/exercises/resolucion.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import ConditionList from '#lib/components/ConditionList.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import PremisesCard from '#lib/components/PremisesCard.svelte';
	import QuestionPanel from '#lib/components/QuestionPanel.svelte';
	import { BLANK_VIEW, guidedView, type ResolutionView } from '#lib/components/resolution-view.js';
	import ResultPanel from '#lib/components/ResultPanel.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import TermProse from '#lib/components/TermProse.svelte';

	const { guiada, shared } = resolucion;
	const tool = tools.find((t) => t.id === 'resolucion')!;

	const cardId = 'guiada-card';
	const cardHeadId = 'guiada-card-head';
	const questionId = 'guiada-question';
	const nextId = 'guiada-next';

	interface Note {
		tone: 'ok' | 'bad';
		text: string;
	}

	let rng: Rng | null = null;

	let exercise = $state.raw<ResolutionExercise | null>(null);
	let note = $state.raw<Note | null>(null);
	/** How many questions have been answered. */
	let answered = $state(0);
	/** The options of the current question already answered wrongly. */
	let tried = $state.raw<string[]>([]);

	/** No wrong answer in this exercise so far. */
	let clean = true;
	/** The exercise has been recorded in the progress. */
	let recorded = false;

	const r = $derived(exercise?.resolution ?? null);
	const lex = $derived(exercise?.triple ?? null);

	const questions = $derived(r && lex ? questionsFor(r, lex) : []);
	const question = $derived(questions.at(answered) ?? null);
	const answeredIds = $derived(questions.slice(0, answered).map((q) => q.id));
	const done = $derived(questions.length > 0 && answered === questions.length);
	const concluded = $derived(done && r !== null && r.conclusion !== null);

	/** What the card and the list show: the terms identified, the marks, the conditions. */
	const shown = $derived<ResolutionView>(r ? guidedView(r, answeredIds, done) : BLANK_VIEW);

	setLexicon(
		() => lex,
		() => shown.known
	);

	/** Moves focus once the page has been updated. */
	function focusById(id: string) {
		void tick().then(() => document.getElementById(id)?.focus());
	}

	/** Back to the first question of the same exercise. */
	function restart() {
		note = null;
		answered = 0;
		tried = [];
	}

	function generate() {
		if (!rng) return;
		exercise = generateResolution({
			rng,
			bank: ternas,
			weights: progress.weightsFor('guiada', CASE_KEYS),
			previous: exercise ? { pair: exercise.pair.id, source: exercise.source } : undefined
		});
		clean = true;
		recorded = false;
		restart();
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

	function choose(id: string) {
		if (!exercise || !question || tried.includes(id)) return;
		if (id !== question.answer) {
			// The option stays, marked as tried, and keeps the focus.
			note = { tone: 'bad', text: question.wrong(id) };
			clean = false;
			tried = [...tried, id];
			return;
		}
		note = { tone: 'ok', text: question.right };
		tried = [];
		answered += 1;
		if (answered === questions.length) {
			if (!recorded) {
				recorded = true;
				progress.record('guiada', caseKeyOf(exercise.pair), clean);
			}
			focusById(nextId);
		} else {
			focusById(questionId);
		}
	}

	function restartFromPanel() {
		restart();
		focusById(questionId);
	}

	function next() {
		generate();
		focusById(cardId);
	}
</script>

<svelte:head>
	<title>{guiada.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ href: '/resolucion', label: tool.short }}
		title={guiada.title}
		lead={guiada.lead}
	/>

	{#if exercise && r && lex}
		<Stepper steps={[...shared.steps]} current={question ? question.step : concluded ? 4 : 1} />

		<div class="board">
			<PremisesCard
				resolution={r}
				conclusion={done ? r.conclusion : null}
				none={done && r.conclusion === null}
				marked={shown.marked}
				named={concluded}
				{done}
				headId={cardHeadId}
				id={cardId}
				tabindex={-1}
				aria-labelledby={cardHeadId}
				data-part="card"
			/>

			<div class="side">
				<!-- The comment on the last answer. -->
				<FeedbackLine tone={note?.tone ?? 'idle'} text={note?.text ?? null} data-part="feedback" />

				{#if question}
					<QuestionPanel
						eyebrow={shared.stepEyebrow(question.step + 1)}
						question={question.text}
						options={question.options.map((o) => ({ ...o, tried: tried.includes(o.id) }))}
						onchoose={choose}
						{questionId}
						data-part="panel"
					/>
				{:else}
					<ResultPanel {nextId} onnext={next} onrestart={restartFromPanel} data-part="panel">
						<p><TermProse text={guidedClosing(r, lex)} /></p>
					</ResultPanel>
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
