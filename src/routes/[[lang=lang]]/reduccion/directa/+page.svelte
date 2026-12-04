<script lang="ts">
	/*
	 * «Reducción directa»: the student takes one of the thirteen directly
	 * reducible moods to the first figure on a free board.
	 */
	import { onMount, tick } from 'svelte';
	import { useContent } from '#lib/content/context.js';
	import type { ConversionKind } from '#lib/logic/conversion.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		DIRECT_MOODS,
		caseKeyOf,
		caseKeysFor,
		drawTriple,
		generateReduction,
		moodsFor,
		pendingMoods,
		termsModeFor,
		type TermsMode
	} from '#lib/logic/exercises/reduccion.js';
	import {
		applyOperation,
		checkComplete,
		isTraditional,
		operationsOf,
		revisited,
		shortestPath,
		startBoard,
		traditionalReduction,
		type Board,
		type Operation,
		type Reduction,
		type Target
	} from '#lib/logic/reduction.js';
	import { moodById, syllogismOf, type Mood } from '#lib/logic/syllogism.js';
	import type { TermTriple } from '#lib/logic/triples.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import FirstFigureGoal from '#lib/components/FirstFigureGoal.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import MoodLetters from '#lib/components/MoodLetters.svelte';
	import MoodPicker from '#lib/components/MoodPicker.svelte';
	import OperationsPanel from '#lib/components/OperationsPanel.svelte';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import { stepOf, stepsOf, type StepItem } from '#lib/components/reduction-steps.js';
	import StepList from '#lib/components/StepList.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import TermsSwitch from '#lib/components/TermsSwitch.svelte';
	import WorkingSyllogism from '#lib/components/WorkingSyllogism.svelte';

	const { shell, reduccion, ternas } = useContent();
	const { shared, directa } = reduccion;
	const tool = shell.tools.find((t) => t.id === 'reduccion')!;

	type Tone = 'info' | 'ok' | 'bad';
	interface Note {
		tone: Tone;
		text: string;
		undo?: boolean;
	}

	const ROLES: readonly Target[] = ['major', 'minor', 'conclusion'];

	const originalId = 'directa-original';
	const originalHeadId = 'directa-original-head';
	const tileIds = 'directa-tile';
	const nextId = 'directa-next';
	const traditionalLeadId = 'directa-traditional-lead';

	/** The traditional reduction of a mood that reduces directly. */
	function traditionalOf(mood: Mood): Reduction {
		const traditional = traditionalReduction(mood);
		if (traditional.kind !== 'direct') throw new Error(`${mood.name} does not reduce directly`);
		return traditional.reduction;
	}

	let rng: Rng | null = null;

	let mood = $state.raw<Mood | null>(null);
	/** The concrete terms of the exercise; null when they are S, M and P. */
	let triple = $state.raw<TermTriple | null>(null);
	let boards = $state.raw<Board[]>([]);
	let steps = $state.raw<StepItem[]>([]);
	let selected = $state<Target | null>(null);
	let note = $state.raw<Note | null>(null);
	let done = $state(false);
	/** How the exercise was finished: checked by the student, or the solution shown. */
	let ending = $state<'checked' | 'solution' | null>(null);
	let pickerOpen = $state(false);

	/** No refusal, dead end, failed check, hint or solution in this exercise so far. */
	let clean = true;
	/** The exercise has been recorded in the progress. */
	let recorded = false;

	setLexicon(() => triple);

	/** The terms of the exercise on screen. */
	const termsMode = $derived<TermsMode>(triple ? 'concrete' : 'abstract');

	/** Under the switch, while the terms are left to the app. */
	const termsNote = $derived.by(() => {
		if (progress.data.settings.reduccionTerms !== 'auto') return undefined;
		const total = moodsFor('directa').length;
		const doneMoods =
			total - pendingMoods('directa', progress.statsFor('directa'), 'abstract').length;
		return doneMoods === total
			? shared.termsSwitch.reached(total)
			: shared.termsSwitch.pending(doneMoods, total);
	});

	const syllogism = $derived(mood && syllogismOf(mood));
	const board = $derived(boards.length > 0 ? boards[boards.length - 1] : null);
	const settled = $derived(board !== null && board.conclusion !== null);
	const perfect = $derived(board?.perfect ? moodById(board.perfect) : null);

	/** After a valid reduction that is not the traditional one: the traditional one. */
	const traditional = $derived.by(() => {
		if (!mood || !board || !done || ending !== 'checked' || isTraditional(mood, board)) {
			return null;
		}
		const reduction = traditionalOf(mood);
		return {
			perfect: reduction.perfect,
			steps: stepsOf(mood, operationsOf(reduction), reduccion.stepLabel).steps
		};
	});

	/** Moves focus once the page has been updated. */
	function focusById(id: string) {
		void tick().then(() => document.getElementById(id)?.focus());
	}

	/** The first tile of the working copy that can take focus. */
	function focusWorking() {
		focusById(`${tileIds}-${settled ? 'conclusion' : 'major'}`);
	}

	function record(firstAttemptCorrect: boolean) {
		if (recorded || !mood) return;
		recorded = true;
		progress.record('directa', caseKeyOf(mood.id, termsMode), firstAttemptCorrect);
	}

	/** Back to the start of the same exercise. */
	function restart() {
		if (!mood) return;
		boards = [startBoard(syllogismOf(mood))];
		steps = [];
		selected = null;
		note = null;
		done = false;
		ending = null;
	}

	/** A fresh exercise with the given mood and terms. */
	function start(next: Mood, terms: TermTriple | null) {
		mood = next;
		triple = terms;
		clean = true;
		recorded = false;
		restart();
	}

	/** The terms a new exercise is set with. */
	function nextMode(): TermsMode {
		return termsModeFor(
			progress.data.settings.reduccionTerms,
			'directa',
			progress.statsFor('directa')
		);
	}

	/** Terms for the mood in the given mode: a triple of the bank, or S, M and P. */
	function termsFor(m: Mood, mode: TermsMode): TermTriple | null {
		if (mode === 'abstract' || !rng) return null;
		return drawTriple(m, ternas, rng, triple?.id);
	}

	function generate() {
		if (!rng) return;
		const mode = nextMode();
		const exercise = generateReduction('directa', {
			rng,
			weights: progress.weightsFor('directa', caseKeysFor('directa', mode)),
			previous: mood ? { mood: mood.id, triple: triple?.id } : undefined,
			bank: mode === 'concrete' ? ternas : undefined,
			pending: pendingMoods('directa', progress.statsFor('directa'), mode).map((m) => m.id)
		});
		start(exercise.mood, exercise.triple);
	}

	/** The student chooses the terms: the same mood starts afresh with them if they differ. */
	function chooseTerms(mode: TermsMode) {
		progress.setReduccionTerms(mode);
		if (!mood || mode === termsMode) return;
		start(mood, termsFor(mood, mode));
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

	function next() {
		generate();
		focusById(originalId);
	}

	function pick(picked: Mood) {
		pickerOpen = false;
		start(picked, termsFor(picked, nextMode()));
		focusById(originalId);
	}

	function act(operation: Operation) {
		if (done || !board || !syllogism) return;
		const before = board;
		const result = applyOperation(before, operation);
		const { outcome, text } = reduccion.operationFeedback(
			before,
			operation,
			result,
			syllogism.conclusion,
			triple
		);
		note = {
			tone: outcome === 'applied' ? 'info' : outcome === 'concluded' ? 'ok' : 'bad',
			text,
			undo: outcome === 'dead-end'
		};
		if (outcome === 'refused' || outcome === 'dead-end') clean = false;
		if (!result.ok) return;
		const after = result.board;
		const back = revisited(boards, after);
		if (back >= 0) {
			// The board stands as it did before: the steps taken since then are undone.
			boards = boards.slice(0, back + 1);
			steps = steps.slice(0, back);
		} else {
			boards = [...boards, after];
			steps = [...steps, stepOf(operation, before, after, reduccion.stepLabel)];
		}
		if (operation.type === 'conclude') {
			// The claim button is gone: the conclusion drawn is looked at before checking.
			selected = 'conclusion';
			focusById(`${tileIds}-conclusion`);
		}
	}

	function check() {
		if (!mood || !board || !syllogism) return;
		const verdict = checkComplete(board, syllogism.conclusion);
		note = {
			tone: verdict.ok ? 'ok' : 'bad',
			text: reduccion.completionText(verdict, mood, board, syllogism.conclusion, triple),
			undo: !verdict.ok && verdict.reason === 'unreachable'
		};
		if (!verdict.ok) {
			clean = false;
			return;
		}
		done = true;
		ending = 'checked';
		selected = null;
		record(clean);
		focusById(nextId);
	}

	function undo() {
		if (boards.length < 2) return;
		boards = boards.slice(0, -1);
		steps = steps.slice(0, -1);
		done = false;
		ending = null;
		note = null;
		if (boards[boards.length - 1].conclusion === null && selected === 'conclusion') {
			selected = null;
		}
	}

	/** «Deshacer» in the feedback line: the line empties, so focus goes to the board. */
	function undoFromLine() {
		undo();
		focusWorking();
	}

	/** «Deshacer» in «Pasos»: it stays, unless no step is left to undo. */
	function undoFromSteps() {
		undo();
		if (boards.length < 2) focusWorking();
	}

	function restartFromSteps() {
		restart();
		focusWorking();
	}

	function showHint() {
		if (!board || !syllogism) return;
		clean = false;
		const path = shortestPath(board, syllogism.conclusion);
		note = {
			tone: path === null ? 'bad' : 'info',
			text: reduccion.hintText(path?.[0] ?? null, path !== null),
			undo: path === null
		};
	}

	function showSolution() {
		if (!mood) return;
		clean = false;
		const solution = stepsOf(mood, operationsOf(traditionalOf(mood)), reduccion.stepLabel);
		boards = solution.boards;
		steps = solution.steps;
		selected = null;
		done = true;
		ending = 'solution';
		note = { tone: 'info', text: directa.feedback.solutionShown };
		record(false);
		focusById(nextId);
	}
</script>

<svelte:head>
	<title>{directa.title} · {shell.app.name}</title>
</svelte:head>

{#snippet goalTitle()}
	<FirstFigureGoal />
{/snippet}

<div class="page">
	<PageIntro
		back={{ route: 'reduccion', label: tool.short }}
		title={directa.title}
		lead={directa.instructions}
	>
		{#if mood}
			<TermsSwitch mode={termsMode} onchange={chooseTerms} note={termsNote} />
		{/if}
	</PageIntro>

	{#if mood && syllogism && board}
		<details class="picker" data-part="picker" bind:open={pickerOpen}>
			<summary>{directa.picker.toggle}</summary>
			<MoodPicker
				moods={DIRECT_MOODS}
				current={mood.id}
				onpick={pick}
				label={directa.picker.label}
			/>
		</details>

		<div class="board">
			<!-- The original syllogism: printed, not touched. -->
			<SyllogismCard
				variant="printed"
				eyebrow={shared.original}
				name={mood.name}
				figure={shared.figure(mood.figure)}
				headId={originalHeadId}
				id={originalId}
				tabindex={-1}
				aria-labelledby={originalHeadId}
				data-part="original"
				style="grid-area: original"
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

			<!-- The working copy. -->
			<SyllogismCard
				variant="card"
				eyebrow={shared.working}
				name={perfect?.name}
				figure={perfect ? shared.figure(1) : undefined}
				{done}
				title={perfect ? undefined : goalTitle}
				data-part="working"
				style="grid-area: working"
			>
				<WorkingSyllogism
					{board}
					{selected}
					onselect={(target: Target | null) => (selected = target)}
					locked={done}
					flash={steps.length > 0}
					idPrefix={tileIds}
				/>
			</SyllogismCard>

			<!-- The comment on the last operation. -->
			<FeedbackLine
				tone={note?.tone ?? 'idle'}
				text={note?.text ?? null}
				onundo={note?.undo ? undoFromLine : undefined}
				data-part="feedback"
				style="grid-area: feedback"
			/>

			<!-- The operations. -->
			<OperationsPanel
				{selected}
				{settled}
				{done}
				onconvert={(kind: ConversionKind) =>
					selected && act({ type: 'convert', target: selected, kind })}
				ontranspose={() => act({ type: 'transpose' })}
				onconclude={() => act({ type: 'conclude' })}
				oncheck={check}
				onnext={next}
				{nextId}
				data-part="panel"
				style="grid-area: panel"
			/>

			{#if !done}
				<BoardHelp
					onhint={showHint}
					onsolution={showSolution}
					data-part="help"
					style="grid-area: help"
				/>
			{:else if traditional}
				<!-- A valid reduction, but not the traditional one: the traditional steps. -->
				<section class="traditional" data-part="traditional" style="grid-area: help">
					<p class="traditional-lead" id={traditionalLeadId}>
						{directa.feedback.traditional(mood.id, traditional.perfect)}
					</p>
					<StepList steps={traditional.steps} heading={null} aria-labelledby={traditionalLeadId} />
				</section>
			{/if}

			<!-- The steps taken. -->
			<StepList
				{steps}
				onundo={undoFromSteps}
				onrestart={restartFromSteps}
				data-part="steps"
				style="grid-area: steps"
			/>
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

	/* ----- the choice of a mood: a quiet link, as the links of the board ----- */

	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	summary {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-height: var(--tap);
		color: var(--accent);
		font-size: var(--text-sm);
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--rule-strong);
		text-underline-offset: 0.2em;
		cursor: pointer;
	}

	/* ----- the board: each part names its grid area ----- */

	.board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'original' 'working' 'feedback' 'panel' 'help' 'steps';
		gap: var(--space-4);
	}

	@media (min-width: 54rem) {
		.board {
			grid-template-columns: minmax(19rem, 5fr) minmax(0, 7fr);
			grid-template-areas:
				'original working'
				'steps    feedback'
				'steps    panel'
				'steps    help';
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--space-6);
			align-items: start;
		}
	}

	/* ----- the traditional reduction, after a valid one that is not ----- */

	.traditional {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.traditional-lead {
		padding-inline: var(--space-4);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.traditional-lead {
			padding-inline: var(--space-1);
		}
	}
</style>
