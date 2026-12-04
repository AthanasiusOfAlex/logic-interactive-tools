/**
 * The harvesters of the tests of every language: they render the messages of
 * a tool through a `Content` bundle, so that the same checks run on the
 * Spanish, on a translation and on the pseudo-language. Nothing here imports
 * from a language's directory.
 */

import { absurdumOf, type Absurdum } from '../../logic/absurdum';
import { CONVERSION_KINDS } from '../../logic/conversion';
import { SPECIES } from '../../logic/proposition';
import {
	applyOperation,
	checkComplete,
	decodeName,
	hint,
	isComplete,
	operationsOf,
	startBoard,
	traditionalReduction,
	type Board,
	type Operation,
	type Reduction
} from '../../logic/reduction';
import {
	CONDITIONS,
	diagnose,
	resolvePair,
	type Answer,
	type PremisePair
} from '../../logic/resolution';
import {
	categorical,
	FIGURES,
	MOODS,
	syllogismOf,
	TERMS,
	type Categorical,
	type Mood
} from '../../logic/syllogism';
import type { Lexicon } from '../../logic/triples';
import type { Content } from '../types';

/** Every string reachable in a value, with its path, skipping functions. */
export function stringsIn(value: unknown, path = ''): [string, string][] {
	if (typeof value === 'string') return [[path, value]];
	if (Array.isArray(value)) return value.flatMap((item, i) => stringsIn(item, `${path}[${i}]`));
	if (value !== null && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, item]) => stringsIn(item, `${path}.${key}`));
	}
	return [];
}

/** A form as a whole word or phrase, case-insensitively. */
export const asWord = (form: string): RegExp =>
	new RegExp(`(?<!\\p{L})${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'iu');

/** Every operation the panel can ask for. */
export const ALL_OPERATIONS: readonly Operation[] = [
	...(['major', 'minor', 'conclusion'] as const).flatMap((target) =>
		CONVERSION_KINDS.map((kind): Operation => ({ type: 'convert', target, kind }))
	),
	{ type: 'transpose' },
	{ type: 'conclude' }
];

const absurdumFor = (mood: Mood): Absurdum => {
	const found = absurdumOf(syllogismOf(mood));
	if (found === null) throw new Error(`${mood.name} has no ad absurdum`);
	return found;
};

/** The four propositions over the terms of a conclusion. */
export const overTermsOf = (c: Categorical): Categorical[] =>
	SPECIES.map((s) => categorical(s, c.subject, c.predicate));

// ----- the reduction ------------------------------------------------------------------------

export interface ReductionText {
	where: string;
	text: string;
	/** A whole message, ending in final punctuation; otherwise a label. */
	sentence: boolean;
	/** A message that ends in a colon, introducing a list. */
	introducesList?: boolean;
}

/** The traditional reduction of a direct mood, played with the messages written with a lexicon. */
function playWith(content: Content, mood: Mood, lexicon: Lexicon) {
	const { reduccion } = content;
	const traditional = traditionalReduction(mood);
	if (traditional.kind !== 'direct') throw new Error(`${mood.name} is not direct`);
	const reduction: Reduction = traditional.reduction;
	const goal = syllogismOf(mood).conclusion;
	let board = startBoard(syllogismOf(mood));
	const hints = [reduccion.hintText(hint(board, goal), isComplete(board, goal))];
	const checks: string[] = [];
	const steps: { where: string; feedback: string }[] = [];
	for (const operation of operationsOf(reduction)) {
		const result = applyOperation(board, operation);
		if (!result.ok) throw new Error(`${mood.name}: traditional step refused`);
		const feedback = reduccion.operationFeedback(board, operation, result, goal, lexicon);
		board = result.board;
		steps.push({
			where: `step ${steps.length} ${JSON.stringify(operation)}`,
			feedback: feedback.text
		});
		hints.push(reduccion.hintText(hint(board, goal), isComplete(board, goal)));
		if (board.conclusion !== null) {
			checks.push(reduccion.completionText(checkComplete(board, goal), mood, board, goal, lexicon));
		}
	}
	return { reduction, steps, hints, checks };
}

/**
 * Every message and label of the reduction for a mood, written with a
 * lexicon: the board and its operations for a direct mood, the four steps
 * for an ad absurdum mood, and for every mood its rows and legend.
 */
export function reduccionTexts(content: Content, mood: Mood, lexicon: Lexicon): ReductionText[] {
	const { shared, directa, absurdum, modos } = content.reduccion;
	const out: ReductionText[] = [];
	const say = (where: string, text: string) => out.push({ where, text, sentence: true });
	const label = (where: string, text: string) => out.push({ where, text, sentence: false });
	const syllogism = syllogismOf(mood);
	const goal = syllogism.conclusion;

	for (const role of ['major', 'minor', 'conclusion'] as const) {
		label(`row ${role}`, shared.rowLabel(role, syllogism[role], false, lexicon));
		label(`row ${role} selected`, shared.rowLabel(role, syllogism[role], true, lexicon));
		label(`row reconverted`, shared.rowLabel('reconverted', syllogism[role], false, lexicon));
	}
	for (const t of TERMS) {
		label(`term ${t}`, shared.termLabel(t, lexicon));
		const entry = shared.legendEntry(t, lexicon);
		label(`legend ${t}`, `${entry.term} ${entry.role}`);
	}

	const traditional = traditionalReduction(mood);
	if (traditional.kind === 'direct') {
		const { steps, hints, checks, reduction } = playWith(content, mood, lexicon);
		for (const step of steps) say(step.where, step.feedback);
		for (const text of [...hints, ...checks]) say('hint/check', text);
		const boards = [startBoard(syllogism)];
		for (const operation of operationsOf(reduction)) {
			const result = applyOperation(boards.at(-1) as Board, operation);
			if (result.ok) boards.push(result.board);
		}
		for (const board of boards) {
			for (const operation of ALL_OPERATIONS) {
				const result = applyOperation(board, operation);
				say(
					JSON.stringify(operation),
					content.reduccion.operationFeedback(board, operation, result, goal, lexicon).text
				);
				if (result.ok && result.board.conclusion !== null) {
					const after = result.board;
					say(
						'check',
						content.reduccion.completionText(checkComplete(after, goal), mood, after, goal, lexicon)
					);
				}
			}
			say(
				'check board',
				content.reduccion.completionText(checkComplete(board, goal), mood, board, goal, lexicon)
			);
		}
		out.push({
			where: 'traditional',
			text: directa.feedback.traditional(mood.id, traditional.reduction.perfect),
			sentence: true,
			introducesList: true
		});
	}

	if (traditional.kind === 'absurdum') {
		const a = absurdumFor(mood);
		const c = a.original.conclusion;
		say('negate prompt', absurdum.negate.prompt(c, lexicon));
		say('negate right', absurdum.negate.right(a, lexicon));
		for (const chosen of overTermsOf(c)) {
			if (chosen.species === a.supposition.species) continue;
			say(`negate wrong ${chosen.species}`, absurdum.negate.wrong(chosen, a, lexicon));
		}
		say('refute prompt', absurdum.refute.prompt(a, lexicon));
		say('refute right', absurdum.refute.right(a, lexicon));
		say('refute wrong', absurdum.refute.wrong(a.kept, a, lexicon));
		say('place right', absurdum.place.right(a, lexicon));
		say('place wrong', absurdum.place.wrong(a, lexicon));
		say('contradiction prompt', absurdum.contradiction.prompt(a, lexicon));
		say('contradiction right', absurdum.contradiction.right(a, lexicon));
		say('contradiction wrong', absurdum.contradiction.wrong(a.kept, a, lexicon));
		say('closing', absurdum.closing(a, lexicon));
		say('summary', modos.absurdumSummary(a, lexicon));
	}

	// The check that cannot be reached any more: Camestres, then a Celarent
	// whose conclusion is weakened por accidente.
	if (mood.id === 'camestres') {
		let board = startBoard(syllogism);
		for (const operation of [
			{ type: 'convert', target: 'minor', kind: 'simple' },
			{ type: 'transpose' },
			{ type: 'conclude' },
			{ type: 'convert', target: 'conclusion', kind: 'accidental' }
		] as Operation[]) {
			const result = applyOperation(board, operation);
			if (!result.ok) throw new Error('refused');
			say(
				'to unreachable',
				content.reduccion.operationFeedback(board, operation, result, goal, lexicon).text
			);
			board = result.board;
		}
		say(
			'unreachable',
			content.reduccion.completionText(checkComplete(board, goal), mood, board, goal, lexicon)
		);
	}
	return out;
}

/**
 * The messages of the reduction for a mood as bare strings, written with a
 * lexicon: the board, its operations and checks along the traditional
 * reduction, the four steps ad absurdum, and the rows, legend, letters and
 * summary of the mood.
 */
export function reduccionMessages(content: Content, mood: Mood, lexicon: Lexicon): string[] {
	const { shared, directa, absurdum, modos } = content.reduccion;
	const out: string[] = [];
	const syllogism = syllogismOf(mood);
	const goal = syllogism.conclusion;
	for (const role of ['major', 'minor', 'conclusion'] as const) {
		out.push(shared.rowLabel(role, syllogism[role], true, lexicon));
		out.push(shared.rowLabel('reconverted', syllogism[role], false, lexicon));
	}
	for (const { meaning } of decodeName(mood)) {
		if (meaning !== null) out.push(content.reduccion.letterText(meaning, mood));
	}
	const traditional = traditionalReduction(mood);
	out.push(modos.announce(mood, traditional));
	if (traditional.kind === 'direct') {
		const { reduction } = traditional;
		out.push(modos.reducesTo(mood.id, reduction.perfect));
		out.push(directa.feedback.traditional(mood.id, reduction.perfect));
		let board: Board = startBoard(syllogism);
		const boards = [board];
		for (const operation of operationsOf(reduction)) {
			out.push(content.reduccion.stepLabel(operation, reduction.perfect));
			const result = applyOperation(board, operation);
			if (!result.ok) throw new Error('refused');
			board = result.board;
			boards.push(board);
		}
		for (const b of boards) {
			out.push(content.reduccion.hintText(hint(b, goal), isComplete(b, goal)));
			out.push(content.reduccion.completionText(checkComplete(b, goal), mood, b, goal, lexicon));
			for (const operation of ALL_OPERATIONS) {
				const result = applyOperation(b, operation);
				out.push(content.reduccion.operationFeedback(b, operation, result, goal, lexicon).text);
				if (result.ok) {
					const after = result.board;
					out.push(content.reduccion.hintText(hint(after, goal), isComplete(after, goal)));
					if (after.conclusion !== null) {
						out.push(
							content.reduccion.completionText(
								checkComplete(after, goal),
								mood,
								after,
								goal,
								lexicon
							)
						);
					}
				}
			}
		}
	}
	const a = absurdumOf(syllogism);
	if (traditional.kind === 'absurdum' && a !== null) {
		const c = a.original.conclusion;
		out.push(absurdum.negate.prompt(c, lexicon), absurdum.negate.right(a, lexicon));
		for (const species of SPECIES) {
			if (species !== a.supposition.species) {
				out.push(absurdum.negate.wrong(categorical(species, c.subject, c.predicate), a, lexicon));
			}
		}
		out.push(
			absurdum.refute.prompt(a, lexicon),
			absurdum.refute.right(a, lexicon),
			absurdum.refute.wrong(a.kept, a, lexicon),
			absurdum.place.right(a, lexicon),
			absurdum.place.wrong(a, lexicon),
			absurdum.contradiction.prompt(a, lexicon),
			absurdum.contradiction.right(a, lexicon),
			absurdum.contradiction.wrong(a.kept, a, lexicon),
			absurdum.closing(a, lexicon),
			absurdum.noDirect(mood, a),
			absurdum.complete(mood.id),
			modos.absurdumSummary(a, lexicon)
		);
	}
	return out;
}

/** Every text of the reduction, fixed or rendered, with a lexicon. */
export function everyReduccionText(content: Content, lexicon: Lexicon): string[] {
	const { shared, directa, modos } = content.reduccion;
	const out = stringsIn(content.reduccion).map(([, text]) => text);
	for (const t of TERMS) {
		out.push(shared.termLabel(t, lexicon));
		const { term, role } = shared.legendEntry(t, lexicon);
		out.push(term, role);
	}
	for (const f of FIGURES) out.push(shared.figure(f), modos.figureHeading(f));
	for (const kind of CONVERSION_KINDS) out.push(shared.reconversionArrow(kind));
	for (const total of [13, 2]) {
		for (let done = 0; done < total; done++) out.push(shared.termsSwitch.pending(done, total));
		out.push(shared.termsSwitch.reached(total));
	}
	out.push(
		directa.feedback.notLegitimate(['major-particular', 'minor-negative']),
		directa.feedback.deadEnd(true),
		directa.feedback.deadEnd(false)
	);
	for (const f of [2, 3, 4] as const) out.push(directa.feedback.misplaced(f));
	for (const mood of MOODS) out.push(...reduccionMessages(content, mood, lexicon));
	return out;
}

// ----- the resolution -----------------------------------------------------------------------

export interface ResolutionText {
	where: string;
	text: string;
}

/** Every conclusion a student can build, and «none» with each reason. */
export const ANSWERS: readonly Answer[] = [
	...SPECIES.flatMap((species) =>
		TERMS.flatMap((subject) =>
			TERMS.filter((predicate) => predicate !== subject).map((predicate): Answer => ({
				kind: 'conclusion',
				proposition: categorical(species, subject, predicate)
			}))
		)
	),
	...CONDITIONS.map((reason): Answer => ({ kind: 'none', reason }))
];

/** An answer as a label that is not text: «conclusion A S-P», «none middle». */
const answerKey = (answer: Answer): string =>
	answer.kind === 'none'
		? `none ${answer.reason}`
		: `conclusion ${answer.proposition.species} ${answer.proposition.subject}-${answer.proposition.predicate}`;

/** Every message of the resolution for a pair, with a lexicon. */
export function resolucionTexts(
	content: Content,
	pair: PremisePair,
	lexicon: Lexicon
): ResolutionText[] {
	const { resolucion } = content;
	const r = resolvePair(pair);
	const tag = `${pair.id} ${lexicon?.id ?? 'S-M-P'}`;
	const out: ResolutionText[] = [];
	for (const q of resolucion.questionsFor(r, lexicon)) {
		out.push({ where: `${tag} ${q.id} text`, text: q.text });
		out.push({ where: `${tag} ${q.id} right`, text: q.right });
		for (const option of q.options) {
			if (option.id !== q.answer) {
				out.push({ where: `${tag} ${q.id} wrong ${option.id}`, text: q.wrong(option.id) });
			}
		}
	}
	out.push({ where: `${tag} closing`, text: resolucion.guidedClosing(r, lexicon) });
	for (const id of CONDITIONS) {
		out.push({ where: `${tag} condition ${id}`, text: resolucion.conditionDetail(id, r, lexicon) });
	}
	resolucion
		.hintTexts(r, lexicon)
		.forEach((text, i) => out.push({ where: `${tag} hint ${i}`, text }));
	resolucion
		.solutionSteps(r, lexicon)
		.forEach((text, i) => out.push({ where: `${tag} solution ${i}`, text }));
	for (const answer of ANSWERS) {
		const verdict = diagnose(answer, r);
		out.push({
			where: `${tag} verdict ${verdict.kind} for ${answerKey(answer)}`,
			text: resolucion.verdictText(verdict, answer, r, lexicon)
		});
	}
	return out;
}
