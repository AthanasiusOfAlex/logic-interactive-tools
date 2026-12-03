<script lang="ts">
	/*
	 * «Reducción ad absurdum»: the student proves Baroco or Bocardo ad absurdum
	 * in four guided steps, one question at a time, while the new syllogism is
	 * built in sight.
	 */
	import { onMount, tick } from 'svelte';
	import { es, tools } from '#lib/content/es.js';
	import { reduccion } from '#lib/content/reduccion.js';
	import { absurdumOf, type Absurdum } from '#lib/logic/absurdum.js';
	import { ternas } from '#lib/content/ternas.js';
	import { mulberry32, type Rng } from '#lib/logic/exercises/random.js';
	import {
		caseKeyOf,
		caseKeysFor,
		drawTriple,
		generateReduction,
		moodsFor,
		pendingMoods,
		termsModeFor,
		type TermsMode
	} from '#lib/logic/exercises/reduccion.js';
	import type { Species } from '#lib/logic/proposition.js';
	import type { Premise } from '#lib/logic/reduction.js';
	import {
		categorical,
		sameProposition,
		syllogismOf,
		type Categorical,
		type Mood
	} from '#lib/logic/syllogism.js';
	import type { TermTriple } from '#lib/logic/triples.js';
	import { progress } from '#lib/stores/progress.svelte.js';
	import ActionButton from '#lib/components/ActionButton.svelte';
	import Contradiction from '#lib/components/Contradiction.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import { setLexicon } from '#lib/components/lexicon.js';
	import MoodLetters from '#lib/components/MoodLetters.svelte';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import QuestionPanel from '#lib/components/QuestionPanel.svelte';
	import Stepper from '#lib/components/Stepper.svelte';
	import Syllogism from '#lib/components/Syllogism.svelte';
	import SyllogismCard from '#lib/components/SyllogismCard.svelte';
	import SyllogismRow from '#lib/components/SyllogismRow.svelte';
	import TermLegend from '#lib/components/TermLegend.svelte';
	import TermProse from '#lib/components/TermProse.svelte';
	import TermsSwitch from '#lib/components/TermsSwitch.svelte';

	const { shared, absurdum } = reduccion;
	const { tags } = absurdum;
	const tool = tools.find((t) => t.id === 'reduccion')!;

	/** The steps: 0–3 is the question being asked, 4 is the proof complete. */
	const DONE = absurdum.stepNames.length;
	const SPECIES: readonly Species[] = ['A', 'E', 'I', 'O'];
	const PREMISES: readonly Premise[] = ['major', 'minor'];

	const originalId = 'absurdum-original';
	const originalHeadId = 'absurdum-original-head';
	const questionId = 'absurdum-question';
	const nextId = 'absurdum-next';

	interface Note {
		tone: 'ok' | 'bad';
		text: string;
	}

	/** An answer, as QuestionPanel takes it. */
	interface Option {
		id: string;
		label?: string;
		proposition?: Categorical;
		tried?: boolean;
	}

	/** The proof of a mood; Baroco and Bocardo always have one. */
	function proofOf(mood: Mood): Absurdum {
		const proof = absurdumOf(syllogismOf(mood));
		if (proof === null) throw new Error(`${mood.name} has no reduction ad absurdum`);
		return proof;
	}

	/** A copy of the items in an order drawn with `rng` (Fisher–Yates). */
	function shuffled<T>(items: readonly T[], rng: Rng): T[] {
		const out = [...items];
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(rng() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		return out;
	}

	let rng: Rng | null = null;

	let mood = $state.raw<Mood | null>(null);
	/** The concrete terms of the exercise; null when they are S, M and P. */
	let triple = $state.raw<TermTriple | null>(null);
	let proof = $state.raw<Absurdum | null>(null);
	/** The four propositions of step 1, in the order drawn for this exercise. */
	let candidates = $state.raw<Categorical[]>([]);
	let step = $state(0);
	/** The options of the current question already answered wrongly. */
	let tried = $state.raw<string[]>([]);
	let note = $state.raw<Note | null>(null);
	/** A question has been answered since the start or the last restart. */
	let answered = $state(false);

	/** No wrong answer in this exercise so far. */
	let clean = true;
	/** The exercise has been recorded in the progress. */
	let recorded = false;

	const done = $derived(step === DONE);

	setLexicon(() => triple);

	/** The terms of the exercise on screen. */
	const termsMode = $derived<TermsMode>(triple ? 'concrete' : 'abstract');

	/** Under the switch, while the terms are left to the app. */
	const termsNote = $derived.by(() => {
		if (progress.data.settings.reduccionTerms !== 'auto') return undefined;
		const total = moodsFor('absurdum').length;
		const doneMoods =
			total - pendingMoods('absurdum', progress.statsFor('absurdum'), 'abstract').length;
		return doneMoods === total
			? shared.termsSwitch.reached(total)
			: shared.termsSwitch.pending(doneMoods, total);
	});

	/** The tag of a premise of the new syllogism, by where it comes from. */
	function newTag(a: Absurdum, premise: Premise): string {
		return a.suppositionAs === premise ? tags.supposition : tags.grantedPremise;
	}

	/** The id of the option of step 3 that is the major of the new syllogism. */
	function majorOption(a: Absurdum): string {
		return a.suppositionAs === 'major' ? 'supposition' : 'kept';
	}

	/** The question being asked, with its answers. */
	const question = $derived.by(() => {
		const a = proof;
		const lex = triple;
		if (!a || done) return null;
		const mark = (options: Option[]) => options.map((o) => ({ ...o, tried: tried.includes(o.id) }));
		const premises = () => PREMISES.map((p) => ({ id: p, label: absurdum.premises[p] }));
		switch (step) {
			case 0:
				return {
					text: absurdum.negate.prompt(a.original.conclusion, lex),
					options: mark(candidates.map((p) => ({ id: p.species, proposition: p })))
				};
			case 1:
				return { text: absurdum.refute.prompt(a, lex), options: mark(premises()) };
			case 2:
				return {
					text: absurdum.place.prompt,
					options: mark([
						{ id: 'supposition', proposition: a.supposition },
						{ id: 'kept', proposition: a.original[a.kept] }
					])
				};
			default:
				return { text: absurdum.contradiction.prompt(a, lex), options: mark(premises()) };
		}
	});

	/** Moves focus once the page has been updated. */
	function focusById(id: string) {
		void tick().then(() => document.getElementById(id)?.focus());
	}

	/** Back to step 1 of the same exercise. */
	function restart() {
		step = 0;
		tried = [];
		note = null;
		answered = false;
	}

	/** A fresh exercise with the given mood and terms. */
	function start(next: Mood, terms: TermTriple | null) {
		if (!rng) return;
		const a = proofOf(next);
		const { subject, predicate } = a.original.conclusion;
		mood = next;
		triple = terms;
		proof = a;
		candidates = shuffled(
			SPECIES.map((s) => categorical(s, subject, predicate)),
			rng
		);
		clean = true;
		recorded = false;
		restart();
	}

	function generate() {
		if (!rng) return;
		const stats = progress.statsFor('absurdum');
		const mode = termsModeFor(progress.data.settings.reduccionTerms, 'absurdum', stats);
		const exercise = generateReduction('absurdum', {
			rng,
			weights: progress.weightsFor('absurdum', caseKeysFor('absurdum', mode)),
			previous: mood ? { mood: mood.id, triple: triple?.id } : undefined,
			bank: mode === 'concrete' ? ternas : undefined,
			pending: pendingMoods('absurdum', stats, mode).map((m) => m.id)
		});
		start(exercise.mood, exercise.triple);
	}

	/** The student chooses the terms: the same mood starts afresh with them if they differ. */
	function chooseTerms(mode: TermsMode) {
		progress.setReduccionTerms(mode);
		if (!mood || !rng || mode === termsMode) return;
		start(mood, mode === 'concrete' ? drawTriple(mood, ternas, rng, triple?.id) : null);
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

	/** Whether `id` answers the current question, and what the feedback line says. */
	function verdict(a: Absurdum, id: string): Note {
		const lex = triple;
		switch (step) {
			case 0: {
				const chosen = candidates.find((p) => p.species === id);
				if (!chosen) throw new Error(`No proposition ${id}`);
				return sameProposition(chosen, a.supposition)
					? { tone: 'ok', text: absurdum.negate.right(a, lex) }
					: { tone: 'bad', text: absurdum.negate.wrong(chosen, a, lex) };
			}
			case 1:
				return id === a.refuted
					? { tone: 'ok', text: absurdum.refute.right(a, lex) }
					: { tone: 'bad', text: absurdum.refute.wrong(id as Premise, a, lex) };
			case 2:
				return id === majorOption(a)
					? { tone: 'ok', text: absurdum.place.right(a, lex) }
					: { tone: 'bad', text: absurdum.place.wrong(a, lex) };
			default:
				return id === a.refuted
					? { tone: 'ok', text: absurdum.contradiction.right(a, lex) }
					: { tone: 'bad', text: absurdum.contradiction.wrong(id as Premise, a, lex) };
		}
	}

	function choose(id: string) {
		if (!proof || !mood || done || tried.includes(id)) return;
		answered = true;
		note = verdict(proof, id);
		if (note.tone === 'bad') {
			// The option stays, marked as tried, and keeps the focus.
			clean = false;
			tried = [...tried, id];
			return;
		}
		tried = [];
		step += 1;
		if (step === DONE) {
			if (!recorded) {
				recorded = true;
				progress.record('absurdum', caseKeyOf(mood.id, termsMode), clean);
			}
			focusById(nextId);
		} else {
			focusById(questionId);
		}
	}

	function restartFromHelp() {
		restart();
		focusById(questionId);
	}

	function next() {
		generate();
		focusById(originalId);
	}
</script>

<svelte:head>
	<title>{absurdum.title} · {es.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ href: '/reduccion', label: tool.short }}
		title={absurdum.title}
		lead={absurdum.instructions}
	>
		{#if mood}
			<TermsSwitch mode={termsMode} onchange={chooseTerms} note={termsNote} />
		{/if}
	</PageIntro>

	{#if mood && proof}
		{@const a = proof}
		{@const refutedMarked = step >= 2}
		<Stepper steps={absurdum.stepNames} current={step} />

		<div class="board">
			<!-- The original syllogism: printed, with what is granted and what is supposed. -->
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
			>
				<Syllogism tagged>
					{#each PREMISES as premise (premise)}
						{@const refuted = refutedMarked && premise === a.refuted}
						<SyllogismRow
							label={shared.roles[premise]}
							proposition={a.original[premise]}
							tag={refuted ? `${tags.granted} · ${tags.refuted}` : tags.granted}
							marked={refuted}
							data-row={premise}
						/>
					{/each}
					<SyllogismRow
						label={shared.roles.conclusion}
						proposition={a.original.conclusion}
						tag={tags.supposedFalse}
						ruled
						data-row="conclusion"
					/>
				</Syllogism>
				<TermLegend />
				<p class="note"><TermProse text={absurdum.noDirect(mood, a)} /></p>
				<MoodLetters {mood} />
			</SyllogismCard>

			<div class="side">
				<!-- The new syllogism, built in sight. -->
				{#if step >= 1}
					<SyllogismCard
						variant="card"
						eyebrow={absurdum.newSyllogism}
						name={step >= 3 ? a.mood.name : undefined}
						figure={step >= 3 ? shared.figure(1) : undefined}
						data-part="new"
					>
						<Syllogism size="board" tagged>
							{#if step < 3}
								<SyllogismRow
									label=""
									proposition={a.supposition}
									tag={tags.supposition}
									data-row="supposition"
								/>
								{#if step >= 2}
									<SyllogismRow
										label=""
										proposition={a.original[a.kept]}
										tag={tags.grantedPremise}
										data-row="kept"
									/>
								{/if}
							{:else}
								{#each PREMISES as premise (premise)}
									<SyllogismRow
										label={shared.roles[premise]}
										proposition={a.syllogism[premise]}
										tag={newTag(a, premise)}
										data-row={premise}
									/>
								{/each}
								<SyllogismRow
									label={shared.roles.conclusion}
									proposition={a.syllogism.conclusion}
									ruled
									data-row="conclusion"
								/>
							{/if}
						</Syllogism>
					</SyllogismCard>
				{/if}

				<!-- The comment on the last answer. -->
				<FeedbackLine tone={note?.tone ?? 'idle'} text={note?.text ?? null} data-part="feedback" />

				{#if done}
					<Contradiction
						first={a.syllogism.conclusion}
						second={a.original[a.refuted]}
						closing={absurdum.closing(a, triple)}
						data-part="clash"
					/>
				{/if}

				{#if question}
					<QuestionPanel
						eyebrow={absurdum.step(step + 1)}
						question={question.text}
						options={question.options}
						onchoose={choose}
						{questionId}
						data-part="panel"
					/>
				{:else}
					<section class="finished" data-part="panel">
						<p><TermProse text={absurdum.complete(mood.id)} /></p>
						<div class="buttons">
							<ActionButton variant="primary" id={nextId} onclick={next}>
								{absurdum.next}
							</ActionButton>
						</div>
					</section>
				{/if}

				{#if answered || done}
					<div class="help" data-part="help">
						<ActionButton variant="link" onclick={restartFromHelp}>
							{absurdum.restart}
						</ActionButton>
					</div>
				{/if}
			</div>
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

	/*
	 * The board: the original, then the column of the rest (new syllogism,
	 * feedback, «contradice», panel, help); side by side from 54rem.
	 */
	.board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	@media (min-width: 54rem) {
		.board {
			grid-template-columns: minmax(19rem, 5fr) minmax(0, 7fr);
			column-gap: var(--space-6);
			align-items: start;
		}
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
	}

	/* Why these moods are not reduced directly: a quiet note under the legend. */
	.note {
		margin-top: var(--space-3);
		max-width: var(--measure);
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	/* The proof complete: in the place and the look of the question panel. */
	.finished {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.help {
		display: flex;
	}

	@media (max-width: 30rem) {
		.finished {
			padding: var(--space-3);
		}
	}
</style>
