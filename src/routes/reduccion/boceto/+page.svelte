<script lang="ts">
	/*
	 * MOCK of the reduction board (Phase 2, M2), approved by the user as the look
	 * and the interaction of the tool. It runs on the real engine of M1 and
	 * shows the real text of M3 (src/lib/content/reduccion.ts); since M4 it is
	 * assembled from the shared components of the board. M5 builds the real
	 * pages from the same components and deletes this folder.
	 */
	import { resolve } from '$app/paths';
	import { es, tools } from '#lib/content/es.js';
	import {
		completionText,
		hintText,
		operationFeedback,
		reduccion,
		stepLabel
	} from '#lib/content/reduccion.js';
	import { absurdumOf } from '#lib/logic/absurdum.js';
	import type { ConversionKind } from '#lib/logic/conversion.js';
	import { DIRECT_MOODS } from '#lib/logic/exercises/reduccion.js';
	import {
		applyOperation,
		checkComplete,
		shortestPath,
		startBoard,
		type Board,
		type Operation,
		type Target
	} from '#lib/logic/reduction.js';
	import { moodById, syllogismOf, type Categorical, type Mood } from '#lib/logic/syllogism.js';
	import ActionButton from '#lib/components/ActionButton.svelte';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import CategoricalSentence from '#lib/components/CategoricalSentence.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import FirstFigureGoal from '#lib/components/FirstFigureGoal.svelte';
	import MoodLetters from '#lib/components/MoodLetters.svelte';
	import OperationsPanel from '#lib/components/OperationsPanel.svelte';
	import StepList from '#lib/components/StepList.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import TermProse from '#lib/components/TermProse.svelte';
	import WorkingSyllogism from '#lib/components/WorkingSyllogism.svelte';

	const { shared, directa, absurdum } = reduccion;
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

	let mood = $state.raw<Mood>(moodById('camestres'));
	let boards = $state.raw<Board[]>([startBoard(syllogismOf(moodById('camestres')))]);
	let steps = $state.raw<StepItem[]>([]);
	let selected = $state<Target | null>(null);
	let note = $state.raw<Note | null>(null);
	let done = $state(false);

	const syllogism = $derived(syllogismOf(mood));
	const goal = $derived(syllogism.conclusion);
	const board = $derived(boards[boards.length - 1]);
	const settled = $derived(board.conclusion !== null);
	const perfect = $derived(board.perfect ? moodById(board.perfect) : null);

	function reset(next: Mood = mood) {
		mood = next;
		boards = [startBoard(syllogismOf(next))];
		steps = [];
		selected = null;
		note = null;
		done = false;
	}

	function act(operation: Operation) {
		if (done) return;
		const before = board;
		const result = applyOperation(before, operation);
		const { outcome, text } = operationFeedback(before, operation, result, goal);
		note = {
			tone: outcome === 'applied' ? 'info' : outcome === 'concluded' ? 'ok' : 'bad',
			text,
			undo: outcome === 'dead-end'
		};
		if (!result.ok) return;
		const after = result.board;
		const step: StepItem = { label: stepLabel(operation, after.perfect) };
		if (operation.type === 'convert') {
			step.from = before[operation.target] ?? undefined;
			step.to = after[operation.target] ?? undefined;
		} else if (operation.type === 'conclude') {
			step.to = after.conclusion ?? undefined;
			selected = 'conclusion';
		}
		boards = [...boards, after];
		steps = [...steps, step];
	}

	function check() {
		const verdict = checkComplete(board, goal);
		note = {
			tone: verdict.ok ? 'ok' : 'bad',
			text: completionText(verdict, mood, board, goal),
			undo: !verdict.ok && verdict.reason === 'unreachable'
		};
		if (verdict.ok) {
			done = true;
			selected = null;
		}
	}

	function undo() {
		if (boards.length < 2) return;
		boards = boards.slice(0, -1);
		steps = steps.slice(0, -1);
		done = false;
		note = null;
		if (boards[boards.length - 1].conclusion === null && selected === 'conclusion') {
			selected = null;
		}
	}

	function showHint() {
		const path = shortestPath(board, goal);
		note = {
			tone: path === null ? 'bad' : 'info',
			text: hintText(path?.[0] ?? null, path !== null),
			undo: path === null
		};
	}

	function showSolution() {
		reset();
		for (const operation of shortestPath(board, goal) ?? []) act(operation);
		check();
	}

	// ----- mock controls: canned states of Camestres, for the review ---------------

	const convert = (target: Target, kind: ConversionKind): Operation => ({
		type: 'convert',
		target,
		kind
	});
	const REDUCE: Operation[] = [
		convert('minor', 'simple'),
		{ type: 'transpose' },
		{ type: 'conclude' }
	];
	const DEMOS: { label: string; ops: Operation[]; select?: Target; check?: boolean }[] = [
		{ label: 'Start', ops: [] },
		{ label: 'Premise selected', ops: [], select: 'minor' },
		{ label: 'Conversion refused', ops: [convert('major', 'simple')], select: 'major' },
		{ label: 'Dead end', ops: [convert('major', 'accidental')], select: 'major' },
		{ label: 'Two steps', ops: REDUCE.slice(0, 2) },
		{ label: 'Claim refused', ops: [{ type: 'conclude' }] },
		{ label: 'Conclusion drawn', ops: REDUCE },
		{ label: 'Not reconverted', ops: REDUCE, check: true },
		{ label: 'Done', ops: [...REDUCE, convert('conclusion', 'simple')], check: true }
	];

	function jump(demo: (typeof DEMOS)[number]) {
		reset(moodById('camestres'));
		for (const operation of demo.ops) act(operation);
		if (demo.select) selected = demo.select;
		if (demo.check) check();
	}

	// ----- the static sketch of ad absurdum (Baroco) --------------------------------

	const barocoMood = moodById('baroco');
	const baroco = syllogismOf(barocoMood);
	const proof = absurdumOf(baroco)!;
	const barbara = proof.syllogism;
</script>

<svelte:head>
	<title>Mock · {directa.title} · {es.app.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet goalTitle()}
	<FirstFigureGoal />
{/snippet}

<div class="page">
	<aside class="mock-bar">
		<p><strong>Mock controls</strong> (not part of the design)</p>
		<label>
			Mood
			<select
				value={mood.id}
				onchange={(event) => reset(moodById(event.currentTarget.value as Mood['id']))}
			>
				{#each DIRECT_MOODS as m (m.id)}
					<option value={m.id}>{m.name} ({m.figure})</option>
				{/each}
			</select>
		</label>
		<div class="mock-states">
			<span>Camestres at:</span>
			{#each DEMOS as demo (demo.label)}
				<button type="button" onclick={() => jump(demo)}>{demo.label}</button>
			{/each}
		</div>
	</aside>

	<header class="intro">
		<a class="eyebrow back" href={resolve('/reduccion')}>{tool.short}</a>
		<h1>{directa.title}</h1>
		<p class="lead">{directa.instructions}</p>
	</header>

	<div class="board">
		<!-- The original syllogism: printed, not touched. -->
		<SyllogismCard
			variant="printed"
			eyebrow={shared.original}
			name={mood.name}
			figure={shared.figure(mood.figure)}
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
			/>
		</SyllogismCard>

		<!-- The comment on the last operation. -->
		<FeedbackLine
			tone={note?.tone ?? 'idle'}
			text={note?.text ?? null}
			onundo={note?.undo ? undo : undefined}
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
			onnext={() => reset()}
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
		{/if}

		<!-- The steps taken. -->
		<StepList
			{steps}
			onundo={undo}
			onrestart={() => reset()}
			data-part="steps"
			style="grid-area: steps"
		/>
	</div>

	<!-- ===== Static sketch: ad absurdum ===== -->

	<aside class="mock-bar">
		<p>
			<strong>Static sketch</strong>: «{absurdum.title}», {barocoMood.name}, at the last of its four
			steps. Nothing here responds.
		</p>
	</aside>

	<ol class="stepper">
		{#each absurdum.stepNames as name, i (name)}
			<li class:past={i < 3} aria-current={i === 3 ? 'step' : undefined}>
				<span class="n">{i < 3 ? '✓' : i + 1}</span>
				{name}
			</li>
		{/each}
	</ol>

	<div class="absurdum">
		<SyllogismCard
			variant="printed"
			eyebrow={shared.original}
			name={barocoMood.name}
			figure={shared.figure(barocoMood.figure)}
		>
			<Syllogism tagged>
				<SyllogismRow
					label={shared.roles.major}
					proposition={baroco.major}
					tag={absurdum.tags.granted}
				/>
				<SyllogismRow
					label={shared.roles.minor}
					proposition={baroco.minor}
					tag="{absurdum.tags.granted} · {absurdum.tags.refuted}"
					marked
				/>
				<SyllogismRow
					label={shared.roles.conclusion}
					proposition={baroco.conclusion}
					tag={absurdum.tags.supposedFalse}
					ruled
				/>
			</Syllogism>
		</SyllogismCard>

		<SyllogismCard
			variant="card"
			eyebrow={absurdum.newSyllogism}
			name={moodById('barbara').name}
			figure={shared.figure(1)}
		>
			<Syllogism size="board" tagged>
				<SyllogismRow
					label={shared.roles.major}
					proposition={barbara.major}
					tag={absurdum.tags.grantedPremise}
				/>
				<SyllogismRow
					label={shared.roles.minor}
					proposition={barbara.minor}
					tag={absurdum.tags.supposition}
				/>
				<SyllogismRow label={shared.roles.conclusion} proposition={barbara.conclusion} ruled />
			</Syllogism>
		</SyllogismCard>

		<section class="panel">
			<div class="group">
				<p class="eyebrow">{absurdum.step(4)}</p>
				<p class="question">
					<TermProse text={absurdum.contradiction.prompt(proof)} />
				</p>
				<div class="buttons">
					<ActionButton variant="secondary">{absurdum.premises.major}</ActionButton>
					<ActionButton variant="secondary" aria-pressed="true">
						{absurdum.premises.minor}
					</ActionButton>
				</div>
			</div>
		</section>

		<div class="clash">
			<p class="pair">
				<span><CategoricalSentence proposition={barbara.conclusion} /></span>
				<span class="versus">{absurdum.contradicts}</span>
				<span><CategoricalSentence proposition={baroco.minor} /></span>
			</p>
			<p>
				<TermProse text={absurdum.closing(proof)} />
			</p>
		</div>
	</div>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		max-width: 58rem;
		margin-inline: auto;
	}

	/* ----- scaffolding of the mock, deliberately unlike the app ----- */

	.mock-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		padding: var(--space-2) var(--space-3);
		border: 1px dashed var(--rule-strong);
		border-radius: var(--radius-sm);
		font-family: ui-monospace, Menlo, monospace;
		font-size: 0.75rem;
		color: var(--ink-faint);
	}

	.mock-states {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1);
	}

	.mock-bar button,
	.mock-bar select {
		padding: 0.125rem var(--space-2);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-sm);
		background: var(--surface);
		font: inherit;
		color: var(--ink-soft);
		cursor: pointer;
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

	/* ----- ad absurdum: the static sketch (stepper, panel and clash are M6's) ----- */

	.stepper {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	.stepper li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.stepper .n {
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-size: 0.75rem;
		font-weight: 700;
	}

	.stepper .past {
		color: var(--ink-soft);
	}

	.stepper [aria-current] {
		color: var(--accent-strong);
		font-weight: 600;
	}

	.absurdum {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	@media (min-width: 54rem) {
		.absurdum {
			grid-template-columns: minmax(19rem, 5fr) minmax(0, 7fr);
			column-gap: var(--space-6);
			align-items: start;
		}

		.absurdum .panel,
		.absurdum .clash {
			grid-column: 2;
		}
	}

	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.question {
		font-size: var(--text-base);
	}

	.clash {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--open);
		border-radius: var(--radius);
		background: var(--open-soft);
		font-size: var(--text-sm);
	}

	.pair {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-3);
		font-size: var(--text-lg);
	}

	.versus {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--open);
	}

	@media (max-width: 30rem) {
		.lead {
			font-size: var(--text-base);
		}

		.panel {
			padding: var(--space-3);
		}
	}
</style>
