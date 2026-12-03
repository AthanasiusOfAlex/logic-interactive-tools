<script lang="ts">
	/*
	 * The mock of the resolution of syllogisms (M2): the look and the flow of
	 * the guided mode and of the free mode, on the real engine, with the
	 * wording of the tool (content/resolucion.ts). Throwaway: it was approved
	 * by the user, and the components and pages are built from it.
	 */
	import { onMount, tick } from 'svelte';
	import { es, tools } from '#lib/content/es.js';
	import { reduccion, sentence } from '#lib/content/reduccion.js';
	import { ternas } from '#lib/content/ternas.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		drawSetting,
		exerciseFor,
		generateResolution,
		type ResolutionExercise
	} from '#lib/logic/exercises/resolucion.js';
	import {
		COPULA_CHOICES,
		QUANTIFIER_CHOICES,
		classifyBuild,
		type Build,
		type CopulaChoice,
		type QuantifierChoice
	} from '#lib/logic/render.js';
	import {
		CONDITIONS,
		PAIRS,
		diagnose,
		pairById,
		resolvePair,
		takenAs,
		type Answer,
		type ConditionId,
		type Verdict
	} from '#lib/logic/resolution.js';
	import {
		FIGURES,
		TERMS,
		categorical,
		type Categorical,
		type Place,
		type TermId
	} from '#lib/logic/syllogism.js';
	import ActionButton from '#lib/components/ActionButton.svelte';
	import BoardHelp from '#lib/components/BoardHelp.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import PieceChoice from '#lib/components/PieceChoice.svelte';
	import QuestionPanel from '#lib/components/QuestionPanel.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import TermProse from '#lib/components/TermProse.svelte';
	import {
		conditionDetail,
		guidedClosing,
		hintTexts,
		marks as markTexts,
		questionsFor,
		resolucion,
		solutionSteps,
		verdictText,
		type QuestionId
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

	/** The question of the guided mode that settles each condition. */
	const QUESTION_OF = {
		negatives: 'negatives',
		particulars: 'particulars',
		middle: 'middleTaken',
		extremes: 'extremes'
	} as const satisfies Record<ConditionId, QuestionId>;

	let rng: Rng | null = null;

	let view = $state<View>('guiada');
	let exercise = $state.raw<ResolutionExercise | null>(null);
	let note = $state.raw<Note | null>(null);

	// The guided mode: how many questions have been answered, and the wrong tries at this one.
	let answered = $state(0);
	let tried = $state.raw<string[]>([]);

	// The free mode: the conclusion being built, or «none» with its reason.
	let build = $state.raw<Build>({ quantifier: null, copula: null });
	let subject = $state<TermId | null>(null);
	let predicate = $state<TermId | null>(null);
	let none = $state(false);
	let reason = $state<ConditionId | null>(null);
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

	/** The terms the student has identified: the others are written without their colour. */
	const known = $derived.by<readonly TermId[]>(() => {
		if (!r) return [];
		if (view === 'resolver') return freeDone ? TERMS : [];
		if (answeredIds.includes('subject')) return TERMS;
		return answeredIds.includes('middle') ? [r.middle] : [];
	});

	setLexicon(
		() => lex,
		() => known
	);

	/** The terms whose marks («univ.», «part.») are shown. */
	const marked = $derived.by<readonly TermId[]>(() => {
		if (!r) return [];
		if (finished) return TERMS;
		if (view === 'resolver') return [];
		const terms: TermId[] = [];
		if (answeredIds.includes('middleTaken')) terms.push(r.middle);
		if (answeredIds.includes('extremes')) terms.push(r.majorTerm);
		if (answeredIds.includes('quantity')) terms.push(r.minorTerm);
		return terms;
	});

	function marksOf(p: Categorical) {
		const out: Partial<Record<Place, (typeof markTexts)['universal' | 'particular']>> = {};
		for (const place of ['subject', 'predicate'] as const) {
			if (marked.includes(p[place])) out[place] = markTexts[takenAs(p, p[place])];
		}
		return out;
	}

	function conditionState(id: ConditionId): 'pending' | 'met' | 'failed' {
		if (!r) return 'pending';
		const settled = r.conditions[id].met ? 'met' : 'failed';
		if (view === 'resolver') return freeDone ? settled : 'pending';
		if (answeredIds.includes(QUESTION_OF[id])) return settled;
		// Without a negative premise the fourth condition needs no question.
		if (id === 'extremes' && !r.conditions.extremes.needed && r.conditions.middle.met) {
			return answeredIds.includes('middleTaken') ? 'met' : 'pending';
		}
		return 'pending';
	}

	/** The conclusion the student has built, when it is one of the four species. */
	const built = $derived.by<Categorical | null>(() => {
		const species = classifyBuild(build);
		if (subject === null || predicate === null) return null;
		if (species === 'incomplete' || species === 'non-canonical') return null;
		return categorical(species, subject, predicate);
	});

	/** What the conclusion row of the card shows. */
	const shownConclusion = $derived.by<Categorical | null>(() => {
		if (!r) return null;
		if (view === 'guiada') return guidedDone ? r.conclusion : null;
		if (solutionShown) return r.conclusion;
		return none ? null : built;
	});

	const noConclusionShown = $derived(
		r !== null &&
			((view === 'guiada' && guidedDone && r.conclusion === null) ||
				(view === 'resolver' && (solutionShown ? r.conclusion === null : none)))
	);

	const concluded = $derived(finished && r !== null && r.conclusion !== null);
	const success = $derived(view === 'guiada' ? guidedDone : verdict?.kind === 'correct');

	const canCheck = $derived(
		none
			? reason !== null
			: subject !== null && predicate !== null && classifyBuild(build) !== 'incomplete'
	);

	/** The sentence in the panel while it is being built. */
	const preview = $derived.by(() => {
		if (!lex) return '';
		if (built) return sentence(built, lex);
		return [
			build.quantifier ? builder.quantifiers[build.quantifier] : builder.blank,
			subject ? lex.terms[subject].sg : builder.blank,
			build.copula ? builder.copulas[build.copula] : builder.blank,
			predicate ? lex.terms[predicate].sg : builder.blank
		].join(' ');
	});

	const nouns = $derived(
		lex
			? TERMS.map((term) => ({ value: term, text: lex.terms[term].sg })).sort((a, b) =>
					a.text.localeCompare(b.text, 'es')
				)
			: []
	);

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
		build = { quantifier: null, copula: null };
		subject = null;
		predicate = null;
		none = false;
		reason = null;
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

	function pickSubject(value: string) {
		subject = value as TermId;
		if (predicate === subject) predicate = null;
	}

	function pickPredicate(value: string) {
		predicate = value as TermId;
		if (subject === predicate) subject = null;
	}

	function toggleNone() {
		none = !none;
		reason = null;
		note = null;
	}

	/** Answers that follow, though they are not the conclusion, are commented without red. */
	function toneOf(v: Verdict): Note['tone'] {
		if (v.kind === 'correct') return 'ok';
		if (v.kind === 'weakened' || v.kind === 'reversed-follows') return 'info';
		if (v.kind === 'extremes-reversed' && v.follows !== 'no') return 'info';
		return 'bad';
	}

	function check() {
		if (!r || !lex || !canCheck) return;
		let answer: Answer;
		if (none) {
			if (reason === null) return;
			answer = { kind: 'none', reason };
		} else {
			const species = classifyBuild(build);
			if (species === 'incomplete' || subject === null || predicate === null) return;
			if (species === 'non-canonical') {
				note = { tone: 'bad', text: builder.nonCanonical };
				return;
			}
			answer = { kind: 'conclusion', proposition: categorical(species, subject, predicate) };
		}
		const result = diagnose(answer, r);
		verdict = result;
		note = { tone: toneOf(result), text: verdictText(result, answer, r, lex) };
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

{#snippet conditionList()}
	{#if r && lex}
		<section class="conditions" data-part="conditions">
			<p class="eyebrow">{common.conditions.heading}</p>
			<ol>
				{#each CONDITIONS as id, i (id)}
					{@const state = conditionState(id)}
					<li data-state={state}>
						<span class="n" aria-hidden="true">{state === 'met' ? '✓' : i + 1}</span>
						<span class="what">
							<span class="label">{common.conditions.labels[id]}</span>
							{#if state !== 'pending'}
								<span class="detail"><TermProse text={conditionDetail(id, r, lex)} /></span>
							{/if}
						</span>
						<span class="status">{common.conditions[state]}</span>
					</li>
				{/each}
			</ol>
		</section>
	{/if}
{/snippet}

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
			<SyllogismCard
				variant="card"
				eyebrow={concluded ? common.card.syllogism : common.card.premises}
				name={concluded ? r.mood?.name : undefined}
				figure={concluded ? shared.figure(r.figure) : undefined}
				done={success && concluded}
				data-part="card"
			>
				<Syllogism size="board" tagged>
					<SyllogismRow
						label={shared.roles.major}
						proposition={r.major}
						marks={marksOf(r.major)}
						data-row="major"
					/>
					<SyllogismRow
						label={shared.roles.minor}
						proposition={r.minor}
						marks={marksOf(r.minor)}
						data-row="minor"
					/>
					<SyllogismRow
						label={shared.roles.conclusion}
						proposition={shownConclusion}
						placeholder={noConclusionShown ? common.card.none : common.card.pending}
						ruled
						data-row="conclusion"
					/>
				</Syllogism>
				<TermLegend />
				{#if marked.length > 0}
					<p class="key">{common.card.marksKey}</p>
				{/if}
			</SyllogismCard>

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
						<section class="panel" data-part="panel">
							<p><TermProse text={guidedClosing(r, lex)} /></p>
							<div class="buttons">
								<ActionButton variant="primary" id={nextId} onclick={next}>
									{common.next}
								</ActionButton>
								<ActionButton variant="link" onclick={reset}>{common.restart}</ActionButton>
							</div>
						</section>
					{/if}
				{:else if freeDone}
					<section class="panel" data-part="panel">
						{#if solutionShown}
							<p class="eyebrow">{builder.solutionHeading}</p>
							<ol class="solution">
								{#each solutionSteps(r, lex) as step, i (i)}
									<li><TermProse text={step} /></li>
								{/each}
							</ol>
						{/if}
						<div class="buttons">
							<ActionButton variant="primary" id={nextId} onclick={next}>
								{common.next}
							</ActionButton>
						</div>
					</section>
				{:else}
					<section class="panel" data-part="panel">
						<p class="eyebrow">{builder.heading}</p>
						{#if none}
							<p class="preview quiet">{builder.none}</p>
							<p class="question" id="boceto-why">{builder.why}</p>
							<div class="reasons" role="radiogroup" aria-labelledby="boceto-why">
								{#each CONDITIONS as id (id)}
									<button
										type="button"
										role="radio"
										class="reason"
										aria-checked={reason === id}
										onclick={() => (reason = id)}
									>
										{common.conditions.faults[id]}
									</button>
								{/each}
							</div>
						{:else}
							<p class="preview" class:quiet={!built}>{preview}</p>
							<div class="pieces">
								<PieceChoice
									label={builder.quantifier}
									options={QUANTIFIER_CHOICES.map((value) => ({
										value,
										text: builder.quantifiers[value]
									}))}
									value={build.quantifier}
									onchange={(value) =>
										(build = { ...build, quantifier: value as QuantifierChoice })}
								/>
								<PieceChoice
									label={builder.subject}
									options={nouns}
									value={subject}
									onchange={pickSubject}
								/>
								<PieceChoice
									label={builder.copula}
									options={COPULA_CHOICES.map((value) => ({
										value,
										text: builder.copulas[value]
									}))}
									value={build.copula}
									onchange={(value) => (build = { ...build, copula: value as CopulaChoice })}
								/>
								<PieceChoice
									label={builder.predicate}
									options={nouns}
									value={predicate}
									onchange={pickPredicate}
								/>
							</div>
						{/if}
						<div class="buttons">
							<ActionButton variant="primary" disabled={!canCheck} onclick={check}>
								{builder.check}
							</ActionButton>
							<ActionButton variant="secondary" onclick={toggleNone}>
								{none ? builder.back : builder.none}
							</ActionButton>
						</div>
					</section>
					<BoardHelp onhint={hint} onsolution={showSolution} data-part="help" />
				{/if}
			</div>

			{#if view === 'guiada' ? answeredIds.includes('subject') : freeDone}
				{@render conditionList()}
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

		.conditions {
			grid-area: list;
		}
	}

	/* What the small marks under the terms stand for. */
	.key {
		margin-top: var(--space-2);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	/* ----- the panel of the free mode, and of an exercise that is over ----- */

	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.preview {
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-snug);
	}

	.preview.quiet {
		color: var(--ink-faint);
	}

	.pieces {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	.question {
		font-size: var(--text-base);
	}

	.reasons {
		display: grid;
		gap: var(--space-2);
	}

	.reason {
		min-height: var(--tap);
		padding: var(--space-2) var(--space-3);
		font: inherit;
		font-size: var(--text-sm);
		text-align: left;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.reason[aria-checked='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-weight: 600;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
	}

	.solution {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--text-sm);
	}

	/* ----- the four conditions ----- */

	.conditions {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
	}

	.conditions ol {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--rule);
	}

	.conditions li {
		display: grid;
		grid-template-columns: 1.375rem minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: baseline;
		padding: var(--space-2) var(--space-2);
		border-bottom: 1px solid var(--rule);
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	.conditions .n {
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		font-size: var(--text-xs);
		font-weight: 600;
	}

	.what {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	.detail {
		font-size: var(--text-xs);
		color: var(--ink-soft);
	}

	.status {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.conditions li[data-state='met'] {
		color: var(--ink);
	}

	.conditions li[data-state='met'] .n {
		color: var(--on-accent);
		background: var(--ink);
		border-color: var(--ink);
	}

	/* A condition that fails is a finding, not a wrong answer: the «open» colour, never red. */
	.conditions li[data-state='failed'] {
		color: var(--open);
		background: var(--open-soft);
		border: 1px dashed var(--open);
		border-radius: var(--radius-sm);
	}

	.conditions li[data-state='failed'] .label,
	.conditions li[data-state='failed'] .detail {
		color: var(--ink);
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-3);
		}
	}
</style>
