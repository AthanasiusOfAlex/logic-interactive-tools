<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { es, cuadroModes } from '#lib/content/es.js';
	import { cuadro } from '#lib/content/cuadro.js';
	import { terminos } from '#lib/content/terminos.js';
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

	let feedbackHeading = $state<HTMLElement | null>(null);
	let checkButton = $state<HTMLButtonElement | null>(null);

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

	/**
	 * Hook for progress tracking, called once per exercise when it is first
	 * checked. Intentionally empty for now.
	 */
	function finish(firstAttemptCorrect: boolean) {
		void firstAttemptCorrect;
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
		newExercise();
	}

	async function choose(piece: Partial<Build>) {
		const s = selected;
		if (!s || !editable(s)) return;
		const wasFormed = isFormed(answers[s]);
		answers[s] = { ...answers[s], ...piece };
		if (!wasFormed && isFormed(answers[s])) {
			selected = firstIncomplete(s);
			if (selected === null) {
				await tick();
				checkButton?.focus();
			}
		}
	}

	async function check() {
		if (!exercise || !allComplete) return;
		verdicts = checkBuild(exercise, answers);
		phase = 'checked';
		selected = null;
		if (!finished) {
			finished = true;
			finish(allCorrect(verdicts));
		}
		await tick();
		feedbackHeading?.focus();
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
		await tick();
		feedbackHeading?.focus();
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

	function feedbackText(target: Species, verdict: BuildVerdict): string {
		if (!given) return '';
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
	<header class="intro">
		<a class="eyebrow back" href={resolve('/cuadro')}>{es.cuadro.heading}</a>
		<h1>{mode.title}</h1>
		<p class="lead">{cuadro.build.instructions}</p>
		<div class="segmented" role="group" aria-label={cuadro.ui.termsLabel}>
			<button
				type="button"
				aria-pressed={termsMode === 'concrete'}
				onclick={() => setTermsMode('concrete')}
			>
				{cuadro.actions.concreteTerms}
			</button>
			<button
				type="button"
				aria-pressed={termsMode === 'abstract'}
				onclick={() => setTermsMode('abstract')}
			>
				{cuadro.actions.abstractTerms}
			</button>
		</div>
	</header>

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
		<section class="panel" class:pending={!exercise}>
			{#if exercise && selected}
				<h2 class="panel-heading" aria-live="polite">
					<span class="badge" aria-hidden="true">{selected}</span>
					<span>{cuadro.ui.forming(selected)}</span>
				</h2>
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
				{#if nonCanonical}
					<p class="note">{cuadro.build.nonCanonical}</p>
				{/if}
			{:else if exercise}
				<p class="prompt">{cuadro.ui.allFormed}</p>
			{/if}
		</section>
	{/if}

	<div class="feedback" class:idle={phase === 'building'} aria-live="polite">
		{#if exercise && given && phase !== 'building'}
			<h2 class="feedback-heading" tabindex="-1" bind:this={feedbackHeading}>
				{cuadro.ui.feedbackHeading}
			</h2>
			{#if phase === 'solution'}
				<p class="note">{cuadro.ui.solutionShown}</p>
			{/if}
			<ul>
				{#each targets as target (target)}
					{@const verdict = verdicts[target]}
					{@const ok = phase === 'solution' || verdict?.status === 'correct'}
					<li class:ok class:bad={!ok} class:shown={phase === 'solution'}>
						<span class="badge" aria-hidden="true">{target}</span>
						<span class="mark" aria-hidden="true">{ok ? '✓' : '✕'}</span>
						<p>
							{#if phase === 'solution'}
								{cuadro.ui.solutionItem(target, given)}
							{:else if verdict}
								{feedbackText(target, verdict)}
							{/if}
						</p>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<div class="actions">
		{#if phase === 'building'}
			<button
				type="button"
				class="primary"
				bind:this={checkButton}
				disabled={!allComplete}
				onclick={check}
			>
				{cuadro.actions.check}
			</button>
		{:else if allRight || phase === 'solution'}
			<button type="button" class="primary" onclick={next}>{cuadro.actions.next}</button>
		{:else}
			<button type="button" class="primary" onclick={retry}>{cuadro.actions.retry}</button>
			<button type="button" class="secondary" onclick={showSolution}>
				{cuadro.actions.solution}
			</button>
		{/if}
	</div>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		max-width: 44rem;
		margin-inline: auto;
	}

	/* Heading */

	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.back {
		text-decoration: none;
	}

	.back:hover {
		color: var(--accent);
	}

	.lead {
		max-width: var(--measure);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	.segmented {
		display: inline-flex;
		margin-top: var(--space-2);
		padding: 3px;
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.segmented button {
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-4);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--ink-soft);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.segmented button[aria-pressed='true'] {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.segmented button:focus-visible {
		border-radius: var(--radius-pill);
	}

	/* Builder panel */

	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		padding: var(--space-5);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.panel.pending {
		min-height: 14rem;
	}

	.panel-heading {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		font-size: var(--text-lg);
	}

	.badge {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		background: var(--paper);
		color: var(--accent);
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		line-height: 1;
	}

	.note {
		padding-left: var(--space-3);
		border-left: 2px solid var(--rule-strong);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	.prompt {
		color: var(--ink-soft);
	}

	/* Feedback */

	/* Out of the flow while empty, so it adds no gap, but still a live region. */
	.feedback.idle {
		position: absolute;
	}

	.feedback {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.feedback-heading {
		font-size: var(--text-xl);
	}

	.feedback-heading:focus-visible {
		border-radius: var(--radius-sm);
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: auto auto 1fr;
		align-items: start;
		gap: var(--space-2) var(--space-3);
		padding: var(--space-3) var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-left-width: 3px;
		border-radius: var(--radius);
	}

	li .mark {
		align-self: center;
		font-weight: 700;
		line-height: 1;
	}

	li p {
		align-self: center;
	}

	li.ok {
		border-left-color: var(--ok);
	}

	li.ok .badge,
	li.ok .mark {
		border-color: var(--ok);
		color: var(--ok);
	}

	li.bad {
		border-left-color: var(--bad);
	}

	li.bad .badge,
	li.bad .mark {
		border-color: var(--bad);
		color: var(--bad);
	}

	/* The solution was shown, not found: no tick, neutral marks. */
	li.shown {
		grid-template-columns: auto 1fr;
		border-left-color: var(--rule-strong);
	}

	li.shown .mark {
		display: none;
	}

	li.shown .badge {
		border-color: var(--rule-strong);
		color: var(--ink);
	}

	/* Actions */

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.primary,
	.secondary {
		min-height: var(--tap);
		padding: 0 var(--space-5);
		border-radius: var(--radius-pill);
		font-size: var(--text-base);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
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

	.primary:focus-visible,
	.secondary:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		.primary:hover:not(:disabled) {
			border-color: var(--accent-strong);
			background: var(--accent-strong);
		}

		.secondary:hover {
			border-color: var(--accent);
		}
	}

	.primary:disabled {
		border-color: var(--rule-strong);
		background: var(--surface-sunk);
		color: var(--ink-faint);
		cursor: not-allowed;
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-4);
		}

		.actions > button {
			flex: 1 1 auto;
		}
	}
</style>
