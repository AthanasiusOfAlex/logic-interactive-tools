<script lang="ts">
	/*
	 * MOCK of the reduction board (Phase 2, M2), for the user's approval of the
	 * look and the interaction. It runs on the real engine of M1, but it is one
	 * throwaway file: no shared components, draft wording (./draft.ts), no
	 * progress. M4 and M5 build the real thing from it and delete this folder.
	 */
	import { resolve } from '$app/paths';
	import { es } from '#lib/content/es.js';
	import type { ConversionKind } from '#lib/logic/conversion.js';
	import { DIRECT_MOODS } from '#lib/logic/exercises/reduccion.js';
	import {
		applyOperation,
		canReach,
		checkComplete,
		decodeName,
		drawnConclusion,
		isReconverted,
		reconversionOf,
		shortestPath,
		startBoard,
		type Board,
		type Operation,
		type Refusal,
		type Target
	} from '#lib/logic/reduction.js';
	import {
		categorical,
		moodById,
		syllogismOf,
		TERMS,
		type Categorical,
		type Mood
	} from '#lib/logic/syllogism.js';
	import { draft, WORDS } from './draft.js';

	type Tone = 'info' | 'ok' | 'bad';
	interface Step {
		label: string;
		from?: Categorical;
		to?: Categorical;
	}
	interface Note {
		tone: Tone;
		text: string;
		undo?: boolean;
	}

	const ROLES: readonly Target[] = ['major', 'minor', 'conclusion'];
	const KINDS: readonly ConversionKind[] = ['simple', 'accidental'];

	let mood = $state.raw<Mood>(moodById('camestres'));
	let boards = $state.raw<Board[]>([startBoard(syllogismOf(moodById('camestres')))]);
	let steps = $state.raw<Step[]>([]);
	let selected = $state<Target | null>(null);
	let note = $state.raw<Note | null>(null);
	let done = $state(false);

	const syllogism = $derived(syllogismOf(mood));
	const goal = $derived(syllogism.conclusion);
	const board = $derived(boards[boards.length - 1]);
	const settled = $derived(board.conclusion !== null);
	const perfect = $derived(board.perfect ? moodById(board.perfect) : null);
	/** The conclusion of the perfect mood stays; a reconversion adds a row under it. */
	const drawn = $derived(drawnConclusion(board));
	const reconverted = $derived(isReconverted(board));
	const reconversion = $derived(reconversionOf(board));

	function reset(next: Mood = mood) {
		mood = next;
		boards = [startBoard(syllogismOf(next))];
		steps = [];
		selected = null;
		note = null;
		done = false;
	}

	function refusalText(refusal: Refusal, operation: Operation, before: Board): string {
		if (refusal.reason === 'conversion' && operation.type === 'convert') {
			return draft.feedback.refused[refusal.why](before[operation.target] as Categorical);
		}
		if (refusal.reason === 'figure') {
			return refusal.verdict.reason === 'middle-misplaced'
				? draft.feedback.misplaced(refusal.verdict.figure)
				: draft.feedback.notLegitimate(refusal.verdict.faults);
		}
		return '';
	}

	function act(operation: Operation) {
		if (done) return;
		const before = board;
		const result = applyOperation(before, operation);
		if (!result.ok) {
			note = { tone: 'bad', text: refusalText(result.refusal, operation, before) };
			return;
		}
		const after = result.board;
		let step: Step;
		if (operation.type === 'convert') {
			const from = before[operation.target] as Categorical;
			const to = after[operation.target] as Categorical;
			step = { label: draft.steps.convert(operation.target, operation.kind), from, to };
			note = {
				tone: 'info',
				text: draft.feedback.converted(operation.target, operation.kind, from, to)
			};
		} else if (operation.type === 'transpose') {
			step = { label: draft.steps.transpose };
			note = { tone: 'info', text: draft.feedback.transposed };
		} else {
			const name = moodById(after.perfect!).name;
			step = { label: draft.steps.conclude(name), to: after.conclusion! };
			note = { tone: 'ok', text: draft.feedback.concluded(name, after.conclusion!) };
			selected = 'conclusion';
		}
		boards = [...boards, after];
		steps = [...steps, step];
		if (!canReach(after, goal)) {
			note = { tone: 'bad', text: draft.feedback.deadEnd, undo: true };
		}
	}

	function check() {
		const verdict = checkComplete(board, goal);
		if (verdict.ok) {
			done = true;
			selected = null;
			note = { tone: 'ok', text: draft.feedback.complete(mood.name, perfect?.name ?? '') };
		} else if (verdict.reason === 'needs-reconversion' && board.conclusion) {
			note = { tone: 'bad', text: draft.feedback.needsReconversion(board.conclusion, goal) };
		} else {
			note = { tone: 'bad', text: draft.feedback.deadEnd, undo: true };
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
		if (path === null) {
			note = { tone: 'bad', text: draft.feedback.deadEnd, undo: true };
			return;
		}
		const [first] = path;
		const text =
			first === undefined
				? draft.panel.check
				: first.type === 'convert'
					? draft.steps.convert(first.target, first.kind)
					: first.type === 'transpose'
						? draft.steps.transpose
						: draft.panel.conclude;
		note = { tone: 'info', text: draft.feedback.hint(text) };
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

	// ----- the letters of the name --------------------------------------------------

	const letters = $derived(
		decodeName(mood).map(({ letter, meaning }) => {
			if (meaning === null) return { letter, text: null, strong: false };
			switch (meaning.type) {
				case 'perfect':
					return {
						letter,
						text: draft.letters.perfect(moodById(meaning.mood).name),
						strong: true
					};
				case 'species':
					return {
						letter,
						text: draft.letters.species(meaning.of, meaning.species),
						strong: false
					};
				case 'convert':
					return {
						letter,
						text: draft.letters.convert(meaning.target, meaning.kind),
						strong: true
					};
				case 'transpose':
					return { letter, text: draft.letters.transpose, strong: true };
				case 'absurdum':
					return { letter, text: draft.letters.absurdum, strong: true };
			}
		})
	);

	// ----- the static sketch of ad absurdum (Baroco) --------------------------------

	const baroco = syllogismOf(moodById('baroco'));
	const barbara = {
		major: baroco.major,
		minor: categorical('A', 'S', 'P'),
		conclusion: categorical('A', 'S', 'M')
	};
	const ABSURDUM_STEPS = [
		'Negar la conclusión',
		'La premisa que se refuta',
		'Armar el Barbara',
		'La contradicción'
	];
</script>

<svelte:head>
	<title>Boceto · {draft.title} · {es.app.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- prettier-ignore -->
{#snippet prop(p: Categorical)}<span class="q">{WORDS[p.species].quantifier}</span><span class="t t-{p.subject}">{p.subject}</span><span class="c">{WORDS[p.species].copula}</span><span class="t t-{p.predicate}">{p.predicate}</span>{/snippet}

<!-- prettier-ignore -->
{#snippet inline(p: Categorical)}<span class="inline">{WORDS[p.species].quantifier} <span class="t t-{p.subject}">{p.subject}</span> {WORDS[p.species].copula} <span class="t t-{p.predicate}">{p.predicate}</span></span>{/snippet}

{#snippet skeleton()}
	<span class="skeleton" aria-hidden="true">
		<span class="cell t t-M">M</span><span class="cell hole"></span>
		<span class="cell hole"></span><span class="cell t t-M">M</span>
	</span>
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
		<a class="eyebrow back" href={resolve('/reduccion')}>{draft.back}</a>
		<h1>{draft.title}</h1>
		<p class="lead">{draft.instructions}</p>
	</header>

	<div class="board">
		<!-- The original syllogism: printed, not touched. -->
		<section class="original">
			<header class="card-head">
				<p class="eyebrow">{draft.original}</p>
				<p class="card-title">
					<span class="mood-name">{mood.name}</span>
					<span class="figure">{draft.figure(mood.figure)}</span>
				</p>
			</header>
			<div class="syllogism">
				{#each ROLES as role (role)}
					{#if role === 'conclusion'}<div class="rule"></div>{/if}
					<div class="row">
						<span class="role">{draft.role[role]}</span>
						{@render prop(syllogism[role])}
					</div>
				{/each}
			</div>
			<p class="legend">
				{#each TERMS as term (term)}
					<span><span class="t t-{term}">{term}</span> {draft.terms[term]}</span>
				{/each}
			</p>
			<details class="letters">
				<summary>{draft.help.letters}</summary>
				<p class="spelled" aria-hidden="true">
					{#each letters as l, i (i)}<span class:strong={l.strong} class:mute={l.text === null}>
							{l.letter}
						</span>{/each}
				</p>
				<ul>
					{#each letters as l, i (i)}
						{#if l.text}
							<li><span class="letter" class:strong={l.strong}>{l.letter}</span> {l.text}</li>
						{/if}
					{/each}
				</ul>
			</details>
		</section>

		<!-- The working copy. -->
		<section class="working" class:done>
			<header class="card-head">
				<p class="eyebrow">{draft.working}</p>
				{#if perfect}
					<p class="card-title">
						<span class="mood-name">{perfect.name}</span>
						<span class="figure">{draft.figure(1)}</span>
						{#if done}<span class="mark" aria-hidden="true">✓</span>{/if}
					</p>
				{:else}
					<p class="card-title goal">
						<span>{draft.goal}</span>
						{@render skeleton()}
					</p>
				{/if}
			</header>
			<div class="syllogism">
				{#each ROLES as role (role)}
					{@const p = board[role]}
					{#if role === 'conclusion'}<div class="rule"></div>{/if}
					{#if p === null}
						<div class="row empty">
							<span class="role">{draft.role[role]}</span>
							<span class="pending">{draft.noConclusion}</span>
						</div>
					{:else}
						{@const moved = role === 'conclusion' && reconverted}
						{#if moved && drawn}
							<div class="row">
								<span class="role">{draft.role.conclusion}</span>
								{@render prop(drawn)}
							</div>
							<div class="arrow">
								<span class="shaft" aria-hidden="true">↓</span>
								{#if reconversion}<span class="how">{draft.kind[reconversion]}</span>{/if}
							</div>
						{/if}
						{#key `${p.species}${p.subject}${p.predicate}`}
							<button
								type="button"
								class="row tile"
								class:moved
								class:changed={steps.length > 0}
								aria-pressed={selected === role}
								disabled={done || (settled && role !== 'conclusion')}
								onclick={() => (selected = selected === role ? null : role)}
							>
								{#if moved}
									<span class="over">{draft.reconverted}</span>
									<span></span>
								{:else}
									<span class="role">{draft.role[role]}</span>
								{/if}
								{@render prop(p)}
							</button>
						{/key}
					{/if}
				{/each}
			</div>
		</section>

		<!-- The comment on the last operation. -->
		<div class="feedback {note?.tone ?? 'idle'}" aria-live="polite">
			{#if note}
				<span class="mark" aria-hidden="true">
					{note.tone === 'ok' ? '✓' : note.tone === 'bad' ? '✕' : '→'}
				</span>
				<p>
					{note.text}
					{#if note.undo}
						<button type="button" class="link" onclick={undo}>{draft.steps.undo}</button>
					{/if}
				</p>
			{/if}
		</div>

		<!-- The operations. -->
		<section class="panel">
			{#if done}
				<button type="button" class="primary" onclick={() => reset()}>{draft.panel.next}</button>
			{:else}
				<div class="group">
					<p class="eyebrow">
						{selected ? draft.panel.convert(selected) : draft.panel.convert('major').split(' ')[0]}
					</p>
					{#if selected}
						<div class="buttons">
							{#each KINDS as kind (kind)}
								<button
									type="button"
									class="secondary"
									onclick={() => act({ type: 'convert', target: selected!, kind })}
								>
									{draft.panel[kind]}
								</button>
							{/each}
						</div>
					{:else}
						<p class="prompt">{draft.panel.prompt}</p>
					{/if}
				</div>
				{#if settled}
					<button type="button" class="primary" onclick={check}>{draft.panel.check}</button>
				{:else}
					<div class="group">
						<p class="eyebrow">{draft.panel.premises}</p>
						<div class="buttons">
							<button type="button" class="secondary" onclick={() => act({ type: 'transpose' })}>
								<span aria-hidden="true">⇅</span>
								{draft.panel.transpose}
							</button>
							<button type="button" class="primary" onclick={() => act({ type: 'conclude' })}>
								{draft.panel.conclude}
							</button>
						</div>
					</div>
				{/if}
			{/if}
		</section>

		{#if !done}
			<p class="help">
				<button type="button" class="link" onclick={showHint}>{draft.help.hint}</button>
				<button type="button" class="link" onclick={showSolution}>{draft.help.solution}</button>
			</p>
		{/if}

		<!-- The steps taken. -->
		<section class="steps">
			<header>
				<h2>{draft.steps.heading}</h2>
				<button type="button" class="small" disabled={steps.length === 0} onclick={undo}>
					{draft.steps.undo}
				</button>
				<button type="button" class="link" disabled={steps.length === 0} onclick={() => reset()}>
					{draft.steps.restart}
				</button>
			</header>
			{#if steps.length === 0}
				<p class="none">{draft.steps.none}</p>
			{:else}
				<ol>
					{#each steps as step, i (i)}
						<li>
							<span class="label">{step.label}</span>
							{#if step.to}
								<span class="change">
									{#if step.from}{@render inline(step.from)} <span aria-hidden="true">→</span>{/if}
									{@render inline(step.to)}
								</span>
							{/if}
						</li>
					{/each}
				</ol>
			{/if}
		</section>
	</div>

	<!-- ===== Static sketch: ad absurdum ===== -->

	<aside class="mock-bar">
		<p>
			<strong>Static sketch</strong>: «Reducción ad absurdum», Baroco, at the last of its four
			steps. Nothing here responds.
		</p>
	</aside>

	<ol class="stepper">
		{#each ABSURDUM_STEPS as name, i (name)}
			<li class:past={i < 3} aria-current={i === 3 ? 'step' : undefined}>
				<span class="n">{i < 3 ? '✓' : i + 1}</span>
				{name}
			</li>
		{/each}
	</ol>

	<div class="absurdum">
		<section class="original">
			<header class="card-head">
				<p class="eyebrow">{draft.original}</p>
				<p class="card-title">
					<span class="mood-name">Baroco</span>
					<span class="figure">{draft.figure(2)}</span>
				</p>
			</header>
			<div class="syllogism">
				<div class="row">
					<span class="role">{draft.role.major}</span>
					{@render prop(baroco.major)}
					<span class="tag">concedida</span>
				</div>
				<div class="row refuted">
					<span class="role">{draft.role.minor}</span>
					{@render prop(baroco.minor)}
					<span class="tag">concedida · se refuta</span>
				</div>
				<div class="rule"></div>
				<div class="row">
					<span class="role">{draft.role.conclusion}</span>
					{@render prop(baroco.conclusion)}
					<span class="tag">se supone falsa</span>
				</div>
			</div>
		</section>

		<section class="working">
			<header class="card-head">
				<p class="eyebrow">Silogismo nuevo</p>
				<p class="card-title">
					<span class="mood-name">Barbara</span>
					<span class="figure">{draft.figure(1)}</span>
				</p>
			</header>
			<div class="syllogism">
				<div class="row">
					<span class="role">{draft.role.major}</span>
					{@render prop(barbara.major)}
					<span class="tag">premisa concedida</span>
				</div>
				<div class="row">
					<span class="role">{draft.role.minor}</span>
					{@render prop(barbara.minor)}
					<span class="tag">contradictoria de la conclusión</span>
				</div>
				<div class="rule"></div>
				<div class="row">
					<span class="role">{draft.role.conclusion}</span>
					{@render prop(barbara.conclusion)}
				</div>
			</div>
		</section>

		<section class="panel">
			<div class="group">
				<p class="eyebrow">Paso 4</p>
				<p class="question">
					El Barbara concluye «{@render inline(barbara.conclusion)}». ¿A cuál de las premisas
					concedidas contradice?
				</p>
				<div class="buttons">
					<button type="button" class="secondary">La mayor</button>
					<button type="button" class="secondary" aria-pressed="true">La menor</button>
				</div>
			</div>
		</section>

		<div class="clash">
			<p class="pair">
				<span>{@render inline(barbara.conclusion)}</span>
				<span class="versus">contradice</span>
				<span>{@render inline(baroco.minor)}</span>
			</p>
			<p>
				Absurdo: la menor se había concedido. Luego la conclusión «{@render inline(
					baroco.conclusion
				)}» no podía ser falsa.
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

	/* ----- the board ----- */

	.board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'original' 'working' 'feedback' 'panel' 'help' 'steps';
		gap: var(--space-4);
	}

	.original {
		grid-area: original;
	}
	.working {
		grid-area: working;
	}
	.feedback {
		grid-area: feedback;
	}
	.panel {
		grid-area: panel;
	}
	.help {
		grid-area: help;
	}
	.steps {
		grid-area: steps;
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

	/* ----- a syllogism: role, quantifier, subject, copula, predicate in columns ----- */

	.card-head {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin-bottom: var(--space-3);
	}

	.card-title {
		display: flex;
		align-items: baseline;
		gap: var(--space-3);
		min-height: 1.75rem;
	}

	.mood-name {
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: var(--leading-tight);
	}

	.figure,
	.goal {
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.goal {
		align-items: center;
	}

	/* The first figure in small: the middle as subject above, as predicate below. */
	.skeleton {
		display: inline-grid;
		grid-template-columns: repeat(2, 1rem);
		gap: 2px;
		font-size: var(--text-sm);
	}

	.cell {
		display: grid;
		place-items: center;
		height: 1rem;
		line-height: 1;
	}

	.hole {
		border: 1px solid var(--rule-strong);
		border-radius: 3px;
	}

	.syllogism {
		--role-w: 3.25rem;
		--pad: 0px;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-snug);
	}

	.row {
		display: grid;
		grid-template-columns: var(--role-w) 3.3em 1em 2.4em 1em;
		column-gap: 0.3em;
		align-items: baseline;
		padding: var(--space-1) var(--pad);
		font: inherit;
		color: var(--ink);
		text-align: left;
	}

	.role {
		font-family: var(--font-sans);
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.q {
		text-align: right;
	}

	.c {
		text-align: center;
		white-space: nowrap;
	}

	.row > .t {
		text-align: center;
	}

	/* The terms: italic, as everywhere in the course, and coloured as in its figures. */
	.t {
		font-family: var(--font-serif);
		font-style: italic;
		font-weight: 700;
	}

	.t-S {
		color: var(--term-s);
	}
	.t-M {
		color: var(--term-m);
	}
	.t-P {
		color: var(--term-p);
	}

	/* The line over the conclusion, under the proposition only. */
	.rule {
		width: calc(7.7em + 0.9em);
		margin-left: calc(var(--role-w) + 0.3em + var(--pad));
		border-top: 1.5px solid var(--ink-soft);
	}

	/* The original: printed on the page. */

	.original {
		padding: var(--space-3) var(--space-4) var(--space-4);
		border-left: 2px solid var(--rule-strong);
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-3);
		margin-top: var(--space-3);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	.letters {
		margin-top: var(--space-2);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.letters summary {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--accent);
		font-weight: 600;
		cursor: pointer;
	}

	.spelled {
		font-family: var(--font-serif);
		font-size: var(--text-xl);
		letter-spacing: 0.12em;
	}

	.spelled .mute {
		color: var(--ink-faint);
	}

	.strong {
		color: var(--accent);
		font-weight: 700;
	}

	.letters ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin: var(--space-2) 0 0;
		padding: 0;
		list-style: none;
	}

	.letter {
		display: inline-block;
		width: 1.25em;
		font-family: var(--font-serif);
		font-size: var(--text-lg);
	}

	/* The working copy: a card whose propositions can be picked up. */

	.working {
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow);
	}

	.working .syllogism {
		--pad: var(--space-2);
		gap: var(--space-2);
	}

	/* Between tiles the line is a divider across the card. */
	.working .rule {
		width: auto;
		margin: var(--space-1) 0;
	}

	@media (min-width: 54rem) {
		.working .syllogism {
			--role-w: 3.75rem;
			--pad: var(--space-3);
			font-size: 1.625rem;
		}
	}

	.working .row {
		min-height: var(--tap);
		align-items: center;
		border: 1px solid transparent;
		border-radius: var(--radius);
	}

	.working .row > :not(.role) {
		/* Centred rows: keep the words on one baseline. */
		line-height: 1;
	}

	button.tile {
		width: 100%;
		border-color: var(--rule);
		background: var(--paper);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			border-color var(--fast) var(--ease),
			background-color var(--fast) var(--ease);
	}

	button.tile:focus-visible {
		border-radius: var(--radius);
	}

	@media (hover: hover) {
		button.tile:hover:not(:disabled) {
			border-color: var(--accent);
		}
	}

	button.tile[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	button.tile[aria-pressed='true'] .role {
		color: var(--accent-strong);
	}

	/* Settled premises stay readable; they only stop being tiles. */
	button.tile:disabled {
		border-color: transparent;
		background: transparent;
		cursor: default;
	}

	.changed {
		animation: changed 900ms var(--ease);
	}

	@keyframes changed {
		from {
			background-color: var(--accent-soft);
			border-color: var(--accent);
		}
	}

	/*
	 * A reconverted conclusion is not the conclusion of the first-figure
	 * syllogism: that one stays where it was drawn, and the new proposition
	 * hangs from it by an arrow, under its own name.
	 */
	.arrow {
		display: flex;
		align-items: center;
		gap: 0.5em;
		/* Under the subject of the conclusion drawn. */
		padding-left: calc(var(--role-w) + var(--pad) + 3.9em + 1px);
		line-height: 1;
	}

	.shaft {
		width: 1em;
		text-align: center;
		color: var(--ink-soft);
	}

	.how {
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		font-weight: 600;
		color: var(--accent-strong);
	}

	.working .row.moved {
		row-gap: var(--space-1);
		padding-block: var(--space-2);
	}

	.over {
		grid-column: 1 / -1;
		font-family: var(--font-sans);
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	button.tile[aria-pressed='true'] .over {
		color: var(--accent-strong);
	}

	.row.empty {
		border: 1px dashed var(--rule-strong);
		background: var(--surface-sunk);
	}

	.pending {
		grid-column: 2 / -1;
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	.working.done {
		border-color: var(--ok);
	}

	.working .mark {
		color: var(--ok);
		font-weight: 700;
	}

	/* ----- the feedback line ----- */

	.feedback {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		/* Room for three lines on a phone, so the panel below does not jump. */
		min-height: 4.75rem;
		padding: var(--space-3) var(--space-4);
		border-left: 3px solid var(--rule-strong);
		border-radius: var(--radius-sm);
		background: var(--surface-sunk);
		font-size: var(--text-sm);
	}

	@media (min-width: 54rem) {
		.feedback {
			min-height: 3.25rem;
		}
	}

	.feedback .mark {
		font-weight: 700;
		line-height: var(--leading-body);
		color: var(--ink-faint);
	}

	.feedback.ok {
		border-left-color: var(--ok);
		background: var(--ok-soft);
	}

	.feedback.ok .mark {
		color: var(--ok);
	}

	.feedback.bad {
		border-left-color: var(--bad);
		background: var(--bad-soft);
	}

	.feedback.bad .mark {
		color: var(--bad);
	}

	/* ----- the operations panel ----- */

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

	.prompt {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		color: var(--ink-soft);
		font-size: var(--text-sm);
	}

	.primary,
	.secondary {
		flex: 1 1 auto;
		min-height: var(--tap);
		padding: 0 var(--space-4);
		border-radius: var(--radius-pill);
		font-size: var(--text-base);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}

	.primary {
		border: 1px solid var(--accent);
		background: var(--accent);
		color: var(--on-accent);
	}

	.secondary {
		border: 1px solid var(--rule-strong);
		background: var(--surface);
		color: var(--ink);
	}

	.secondary[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.primary:focus-visible,
	.secondary:focus-visible,
	.small:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		.primary:hover {
			border-color: var(--accent-strong);
			background: var(--accent-strong);
		}

		.secondary:hover,
		.small:hover:not(:disabled) {
			border-color: var(--accent);
		}
	}

	.help {
		display: flex;
		gap: var(--space-5);
		margin-top: calc(-1 * var(--space-2));
		padding-inline: var(--space-4);
	}

	.link {
		min-height: var(--tap);
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font-size: var(--text-sm);
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--rule-strong);
		text-underline-offset: 0.2em;
		cursor: pointer;
	}

	.feedback .link {
		min-height: 0;
		margin-left: var(--space-1);
		color: inherit;
		text-decoration-color: currentColor;
	}

	.link:disabled,
	.small:disabled {
		color: var(--ink-faint);
		cursor: default;
		text-decoration: none;
	}

	/* ----- the steps ----- */

	.steps {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: 0 var(--space-4);
	}

	.steps header {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.steps h2 {
		margin-right: auto;
		font-size: var(--text-lg);
	}

	.small {
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-3);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		background: var(--surface);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
	}

	.none {
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	.steps ol {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: step;
	}

	.steps li {
		position: relative;
		display: flex;
		flex-direction: column;
		padding: 0 0 var(--space-3) var(--space-6);
		counter-increment: step;
	}

	.steps li::before {
		content: counter(step);
		position: absolute;
		left: 0;
		top: 0.1em;
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid var(--accent);
		border-radius: 50%;
		background: var(--paper);
		color: var(--accent);
		font-size: 0.75rem;
		font-weight: 700;
	}

	/* The thread that joins one step to the next. */
	.steps li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: calc(0.6875rem - 0.5px);
		top: 1.6rem;
		bottom: 0;
		border-left: 1px solid var(--rule-strong);
	}

	/* The operations are written in the accent, as in the course figure. */
	.label {
		color: var(--accent-strong);
		font-size: var(--text-sm);
		font-weight: 600;
	}

	.change,
	.inline {
		font-family: var(--font-serif);
	}

	.change {
		font-size: var(--text-base);
		color: var(--ink-soft);
	}

	/* ----- ad absurdum: the static sketch ----- */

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

	.absurdum > * {
		grid-area: auto;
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

	.absurdum .working .syllogism {
		--pad: 0px;
	}

	.absurdum .working .row {
		min-height: 0;
		align-items: baseline;
	}

	.absurdum .working .row > :not(.role) {
		line-height: inherit;
	}

	.tag {
		grid-column: 2 / -1;
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	.absurdum .row {
		row-gap: 0;
	}

	.absurdum .rule {
		margin-block: var(--space-1);
	}

	.refuted {
		margin-inline: calc(-1 * var(--space-2));
		padding-inline: var(--space-2);
		border: 1px dashed var(--open);
		border-radius: var(--radius-sm);
		background: var(--open-soft);
	}

	.refuted .tag {
		color: var(--open);
		font-weight: 600;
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

		.original {
			padding-inline: var(--space-3);
		}

		.working,
		.panel {
			padding: var(--space-3);
		}

		.steps {
			padding-inline: var(--space-1);
		}
	}
</style>
