<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { es, cuadroModes } from '#lib/content/es.js';
	import { cuadro } from '#lib/content/cuadro.js';
	import { terminos } from '#lib/content/terminos.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import { othersOf, SPECIES, type Species } from '#lib/logic/proposition.js';
	import {
		buildFor,
		classifyBuild,
		copulaText,
		COPULA_CHOICES,
		EMPTY_BUILD,
		numberFor,
		partsOf,
		partsOfBuild,
		QUANTIFIER_CHOICES,
		quantifierText,
		type Build,
		type CopulaChoice,
		type QuantifierChoice
	} from '#lib/logic/render.js';
	import {
		allCorrect,
		checkBuild,
		generateBuild,
		mulberry32,
		type BuildExercise,
		type BuildVerdict,
		type Rng
	} from '#lib/logic/exercises/cuadro.js';
	import Square from '#lib/components/Square.svelte';
	import SquareCorner from '#lib/components/SquareCorner.svelte';
	import Proposition from '#lib/components/Proposition.svelte';
	import PieceChoice from '#lib/components/PieceChoice.svelte';
	import ExerciseHeader from '#lib/components/ExerciseHeader.svelte';
	import AnswerPanel from '#lib/components/AnswerPanel.svelte';
	import FeedbackList from '#lib/components/FeedbackList.svelte';
	import ExerciseActions from '#lib/components/ExerciseActions.svelte';

	const mode = cuadroModes.find((m) => m.id === 'construir')!;

	type TermsMode = 'concrete' | 'abstract';
	type CornerTone = 'plain' | 'given' | 'empty' | 'selected' | 'correct' | 'wrong';
	/** building: the student assembles; checked: feedback shown; solution: answers shown. */
	type Phase = 'building' | 'checked' | 'solution';

	const emptyAnswers = (): Record<Species, Build> => ({
		A: { ...EMPTY_BUILD },
		E: { ...EMPTY_BUILD },
		I: { ...EMPTY_BUILD },
		O: { ...EMPTY_BUILD }
	});

	let rng: Rng | null = null;
	let termsMode = $state<TermsMode>('concrete');
	let exercise = $state<BuildExercise | null>(null);
	let answers = $state(emptyAnswers());
	/** Corners found correct at an earlier check; they stay as they are. */
	let locked = $state<Partial<Record<Species, true>>>({});
	let selected = $state<Species | null>(null);
	let phase = $state<Phase>('building');
	let verdicts = $state<Partial<Record<Species, BuildVerdict>>>({});
	/** Whether this exercise has been checked once already. */
	let finished = false;

	const terms = $derived(exercise?.terms ?? null);
	const given = $derived(exercise?.given ?? null);
	const targets = $derived(given ? othersOf(given) : []);

	const hasBothPieces = (b: Build) => b.quantifier !== null && b.copula !== null;
	const isFormed = (b: Build) => {
		const kind = classifyBuild(b);
		return kind !== 'incomplete' && kind !== 'non-canonical';
	};

	const editable = (s: Species) =>
		phase === 'building' && exercise !== null && s !== given && !locked[s];

	const allComplete = $derived(
		targets.length === 3 && targets.every((s) => hasBothPieces(answers[s]))
	);

	const cornerId = (s: Species) => `construir-${s}`;
	const feedbackId = 'construir-feedback';
	const checkId = 'construir-check';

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
		progress.record('construir', caseKey, firstAttemptCorrect);
	}

	function firstIncomplete(after: Species | null = null): Species | null {
		const order = after ? [...SPECIES.slice(SPECIES.indexOf(after) + 1), ...SPECIES] : SPECIES;
		return order.find((s) => editable(s) && !hasBothPieces(answers[s])) ?? null;
	}

	function firstEditable(): Species | null {
		return firstIncomplete() ?? SPECIES.find((s) => editable(s)) ?? null;
	}

	function newExercise() {
		if (!rng) return;
		const previous = exercise
			? { caseKey: exercise.given, termsId: exercise.terms?.id }
			: undefined;
		exercise = generateBuild({
			rng,
			bank: termsMode === 'concrete' ? terminos : undefined,
			weights: progress.weightsFor('construir', SPECIES),
			previous
		});
		answers = emptyAnswers();
		locked = {};
		verdicts = {};
		phase = 'building';
		finished = false;
		selected = firstIncomplete();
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

	async function choose(piece: Partial<Build>) {
		const s = selected;
		if (!s || !editable(s)) return;
		const wasFormed = isFormed(answers[s]);
		answers[s] = { ...answers[s], ...piece };
		if (!wasFormed && isFormed(answers[s])) {
			selected = firstIncomplete(s);
			if (selected === null) await focusById(checkId);
			else await focusPanel();
		}
	}

	async function check() {
		if (!exercise || !allComplete) return;
		verdicts = checkBuild(exercise, answers);
		phase = 'checked';
		selected = null;
		if (!finished) {
			finished = true;
			finish(exercise.given, allCorrect(verdicts));
		}
		await focusById(feedbackId);
	}

	function retry() {
		for (const s of targets) {
			if (verdicts[s]?.status === 'correct') locked[s] = true;
			else answers[s] = { ...EMPTY_BUILD };
		}
		verdicts = {};
		phase = 'building';
		selected = firstIncomplete();
		void focusFirstEditable();
	}

	async function showSolution() {
		for (const s of targets) answers[s] = buildFor(s);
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
		return hasBothPieces(answers[s]) ? 'plain' : 'empty';
	}

	function labelOf(s: Species, tone: CornerTone): string {
		if (tone === 'given') return cuadro.ui.corner(s, cuadro.ui.given);
		if (tone === 'correct') return cuadro.ui.corner(s, cuadro.ui.status.correct);
		if (tone === 'wrong') return cuadro.ui.corner(s, cuadro.ui.status.wrong);
		return cuadro.ui.corner(s);
	}

	function feedbackText(given: Species, target: Species, verdict: BuildVerdict): string {
		switch (verdict.status) {
			case 'correct':
				return cuadro.build.correct(target, given);
			case 'wrong':
				return cuadro.build.wrong(target, given, verdict.built);
			case 'non-canonical':
				return cuadro.build.nonCanonical;
			case 'missing':
				return cuadro.build.missing;
		}
	}

	const activeEdges = $derived.by((): (readonly [Species, Species])[] => {
		if (!given) return [];
		if (phase !== 'building') return targets.map((t) => [given, t] as const);
		return selected ? [[given, selected] as const] : [];
	});

	const allRight = $derived(phase === 'checked' && allCorrect(verdicts));

	const feedback = $derived.by(() => {
		const g = given;
		if (!g || phase === 'building') return [];
		return targets.map((target) => {
			const verdict = verdicts[target];
			if (phase === 'solution') {
				return {
					species: target,
					status: 'shown' as const,
					text: cuadro.ui.solutionItem(target, g)
				};
			}
			return {
				species: target,
				status: verdict?.status === 'correct' ? ('ok' as const) : ('bad' as const),
				text: verdict ? feedbackText(g, target, verdict) : ''
			};
		});
	});

	// Builder pieces for the selected corner.
	const current = $derived(selected ? answers[selected] : EMPTY_BUILD);
	const quantifierOptions = $derived(
		QUANTIFIER_CHOICES.map((q) => ({ value: q, text: quantifierText(q, terms) }))
	);
	const copulaOptions = $derived(
		COPULA_CHOICES.map((c) => ({
			value: c,
			text: copulaText(c, numberFor(current.quantifier, terms), terms)
		}))
	);
	const nonCanonical = $derived(classifyBuild(current) === 'non-canonical');
</script>

<svelte:head>
	<title>{mode.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<ExerciseHeader
		title={mode.title}
		instructions={cuadro.build.instructions}
		{termsMode}
		onterms={setTermsMode}
	/>

	<Square {activeEdges}>
		{#snippet corner(s: Species)}
			{@const tone = toneOf(s)}
			<SquareCorner
				species={s}
				{tone}
				id={cornerId(s)}
				label={labelOf(s, tone)}
				onclick={editable(s) ? () => (selected = s) : undefined}
			>
				{#if exercise}
					<Proposition
						parts={s === given ? partsOf(s, terms) : partsOfBuild(answers[s], terms)}
						{terms}
						size="corner"
					/>
				{/if}
			</SquareCorner>
		{/snippet}
	</Square>

	{#if phase === 'building'}
		<AnswerPanel
			species={selected}
			heading={selected ? cuadro.ui.forming(selected) : ''}
			prompt={cuadro.ui.allFormed}
			pending={!exercise}
			note={nonCanonical ? cuadro.build.nonCanonical : null}
		>
			<PieceChoice
				label={cuadro.build.groups.quantifier}
				options={quantifierOptions}
				value={current.quantifier}
				onchange={(v) => choose({ quantifier: v as QuantifierChoice })}
			/>
			<PieceChoice
				label={cuadro.build.groups.copula}
				options={copulaOptions}
				value={current.copula}
				onchange={(v) => choose({ copula: v as CopulaChoice })}
			/>
		</AnswerPanel>
	{/if}

	<FeedbackList
		items={feedback}
		headingId={feedbackId}
		note={phase === 'solution' ? cuadro.ui.solutionShown : null}
	/>

	<ExerciseActions
		step={phase === 'building'
			? 'answering'
			: allRight || phase === 'solution'
				? 'passed'
				: 'failed'}
		canCheck={allComplete}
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
</style>
