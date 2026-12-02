<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { es, cuadroModes } from '#lib/content/es.js';
	import { cuadro } from '#lib/content/cuadro.js';
	import { terminos } from '#lib/content/terminos.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import { othersOf, SPECIES, type Species } from '#lib/logic/proposition.js';
	import { partsOf } from '#lib/logic/render.js';
	import { infer, truthInMateria, type Inferred } from '#lib/logic/square.js';
	import {
		allCorrect,
		caseKey,
		checkInfer,
		generateInfer,
		INFER_CASES,
		mulberry32,
		type InferExercise,
		type InferVerdict,
		type Rng
	} from '#lib/logic/exercises/cuadro.js';
	import Square from '#lib/components/Square.svelte';
	import SquareCorner from '#lib/components/SquareCorner.svelte';
	import Proposition from '#lib/components/Proposition.svelte';
	import PieceChoice from '#lib/components/PieceChoice.svelte';
	import TruthBadge from '#lib/components/TruthBadge.svelte';
	import ExerciseHeader from '#lib/components/ExerciseHeader.svelte';
	import AnswerPanel from '#lib/components/AnswerPanel.svelte';
	import FeedbackList from '#lib/components/FeedbackList.svelte';
	import ExerciseActions from '#lib/components/ExerciseActions.svelte';

	const mode = cuadroModes.find((m) => m.id === 'inferir')!;

	type TermsMode = 'concrete' | 'abstract';
	type CornerTone = 'plain' | 'given' | 'empty' | 'selected' | 'correct' | 'wrong';
	/** answering: the student chooses values; checked: feedback shown; solution: answers shown. */
	type Phase = 'answering' | 'checked' | 'solution';

	const VALUES: readonly Inferred[] = ['V', 'F', 'ind'];
	const quotes = cuadro.ui.quotes;
	const valueOptions = VALUES.map((v) => ({ value: v, text: cuadro.infer.options[v] }));

	let rng: Rng | null = null;
	let termsMode = $state<TermsMode>('concrete');
	let exercise = $state<InferExercise | null>(null);
	let answers = $state<Partial<Record<Species, Inferred>>>({});
	/** Corners found correct at an earlier check; they stay as they are. */
	let locked = $state<Partial<Record<Species, true>>>({});
	let selected = $state<Species | null>(null);
	let phase = $state<Phase>('answering');
	let verdicts = $state<Partial<Record<Species, InferVerdict>>>({});
	/** Whether this exercise has been checked once already. */
	let finished = false;

	const terms = $derived(exercise?.terms ?? null);
	const given = $derived(exercise?.given ?? null);
	const targets = $derived(given ? othersOf(given) : []);

	const editable = (s: Species) =>
		phase === 'answering' && exercise !== null && s !== given && !locked[s];

	const allAnswered = $derived(targets.length === 3 && targets.every((s) => answers[s]));

	const cornerId = (s: Species) => `inferir-${s}`;
	const feedbackId = 'inferir-feedback';
	const checkId = 'inferir-check';

	async function focusById(id: string) {
		await tick();
		document.getElementById(id)?.focus();
	}

	/** After the selection moves on, put keyboard focus on the new corner's first choice. */
	async function focusPanel() {
		await tick();
		document
			.querySelector<HTMLElement>('[data-answer-panel] [role="radio"][tabindex="0"]')
			?.focus();
	}

	/**
	 * Records the result, once per exercise, when it is first checked.
	 */
	function finish(caseKey: string, firstAttemptCorrect: boolean) {
		progress.record('inferir', caseKey, firstAttemptCorrect);
	}

	function firstUnanswered(after: Species | null = null): Species | null {
		const order = after ? [...SPECIES.slice(SPECIES.indexOf(after) + 1), ...SPECIES] : SPECIES;
		return order.find((s) => editable(s) && !answers[s]) ?? null;
	}

	function firstEditable(): Species | null {
		return firstUnanswered() ?? SPECIES.find((s) => editable(s)) ?? null;
	}

	function newExercise() {
		if (!rng) return;
		const previous = exercise
			? { caseKey: caseKey(exercise), termsId: exercise.terms?.id }
			: undefined;
		exercise = generateInfer({
			rng,
			bank: termsMode === 'concrete' ? terminos : undefined,
			weights: progress.weightsFor('inferir', INFER_CASES.map(caseKey)),
			previous
		});
		answers = {};
		locked = {};
		verdicts = {};
		phase = 'answering';
		finished = false;
		selected = firstUnanswered();
	}

	async function focusFirstEditable() {
		await tick();
		const s = firstEditable();
		if (s) document.getElementById(cornerId(s))?.focus();
	}

	onMount(() => {
		progress.load();
		termsMode = progress.data.settings.terms;
		const seed =
			typeof crypto !== 'undefined' && 'getRandomValues' in crypto
				? crypto.getRandomValues(new Uint32Array(1))[0]
				: Date.now();
		rng = mulberry32(seed);
		newExercise();
	});

	function setTermsMode(next: TermsMode) {
		if (next === termsMode) return;
		termsMode = next;
		progress.setTerms(next);
		newExercise();
	}

	async function choose(value: Inferred) {
		const s = selected;
		if (!s || !editable(s)) return;
		answers[s] = value;
		selected = firstUnanswered(s);
		if (selected === null) await focusById(checkId);
		else await focusPanel();
	}

	async function check() {
		if (!exercise || !allAnswered) return;
		verdicts = checkInfer(exercise, answers);
		phase = 'checked';
		selected = null;
		if (!finished) {
			finished = true;
			finish(caseKey(exercise), allCorrect(verdicts));
		}
		await focusById(feedbackId);
	}

	function retry() {
		for (const s of targets) {
			if (verdicts[s]?.status === 'correct') locked[s] = true;
			else delete answers[s];
		}
		verdicts = {};
		phase = 'answering';
		selected = firstUnanswered();
		void focusFirstEditable();
	}

	async function showSolution() {
		if (!exercise) return;
		for (const s of targets) answers[s] = infer(exercise.given, exercise.value, s).value;
		phase = 'solution';
		await focusById(feedbackId);
	}

	function next() {
		newExercise();
		void focusFirstEditable();
	}

	function toneOf(s: Species): CornerTone {
		if (!exercise) return 'plain';
		if (s === given) return 'given';
		if (phase === 'solution') return 'correct';
		if (phase === 'checked') return verdicts[s]?.status === 'correct' ? 'correct' : 'wrong';
		if (locked[s]) return 'correct';
		if (s === selected) return 'selected';
		return answers[s] ? 'plain' : 'empty';
	}

	function labelOf(s: Species, tone: CornerTone): string {
		if (tone === 'given') return cuadro.ui.corner(s, cuadro.ui.given);
		if (tone === 'correct') return cuadro.ui.corner(s, cuadro.ui.status.correct);
		if (tone === 'wrong') return cuadro.ui.corner(s, cuadro.ui.status.wrong);
		return cuadro.ui.corner(s);
	}

	const activeEdges = $derived.by((): (readonly [Species, Species])[] => {
		if (!given) return [];
		if (phase !== 'answering') return targets.map((t) => [given, t] as const);
		return selected ? [[given, selected] as const] : [];
	});

	const allRight = $derived(phase === 'checked' && allCorrect(verdicts));

	const feedback = $derived.by(() => {
		const ex = exercise;
		if (!ex || phase === 'answering') return [];
		return targets.map((target) => {
			const expected = infer(ex.given, ex.value, target);
			const rule = cuadro.rules[expected.rule](ex.given, target, ex.value);
			const aside =
				expected.value === 'ind' && ex.terms
					? cuadro.infer.materiaAside(ex.terms.materia, truthInMateria(ex.terms.materia, target))
					: null;
			const right = phase === 'checked' && verdicts[target]?.status === 'correct';
			const lead = right ? cuadro.infer.correct : cuadro.infer.valueOf(target, expected.value);
			return {
				species: target,
				status:
					phase === 'solution' ? ('shown' as const) : right ? ('ok' as const) : ('bad' as const),
				text: `${lead} ${rule}`,
				aside
			};
		});
	});

	const current = $derived(selected ? (answers[selected] ?? null) : null);
</script>

<svelte:head>
	<title>{mode.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<ExerciseHeader
		title={mode.title}
		instructions={cuadro.infer.instructions}
		{termsMode}
		onterms={setTermsMode}
	/>

	<section class="statement">
		{#if exercise}
			<p class="lead-in">{cuadro.infer.given(exercise.value)}</p>
			<p class="given">
				{quotes.open}<Proposition parts={partsOf(exercise.given, terms)} {terms} />{quotes.close}
				<span class="given-value"><TruthBadge value={exercise.value} size="md" /></span>
			</p>
			<p class="question">{cuadro.infer.question}</p>
		{/if}
	</section>

	<Square {activeEdges}>
		{#snippet corner(s: Species)}
			{@const tone = toneOf(s)}
			{@const value = s === given ? exercise?.value : answers[s]}
			<SquareCorner
				species={s}
				{tone}
				id={cornerId(s)}
				label={labelOf(s, tone)}
				onclick={editable(s) ? () => (selected = s) : undefined}
			>
				{#if exercise}
					<Proposition parts={partsOf(s, terms)} {terms} size="corner" />
				{/if}
				{#snippet footer()}
					<span class="slot">
						{#if value}<TruthBadge {value} />{/if}
					</span>
				{/snippet}
			</SquareCorner>
		{/snippet}
	</Square>

	{#if phase === 'answering'}
		<AnswerPanel
			species={selected}
			heading={selected ? cuadro.infer.answering(selected) : ''}
			prompt={cuadro.infer.allAnswered}
			pending={!exercise}
		>
			<PieceChoice
				label={cuadro.infer.valueLabel}
				options={valueOptions}
				value={current}
				onchange={(v) => choose(v as Inferred)}
			/>
		</AnswerPanel>
	{/if}

	<FeedbackList
		items={feedback}
		headingId={feedbackId}
		note={phase === 'solution' ? cuadro.ui.solutionShown : null}
	/>

	<ExerciseActions
		step={phase === 'answering'
			? 'answering'
			: allRight || phase === 'solution'
				? 'passed'
				: 'failed'}
		canCheck={allAnswered}
		{checkId}
		oncheck={check}
		onnext={next}
		onretry={retry}
		onsolution={showSolution}
	/>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		max-width: 44rem;
		margin-inline: auto;
	}

	/* The given enunciation, stated before the square. */

	.statement {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		/* Keeps its place before the exercise exists. */
		min-height: 7rem;
	}

	.lead-in,
	.question {
		color: var(--ink-soft);
	}

	.given {
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-snug);
	}

	.given-value {
		display: inline-block;
		margin-left: var(--space-2);
		vertical-align: 0.15em;
	}

	/* Same height with or without a badge, so answering does not move the square. */
	.slot {
		display: flex;
		align-items: center;
		min-height: 1.5rem;
	}
</style>
