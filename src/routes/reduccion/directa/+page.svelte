<script lang="ts">
	/*
	 * «Reducción directa»: the student takes one of the thirteen directly
	 * reducible moods to the first figure on a free board.
	 */
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { es, tools } from '#lib/content/es.js';
	import {
		completionText,
		hintText,
		operationFeedback,
		reduccion,
		stepLabel
	} from '#lib/content/reduccion.js';
	import type { ConversionKind } from '#lib/logic/conversion.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import { DIRECT_MOODS, generateReduction } from '#lib/logic/exercises/reduccion.js';
	import {
		applyOperation,
		checkComplete,
		isTraditional,
		operationsOf,
		replay,
		revisited,
		shortestPath,
		startBoard,
		traditionalReduction,
		type Board,
		type Operation,
		type Reduction,
		type Target
	} from '#lib/logic/reduction.js';
	import { moodById, syllogismOf, type Categorical, type Mood } from '#lib/logic/syllogism.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import FirstFigureGoal from '#lib/components/FirstFigureGoal.svelte';
	import MoodLetters from '#lib/components/MoodLetters.svelte';
	import MoodPicker from '#lib/components/MoodPicker.svelte';
	import OperationsPanel from '#lib/components/OperationsPanel.svelte';
	import StepList from '#lib/components/StepList.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import WorkingSyllogism from '#lib/components/WorkingSyllogism.svelte';

	const { shared, directa } = reduccion;
	const tool = tools.find((t) => t.id === 'reduccion')!;

	type Tone = 'info' | 'ok' | 'bad';
	interface Note {
		tone: Tone;
		text: string;
		undo?: boolean;
	}

	/** A step, as StepList's `StepItem` (typed lint cannot follow a type exported from a component). */
	interface StepItem {
		label: string;
		from?: Categorical;
		to?: Categorical;
	}

	const ROLES: readonly Target[] = ['major', 'minor', 'conclusion'];

	const originalId = 'directa-original';
	const originalHeadId = 'directa-original-head';
	const tileIds = 'directa-tile';
	const nextId = 'directa-next';
	const traditionalLeadId = 'directa-traditional-lead';

	/** The step a list shows for an operation that took `before` to `after`. */
	function stepOf(operation: Operation, before: Board, after: Board): StepItem {
		const step: StepItem = { label: stepLabel(operation, after.perfect) };
		if (operation.type === 'convert') {
			step.from = before[operation.target] ?? undefined;
			step.to = after[operation.target] ?? undefined;
		} else if (operation.type === 'conclude') {
			step.to = after.conclusion ?? undefined;
		}
		return step;
	}

	/** The boards and the steps of a sequence of operations, from the start of a mood. */
	function stepsOf(mood: Mood, operations: readonly Operation[]) {
		const boards = replay(startBoard(syllogismOf(mood)), operations);
		const steps = operations.map((op, i) => stepOf(op, boards[i], boards[i + 1]));
		return { boards, steps };
	}

	/** The traditional reduction of a mood that reduces directly. */
	function traditionalOf(mood: Mood): Reduction {
		const traditional = traditionalReduction(mood);
		if (traditional.kind !== 'direct') throw new Error(`${mood.name} does not reduce directly`);
		return traditional.reduction;
	}

	let rng: Rng | null = null;

	let mood = $state.raw<Mood | null>(null);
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
		return { perfect: reduction.perfect, steps: stepsOf(mood, operationsOf(reduction)).steps };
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
		progress.record('directa', mood.id, firstAttemptCorrect);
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

	/** A fresh exercise with the given mood. */
	function start(next: Mood) {
		mood = next;
		clean = true;
		recorded = false;
		restart();
	}

	function generate() {
		if (!rng) return;
		const exercise = generateReduction('directa', {
			rng,
			weights: progress.weightsFor(
				'directa',
				DIRECT_MOODS.map((m) => m.id)
			),
			previous: mood ? { caseKey: mood.id } : undefined
		});
		start(exercise.mood);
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
		start(picked);
		focusById(originalId);
	}

	function act(operation: Operation) {
		if (done || !board || !syllogism) return;
		const before = board;
		const result = applyOperation(before, operation);
		const { outcome, text } = operationFeedback(before, operation, result, syllogism.conclusion);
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
			steps = [...steps, stepOf(operation, before, after)];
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
			text: completionText(verdict, mood, board, syllogism.conclusion),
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
			text: hintText(path?.[0] ?? null, path !== null),
			undo: path === null
		};
	}

	function showSolution() {
		if (!mood) return;
		clean = false;
		const solution = stepsOf(mood, operationsOf(traditionalOf(mood)));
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
	<title>{directa.title} · {es.app.name}</title>
</svelte:head>

{#snippet goalTitle()}
	<FirstFigureGoal />
{/snippet}

<div class="page">
	<header class="intro">
		<a class="eyebrow back" href={resolve('/reduccion')}>{tool.short}</a>
		<h1>{directa.title}</h1>
		<p class="lead">{directa.instructions}</p>
	</header>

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

	/* ----- heading, as in ExerciseHeader ----- */

	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.back {
		text-decoration: none;
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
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
		.lead {
			font-size: var(--text-base);
		}

		.traditional-lead {
			padding-inline: var(--space-1);
		}
	}
</style>
