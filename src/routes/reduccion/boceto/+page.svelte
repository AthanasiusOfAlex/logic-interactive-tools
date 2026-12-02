<script lang="ts">
	/*
	 * MOCK of the reduction board (Phase 2, M2), approved by the user as the look
	 * and the interaction of the tool. It runs on the real engine of M1 and
	 * shows the real text of M3 (src/lib/content/reduccion.ts), but it is one
	 * throwaway file: no shared components, no progress. M4 and M5 build the
	 * real thing from it and delete this folder.
	 */
	import { resolve } from '$app/paths';
	import { es, tools } from '#lib/content/es.js';
	import {
		completionText,
		hintText,
		letterText,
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
		decodeName,
		drawnConclusion,
		isReconverted,
		reconversionOf,
		shortestPath,
		startBoard,
		type Board,
		type Operation,
		type Target
	} from '#lib/logic/reduction.js';
	import {
		moodById,
		syllogismOf,
		TERMS,
		type Categorical,
		type Mood
	} from '#lib/logic/syllogism.js';

	const { words: WORDS, shared, directa, absurdum } = reduccion;
	const tool = tools.find((t) => t.id === 'reduccion')!;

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

	/** Prose cut at the terms, so that S, M and P can be set as terms: odd indices. */
	const cut = (text: string) => text.split(/(?<!\p{L})([SMP])(?!\p{L})/u);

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
		const step: Step = { label: stepLabel(operation, after.perfect) };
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

	// ----- the letters of the name --------------------------------------------------

	const letters = $derived(
		decodeName(mood).map(({ letter, meaning }) => ({
			letter,
			text: meaning === null ? null : letterText(meaning, mood),
			strong: meaning !== null && meaning.type !== 'species'
		}))
	);

	// ----- the static sketch of ad absurdum (Baroco) --------------------------------

	const baroco = syllogismOf(moodById('baroco'));
	const proof = absurdumOf(baroco)!;
	const barbara = proof.syllogism;
</script>

<svelte:head>
	<title>Boceto · {directa.title} · {es.app.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- prettier-ignore -->
{#snippet prop(p: Categorical)}<span class="q">{WORDS[p.species].quantifier}</span><span class="t t-{p.subject}">{p.subject}</span><span class="c">{WORDS[p.species].copula}</span><span class="t t-{p.predicate}">{p.predicate}</span>{/snippet}

<!-- prettier-ignore -->
{#snippet inline(p: Categorical)}<span class="inline">{WORDS[p.species].quantifier} <span class="t t-{p.subject}">{p.subject}</span> {WORDS[p.species].copula} <span class="t t-{p.predicate}">{p.predicate}</span></span>{/snippet}

<!-- prettier-ignore -->
{#snippet prose(text: string)}{#each cut(text) as part, i (i)}{#if i % 2 === 1}<span class="t t-{part}">{part}</span>{:else}{part}{/if}{/each}{/snippet}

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
		<a class="eyebrow back" href={resolve('/reduccion')}>{tool.short}</a>
		<h1>{directa.title}</h1>
		<p class="lead">{directa.instructions}</p>
	</header>

	<div class="board">
		<!-- The original syllogism: printed, not touched. -->
		<section class="original">
			<header class="card-head">
				<p class="eyebrow">{shared.original}</p>
				<p class="card-title">
					<span class="mood-name">{mood.name}</span>
					<span class="figure">{shared.figure(mood.figure)}</span>
				</p>
			</header>
			<div class="syllogism">
				{#each ROLES as role (role)}
					{#if role === 'conclusion'}<div class="rule"></div>{/if}
					<div class="row">
						<span class="role">{shared.roles[role]}</span>
						{@render prop(syllogism[role])}
					</div>
				{/each}
			</div>
			<p class="legend">
				{#each TERMS as term (term)}
					<span><span class="t t-{term}">{term}</span> {shared.terms[term]}</span>
				{/each}
			</p>
			<details class="letters">
				<summary>{directa.help.letters}</summary>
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
				<p class="eyebrow">{shared.working}</p>
				{#if perfect}
					<p class="card-title">
						<span class="mood-name">{perfect.name}</span>
						<span class="figure">{shared.figure(1)}</span>
						{#if done}<span class="mark" aria-hidden="true">✓</span>{/if}
					</p>
				{:else}
					<p class="card-title goal">
						<span>{shared.goal}</span>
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
							<span class="role">{shared.roles[role]}</span>
							<span class="pending">{shared.noConclusion}</span>
						</div>
					{:else}
						{@const moved = role === 'conclusion' && reconverted}
						{#if moved && drawn}
							<div class="row">
								<span class="role">{shared.roles.conclusion}</span>
								{@render prop(drawn)}
							</div>
							<div class="arrow">
								<span class="shaft" aria-hidden="true">↓</span>
								{#if reconversion}<span class="how">
										{shared.conversionKinds[reconversion]}
									</span>{/if}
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
									<span class="over">{shared.reconverted}</span>
									<span></span>
								{:else}
									<span class="role">{shared.roles[role]}</span>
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
					{@render prose(note.text)}
					{#if note.undo}
						<button type="button" class="link" onclick={undo}>{directa.steps.undo}</button>
					{/if}
				</p>
			{/if}
		</div>

		<!-- The operations. -->
		<section class="panel">
			{#if done}
				<button type="button" class="primary" onclick={() => reset()}>{directa.panel.next}</button>
			{:else}
				<div class="group">
					<p class="eyebrow">
						{selected ? directa.panel.convert(selected) : directa.panel.convertHeading}
					</p>
					{#if selected}
						<div class="buttons">
							{#each KINDS as kind (kind)}
								<button
									type="button"
									class="secondary"
									onclick={() => act({ type: 'convert', target: selected!, kind })}
								>
									{directa.panel[kind]}
								</button>
							{/each}
						</div>
					{:else}
						<p class="prompt">{directa.panel.prompt}</p>
					{/if}
				</div>
				{#if settled}
					<button type="button" class="primary" onclick={check}>{directa.panel.check}</button>
				{:else}
					<div class="group">
						<p class="eyebrow">{directa.panel.premises}</p>
						<div class="buttons">
							<button type="button" class="secondary" onclick={() => act({ type: 'transpose' })}>
								<span aria-hidden="true">⇅</span>
								{directa.panel.transpose}
							</button>
							<button type="button" class="primary" onclick={() => act({ type: 'conclude' })}>
								{directa.panel.conclude}
							</button>
						</div>
					</div>
				{/if}
			{/if}
		</section>

		{#if !done}
			<p class="help">
				<button type="button" class="link" onclick={showHint}>{directa.help.hint}</button>
				<button type="button" class="link" onclick={showSolution}>{directa.help.solution}</button>
			</p>
		{/if}

		<!-- The steps taken. -->
		<section class="steps">
			<header>
				<h2>{directa.steps.heading}</h2>
				<button type="button" class="small" disabled={steps.length === 0} onclick={undo}>
					{directa.steps.undo}
				</button>
				<button type="button" class="link" disabled={steps.length === 0} onclick={() => reset()}>
					{directa.steps.restart}
				</button>
			</header>
			{#if steps.length === 0}
				<p class="none">{directa.steps.none}</p>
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
		{#each absurdum.stepNames as name, i (name)}
			<li class:past={i < 3} aria-current={i === 3 ? 'step' : undefined}>
				<span class="n">{i < 3 ? '✓' : i + 1}</span>
				{name}
			</li>
		{/each}
	</ol>

	<div class="absurdum">
		<section class="original">
			<header class="card-head">
				<p class="eyebrow">{shared.original}</p>
				<p class="card-title">
					<span class="mood-name">Baroco</span>
					<span class="figure">{shared.figure(2)}</span>
				</p>
			</header>
			<div class="syllogism">
				<div class="row">
					<span class="role">{shared.roles.major}</span>
					{@render prop(baroco.major)}
					<span class="tag">{absurdum.tags.granted}</span>
				</div>
				<div class="row refuted">
					<span class="role">{shared.roles.minor}</span>
					{@render prop(baroco.minor)}
					<span class="tag">{absurdum.tags.granted} · {absurdum.tags.refuted}</span>
				</div>
				<div class="rule"></div>
				<div class="row">
					<span class="role">{shared.roles.conclusion}</span>
					{@render prop(baroco.conclusion)}
					<span class="tag">{absurdum.tags.supposedFalse}</span>
				</div>
			</div>
		</section>

		<section class="working">
			<header class="card-head">
				<p class="eyebrow">{absurdum.newSyllogism}</p>
				<p class="card-title">
					<span class="mood-name">Barbara</span>
					<span class="figure">{shared.figure(1)}</span>
				</p>
			</header>
			<div class="syllogism">
				<div class="row">
					<span class="role">{shared.roles.major}</span>
					{@render prop(barbara.major)}
					<span class="tag">{absurdum.tags.grantedPremise}</span>
				</div>
				<div class="row">
					<span class="role">{shared.roles.minor}</span>
					{@render prop(barbara.minor)}
					<span class="tag">{absurdum.tags.supposition}</span>
				</div>
				<div class="rule"></div>
				<div class="row">
					<span class="role">{shared.roles.conclusion}</span>
					{@render prop(barbara.conclusion)}
				</div>
			</div>
		</section>

		<section class="panel">
			<div class="group">
				<p class="eyebrow">{absurdum.step(4)}</p>
				<p class="question">
					{@render prose(absurdum.contradiction.prompt(proof))}
				</p>
				<div class="buttons">
					<button type="button" class="secondary">{absurdum.premises.major}</button>
					<button type="button" class="secondary" aria-pressed="true">
						{absurdum.premises.minor}
					</button>
				</div>
			</div>
		</section>

		<div class="clash">
			<p class="pair">
				<span>{@render inline(barbara.conclusion)}</span>
				<span class="versus">{absurdum.contradicts}</span>
				<span>{@render inline(baroco.minor)}</span>
			</p>
			<p>
				{@render prose(absurdum.closing(proof))}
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
