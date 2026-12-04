/**
 * The messages of the reduction, the same in every language: each function
 * asks the engine (src/lib/logic/reduction.ts) what happened and picks the
 * phrase of the language for it. A language gives only its phrases
 * (`ReduccionPhrases` in ../types.ts).
 *
 * The switches end in a `never` check, so a new outcome of the engine cannot
 * be added without a phrase for it.
 */

import {
	alikePremises,
	canReach,
	inGoalOrder,
	type Board,
	type CompletionVerdict,
	type FailedFigureVerdict,
	type LetterMeaning,
	type Operation,
	type OperationResult,
	type Refusal
} from '../../logic/reduction';
import type { Categorical, Mood, MoodId } from '../../logic/syllogism';
import type { Lexicon } from '../../logic/triples';
import type { OperationFeedback, ReduccionMessages, ReduccionPhrases } from '../types';

/** The messages of the reduction, made from the phrases of a language. */
export function reduccionMessages(phrases: ReduccionPhrases): ReduccionMessages {
	const { steps, feedback, hints, letters } = phrases;

	/** What one letter of a name says, as a line of the list next to the letter. */
	function letterText(meaning: LetterMeaning, mood: Mood): string {
		switch (meaning.type) {
			case 'perfect':
				return meaning.mood === mood.id ? letters.perfectSelf : letters.perfect(meaning.mood);
			case 'species':
				return letters.species(meaning.of, meaning.species);
			case 'convert':
				return letters.convert(meaning.target, meaning.kind);
			case 'transpose':
				return letters.transpose;
			case 'absurdum':
				return letters.absurdum;
			default: {
				const unreachable: never = meaning;
				return unreachable;
			}
		}
	}

	/** The label of an operation in the list of steps. `perfect` names the mood a claim reached. */
	function stepLabel(operation: Operation, perfect: MoodId | null): string {
		switch (operation.type) {
			case 'convert':
				return steps.convert(operation.target, operation.kind);
			case 'transpose':
				return steps.transpose;
			case 'conclude':
				return perfect === null ? steps.firstFigure : steps.conclude(perfect);
			default: {
				const unreachable: never = operation;
				return unreachable;
			}
		}
	}

	/** The reason a refused operation was refused. `before` is the board it was tried on. */
	function refusalText(
		refusal: Refusal,
		operation: Operation,
		before: Board,
		lexicon: Lexicon = null
	): string {
		switch (refusal.reason) {
			case 'conversion': {
				if (operation.type !== 'convert') throw new Error('Only a conversion is refused as one');
				const p = before[operation.target];
				if (p === null) throw new Error('A refused conversion needs a proposition');
				return feedback.refusals.conversion[refusal.why](p, operation.kind, lexicon);
			}
			case 'premises-settled':
				return feedback.refusals['premises-settled'];
			case 'no-conclusion':
				return feedback.refusals['no-conclusion'];
			case 'figure':
				return figureRefusalText(refusal.verdict);
			default: {
				const unreachable: never = refusal;
				return unreachable;
			}
		}
	}

	function figureRefusalText(verdict: FailedFigureVerdict): string {
		switch (verdict.reason) {
			case 'middle-misplaced':
				return feedback.misplaced(verdict.figure);
			case 'not-legitimate':
				return feedback.notLegitimate(verdict.faults);
			default: {
				const unreachable: never = verdict;
				return unreachable;
			}
		}
	}

	/** What the feedback line says after an operation, and of what kind it is (`OperationOutcome`). */
	function operationFeedback(
		before: Board,
		operation: Operation,
		result: OperationResult,
		goal: Categorical,
		lexicon: Lexicon = null
	): OperationFeedback {
		if (!result.ok) {
			return { outcome: 'refused', text: refusalText(result.refusal, operation, before, lexicon) };
		}
		const after = result.board;
		if (!canReach(after, goal)) {
			return { outcome: 'dead-end', text: feedback.deadEnd(result.degenerate) };
		}
		switch (operation.type) {
			case 'convert': {
				const from = before[operation.target];
				const to = after[operation.target];
				if (from === null || to === null) throw new Error('A conversion needs a proposition');
				const text = result.degenerate
					? feedback.degenerate(from, to, lexicon)
					: feedback.converted(operation.target, operation.kind, from, to, lexicon);
				return { outcome: 'applied', text };
			}
			case 'transpose': {
				const longer = alikePremises(after) && !inGoalOrder(after, goal);
				return {
					outcome: 'applied',
					text: longer ? feedback.transposedAlike : feedback.transposed
				};
			}
			case 'conclude': {
				if (after.perfect === null || after.conclusion === null) {
					throw new Error('A claim that holds draws a conclusion');
				}
				return {
					outcome: 'concluded',
					text: feedback.concluded(after.perfect, after.conclusion, lexicon)
				};
			}
			default: {
				const unreachable: never = operation;
				return unreachable;
			}
		}
	}

	/** The answer to «Comprobar la reducción». */
	function completionText(
		verdict: CompletionVerdict,
		mood: Mood,
		board: Board,
		goal: Categorical,
		lexicon: Lexicon = null
	): string {
		if (verdict.ok) {
			if (board.perfect === null) throw new Error('A complete reduction has a perfect mood');
			return feedback.complete(mood.id, board.perfect);
		}
		switch (verdict.reason) {
			case 'no-conclusion':
				return feedback.completion['no-conclusion'];
			case 'needs-reconversion':
			case 'unreachable': {
				if (board.conclusion === null) throw new Error('The verdict needs a conclusion');
				return feedback.completion[verdict.reason](board.conclusion, goal, lexicon);
			}
			default: {
				const unreachable: never = verdict;
				return unreachable;
			}
		}
	}

	/**
	 * The hint for the next operation of a shortest way to the goal (`hint` in
	 * reduction.ts). `complete` tells a finished board (no operation left) from a
	 * dead end (no operation possible).
	 */
	function hintText(next: Operation | null, complete: boolean): string {
		if (next === null) return complete ? hints.check : hints.deadEnd;
		switch (next.type) {
			case 'convert':
				return hints.convert(next.target, next.kind);
			case 'transpose':
				return hints.transpose;
			case 'conclude':
				return hints.conclude;
			default: {
				const unreachable: never = next;
				return unreachable;
			}
		}
	}

	return { letterText, stepLabel, refusalText, operationFeedback, completionText, hintText };
}
