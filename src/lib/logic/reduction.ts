/**
 * Direct reduction of the imperfect moods to the first figure (course notes
 * 4.5 §2–3), as a board the student works on:
 *
 *  1. convert the premises and transpose them until the middle is sub-prae;
 *  2. claim the first figure: if the premises are a legitimate mood of it, its
 *     conclusion is drawn;
 *  3. reconvert that conclusion, if need be, into the original one.
 *
 * Nothing here is scripted per mood. Any sequence of legitimate operations
 * that ends in the original conclusion is a reduction; `shortestPath` finds
 * one by search. The traditional reduction is read off the letters of each
 * name (`decodeName`), and the tests hold the two against each other.
 */

import type { Species } from './proposition';
import {
	convert,
	CONVERSION_KINDS,
	type ConversionKind,
	type ConversionRefusal
} from './conversion';
import {
	figureOf,
	otherTerm,
	perfectOf,
	placeOf,
	sameProposition,
	sharedTerm,
	syllogismOf,
	type Categorical,
	type Figure,
	type Mood,
	type MoodId,
	type Syllogism
} from './syllogism';

export type Premise = 'major' | 'minor';
export type Target = Premise | 'conclusion';

export type Operation =
	| { type: 'convert'; target: Target; kind: ConversionKind }
	/** The major and the minor change places. */
	| { type: 'transpose' }
	/** The claim that the premises now stand in the first figure. */
	| { type: 'conclude' };

/** The working copy of the syllogism. `major` is whichever premise stands first now. */
export interface Board {
	major: Categorical;
	minor: Categorical;
	/** The perfect mood of the premises, once the first-figure claim has held. */
	perfect: MoodId | null;
	/** The conclusion of that mood as it stands now; null until then. */
	conclusion: Categorical | null;
}

export function startBoard(syllogism: Syllogism): Board {
	return { major: syllogism.major, minor: syllogism.minor, perfect: null, conclusion: null };
}

// ----- the first-figure check ---------------------------------------------------

/** The special laws of the first figure (notes 4.3 §2). */
export type FirstFigureFault = 'major-particular' | 'minor-negative';

export type FigureVerdict =
	| { ok: true; mood: Mood; conclusion: Categorical }
	/** The middle is not sub-prae: the premises stand in another figure. */
	| { ok: false; reason: 'middle-misplaced'; figure: Exclude<Figure, 1> }
	/** Sub-prae, but not one of the four perfect moods. */
	| { ok: false; reason: 'not-legitimate'; faults: FirstFigureFault[] };

export type FailedFigureVerdict = Extract<FigureVerdict, { ok: false }>;

export function checkFirstFigure(major: Categorical, minor: Categorical): FigureVerdict {
	const figure = figureOf(major, minor);
	if (figure === null) throw new Error('The premises do not share exactly one term');
	if (figure !== 1) return { ok: false, reason: 'middle-misplaced', figure };
	const perfect = perfectOf(major, minor);
	if (perfect !== null) return { ok: true, ...perfect };
	const faults: FirstFigureFault[] = [];
	if (major.species === 'I' || major.species === 'O') faults.push('major-particular');
	if (minor.species === 'E' || minor.species === 'O') faults.push('minor-negative');
	return { ok: false, reason: 'not-legitimate', faults };
}

// ----- operations -----------------------------------------------------------------

export type Refusal =
	/** The species does not admit that conversion. */
	| { reason: 'conversion'; why: ConversionRefusal; species: Species }
	/** The conclusion is drawn: the premises are no longer touched. */
	| { reason: 'premises-settled' }
	/** There is no conclusion to convert yet. */
	| { reason: 'no-conclusion' }
	/** The first-figure claim does not hold. */
	| { reason: 'figure'; verdict: FailedFigureVerdict };

export type OperationResult =
	| {
			ok: true;
			board: Board;
			/** True when the operation was the conversion of an E por accidente. */
			degenerate: boolean;
	  }
	| { ok: false; refusal: Refusal };

const refuse = (refusal: Refusal): OperationResult => ({ ok: false, refusal });
const accept = (board: Board, degenerate = false): OperationResult => ({
	ok: true,
	board,
	degenerate
});

/** Applies one operation. The board passed in is never changed. */
export function applyOperation(board: Board, operation: Operation): OperationResult {
	const settled = board.conclusion !== null;

	switch (operation.type) {
		case 'transpose':
			if (settled) return refuse({ reason: 'premises-settled' });
			return accept({ ...board, major: board.minor, minor: board.major });

		case 'conclude': {
			if (settled) return refuse({ reason: 'premises-settled' });
			const verdict = checkFirstFigure(board.major, board.minor);
			if (!verdict.ok) return refuse({ reason: 'figure', verdict });
			return accept({ ...board, perfect: verdict.mood.id, conclusion: verdict.conclusion });
		}

		case 'convert': {
			const { target, kind } = operation;
			if (target === 'conclusion' && board.conclusion === null) {
				return refuse({ reason: 'no-conclusion' });
			}
			if (target !== 'conclusion' && settled) return refuse({ reason: 'premises-settled' });
			const proposition = board[target] as Categorical;
			const conversion = convert(proposition, kind);
			if (!conversion.ok) {
				return refuse({
					reason: 'conversion',
					why: conversion.reason,
					species: proposition.species
				});
			}
			return accept({ ...board, [target]: conversion.result }, conversion.degenerate);
		}
	}
}

/**
 * Applies a sequence of operations and returns the board after each one,
 * starting with the board given. Throws if one of them is refused.
 */
export function replay(board: Board, operations: readonly Operation[]): Board[] {
	const boards = [board];
	for (const operation of operations) {
		const result = applyOperation(boards[boards.length - 1], operation);
		if (!result.ok) {
			throw new Error(`Operation refused: ${JSON.stringify(result.refusal)}`);
		}
		boards.push(result.board);
	}
	return boards;
}

// ----- a board that comes back to where it stood ------------------------------------

/** The same propositions in the same places, and the same conclusion drawn. */
export function sameBoard(a: Board, b: Board): boolean {
	if (a.perfect !== b.perfect) return false;
	if (!sameProposition(a.major, b.major) || !sameProposition(a.minor, b.minor)) return false;
	if (a.conclusion === null || b.conclusion === null) return a.conclusion === b.conclusion;
	return sameProposition(a.conclusion, b.conclusion);
}

/**
 * Where in a history the board already stood as it stands now, or -1. A step
 * that brings the board back there has undone every step taken since: a
 * simple conversion made twice, or the premises transposed twice. The steps
 * taken are then the history up to that point, not the round trip.
 */
export function revisited(history: readonly Board[], board: Board): number {
	return history.findIndex((earlier) => sameBoard(earlier, board));
}

// ----- premises that are alike ------------------------------------------------------

/**
 * Whether the two premises are alike: of the same species, with the middle in
 * the same place. Transposing them changes neither the figure nor the mood,
 * only which extreme the conclusion will have as subject, so their order does
 * not matter for validity. Of the nineteen moods only Darapti has such
 * premises.
 */
export function alikePremises(board: Board): boolean {
	const middle = sharedTerm(board.major, board.minor);
	return (
		middle !== null &&
		board.major.species === board.minor.species &&
		placeOf(board.major, middle) === placeOf(board.minor, middle)
	);
}

/**
 * Whether the premises stand in the order of the goal: the minor has the
 * subject of the original conclusion, so a conclusion drawn from them would
 * not need reconverting for its terms to be in place.
 */
export function inGoalOrder(board: Board, goal: Categorical): boolean {
	const middle = sharedTerm(board.major, board.minor);
	return middle !== null && otherTerm(board.minor, middle) === goal.subject;
}

// ----- the conclusion drawn and the conclusion reconverted --------------------------

/**
 * The conclusion the perfect mood itself yields, whatever has been done to it
 * since: «Ningún P es S» for the Celarent that Camestres reduces to. It stays
 * the conclusion of that syllogism; what a reconversion gives is a further
 * proposition, inferred from it. Null until the first-figure claim has held.
 */
export function drawnConclusion(board: Board): Categorical | null {
	if (board.perfect === null) return null;
	return perfectOf(board.major, board.minor)?.conclusion ?? null;
}

/** True once the conclusion on the board is no longer the one the perfect mood drew. */
export function isReconverted(board: Board): boolean {
	const drawn = drawnConclusion(board);
	return drawn !== null && board.conclusion !== null && !sameProposition(drawn, board.conclusion);
}

/**
 * The one conversion that takes the conclusion drawn to the conclusion on the
 * board. Null when the conclusion is untouched, and when it is more than one
 * conversion away (possible only by a detour).
 */
export function reconversionOf(board: Board): ConversionKind | null {
	const drawn = drawnConclusion(board);
	const now = board.conclusion;
	if (drawn === null || now === null || sameProposition(drawn, now)) return null;
	return (
		CONVERSION_KINDS.find((kind) => {
			const conversion = convert(drawn, kind);
			return conversion.ok && sameProposition(conversion.result, now);
		}) ?? null
	);
}

// ----- search ---------------------------------------------------------------------

/**
 * Every operation, in the order the search tries them: conversions before the
 * transposition and the major before the minor, which is the order in which
 * the course states a reduction.
 */
const CANDIDATES: readonly Operation[] = [
	{ type: 'convert', target: 'major', kind: 'simple' },
	{ type: 'convert', target: 'major', kind: 'accidental' },
	{ type: 'convert', target: 'minor', kind: 'simple' },
	{ type: 'convert', target: 'minor', kind: 'accidental' },
	{ type: 'transpose' },
	{ type: 'conclude' },
	{ type: 'convert', target: 'conclusion', kind: 'simple' },
	{ type: 'convert', target: 'conclusion', kind: 'accidental' }
];

const keyOf = (p: Categorical | null) =>
	p === null ? '-' : `${p.species}${p.subject}${p.predicate}`;
const boardKey = (b: Board) => `${keyOf(b.major)}|${keyOf(b.minor)}|${keyOf(b.conclusion)}`;

/** The reduction is complete when the conclusion on the board is the original one. */
export function isComplete(board: Board, goal: Categorical): boolean {
	return board.conclusion !== null && sameProposition(board.conclusion, goal);
}

/**
 * The fewest operations that take the board to the original conclusion: empty
 * when it is already there, null when it can no longer be reached (a dead
 * end). Breadth-first, so among equally short ways the first in the order of
 * CANDIDATES wins.
 */
export function shortestPath(board: Board, goal: Categorical): Operation[] | null {
	if (isComplete(board, goal)) return [];
	const seen = new Set([boardKey(board)]);
	let frontier: { board: Board; path: Operation[] }[] = [{ board, path: [] }];
	while (frontier.length > 0) {
		const next: typeof frontier = [];
		for (const node of frontier) {
			for (const operation of CANDIDATES) {
				const result = applyOperation(node.board, operation);
				if (!result.ok) continue;
				const key = boardKey(result.board);
				if (seen.has(key)) continue;
				seen.add(key);
				const path = [...node.path, operation];
				if (isComplete(result.board, goal)) return path;
				next.push({ board: result.board, path });
			}
		}
		frontier = next;
	}
	return null;
}

/** False once the board is a dead end: only undoing can help. */
export function canReach(board: Board, goal: Categorical): boolean {
	return shortestPath(board, goal) !== null;
}

/** The next operation of a shortest way to the goal; null when complete or at a dead end. */
export function hint(board: Board, goal: Categorical): Operation | null {
	return shortestPath(board, goal)?.[0] ?? null;
}

export type CompletionVerdict =
	| { ok: true }
	/** The first figure has not been claimed yet. */
	| { ok: false; reason: 'no-conclusion' }
	/** «Falta reconvertir la conclusión»: this conversion comes next. */
	| { ok: false; reason: 'needs-reconversion'; kind: ConversionKind }
	/** The conclusion drawn cannot be turned into the original one. */
	| { ok: false; reason: 'unreachable' };

/** The answer to the student's claim that the reduction is finished. */
export function checkComplete(board: Board, goal: Categorical): CompletionVerdict {
	if (board.conclusion === null) return { ok: false, reason: 'no-conclusion' };
	const path = shortestPath(board, goal);
	if (path === null) return { ok: false, reason: 'unreachable' };
	const [first] = path;
	if (first === undefined) return { ok: true };
	if (first.type !== 'convert') throw new Error('Only conversions follow the conclusion');
	return { ok: false, reason: 'needs-reconversion', kind: first.kind };
}

// ----- the traditional reductions ------------------------------------------------

/**
 * A direct reduction in the form the course states it: conversions of the
 * original premises, then the transposition, the perfect mood reached, and
 * the conversion that turns its conclusion back into the original.
 */
export interface Reduction {
	conversions: readonly { target: Premise; kind: ConversionKind }[];
	transpose: boolean;
	perfect: MoodId;
	reconversion: ConversionKind | null;
}

/** The operations of a reduction, in order, the first-figure claim included. */
export function operationsOf(reduction: Reduction): Operation[] {
	const operations: Operation[] = reduction.conversions.map(({ target, kind }) => ({
		type: 'convert',
		target,
		kind
	}));
	if (reduction.transpose) operations.push({ type: 'transpose' });
	operations.push({ type: 'conclude' });
	if (reduction.reconversion !== null) {
		operations.push({ type: 'convert', target: 'conclusion', kind: reduction.reconversion });
	}
	return operations;
}

/** What one letter of a mood's name says (notes 4.3 §4 and 4.5 §2). */
export type LetterMeaning =
	/** The initial: the perfect mood the reduction arrives at. */
	| { type: 'perfect'; mood: MoodId }
	/** One of the three vowels: the species of a proposition. */
	| { type: 'species'; of: Target; species: Species }
	/** s or p: convert the proposition of the preceding vowel. */
	| { type: 'convert'; target: Target; kind: ConversionKind }
	/** m (mutare): transpose the premises. */
	| { type: 'transpose' }
	/** c, when not the initial: only ad absurdum. */
	| { type: 'absurdum' };

export interface NameLetter {
	letter: string;
	/** Null for the letters that say nothing (r, t, l, n, b, d). */
	meaning: LetterMeaning | null;
}

const PERFECT_BY_INITIAL: Readonly<Record<string, MoodId>> = {
	b: 'barbara',
	c: 'celarent',
	d: 'darii',
	f: 'ferio'
};

const TARGET_BY_VOWEL: readonly Target[] = ['major', 'minor', 'conclusion'];

/** Reads a mood's name letter by letter. */
export function decodeName(mood: Mood): NameLetter[] {
	let vowels = 0;
	return [...mood.name].map((letter, index): NameLetter => {
		const lower = letter.toLowerCase();
		const meaning = (): LetterMeaning | null => {
			if (index === 0) {
				const perfect = PERFECT_BY_INITIAL[lower];
				return perfect === undefined ? null : { type: 'perfect', mood: perfect };
			}
			if ('aeio'.includes(lower)) {
				const of = TARGET_BY_VOWEL[vowels];
				const species = mood.vowels[vowels];
				vowels += 1;
				return of === undefined ? null : { type: 'species', of, species };
			}
			// In a perfect mood there is nothing to do: its consonants are only sound.
			if (mood.figure === 1) return null;
			const preceding = TARGET_BY_VOWEL[vowels - 1];
			if (lower === 's' || lower === 'p') {
				if (preceding === undefined) return null;
				return {
					type: 'convert',
					target: preceding,
					kind: lower === 's' ? 'simple' : 'accidental'
				};
			}
			if (lower === 'm') return { type: 'transpose' };
			if (lower === 'c') return { type: 'absurdum' };
			return null;
		};
		return { letter, meaning: meaning() };
	});
}

export type Traditional =
	/** A mood of the first figure: nothing to reduce. */
	| { kind: 'perfect' }
	| { kind: 'direct'; reduction: Reduction }
	/** Baroco and Bocardo: only ad absurdum, through the perfect mood named. */
	| { kind: 'absurdum'; perfect: MoodId };

/** The reduction that the name of the mood prescribes. */
export function traditionalReduction(mood: Mood): Traditional {
	if (mood.figure === 1) return { kind: 'perfect' };
	const meanings = decodeName(mood).flatMap(({ meaning }) => (meaning === null ? [] : [meaning]));
	const initial = meanings.find((m) => m.type === 'perfect');
	if (initial === undefined) throw new Error(`${mood.name} does not name a perfect mood`);
	if (meanings.some((m) => m.type === 'absurdum')) {
		return { kind: 'absurdum', perfect: initial.mood };
	}
	const conversions = meanings.filter((m) => m.type === 'convert');
	return {
		kind: 'direct',
		reduction: {
			conversions: conversions.flatMap(({ target, kind }) =>
				target === 'conclusion' ? [] : [{ target, kind }]
			),
			transpose: meanings.some((m) => m.type === 'transpose'),
			perfect: initial.mood,
			reconversion: conversions.find((m) => m.target === 'conclusion')?.kind ?? null
		}
	};
}

/**
 * Whether a board stands where the traditional reduction of the mood ends:
 * the same premises in the same places. A detour on the way does not matter;
 * another pair of premises does. Only Darapti and Bamalip can be reduced to
 * premises other than the traditional ones.
 */
export function isTraditional(mood: Mood, board: Board): boolean {
	const traditional = traditionalReduction(mood);
	if (traditional.kind !== 'direct') return false;
	const boards = replay(startBoard(syllogismOf(mood)), operationsOf(traditional.reduction));
	const end = boards[boards.length - 1];
	return sameProposition(board.major, end.major) && sameProposition(board.minor, end.minor);
}
