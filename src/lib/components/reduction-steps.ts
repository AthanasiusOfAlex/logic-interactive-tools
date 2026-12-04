/**
 * The steps of a reduction as «Pasos» lists them, replayed from the start of a
 * mood. Shared by «Reducción directa» and «Los modos».
 */
import type { ReduccionMessages } from '#lib/content/types.js';
import { replay, startBoard, type Board, type Operation } from '#lib/logic/reduction.js';
import { syllogismOf, type Categorical, type Mood } from '#lib/logic/syllogism.js';

/** The label of an operation in the list of steps, in the language of the page. */
export type StepLabel = ReduccionMessages['stepLabel'];

/** A step, as StepList's `StepItem` (typed lint cannot follow a type exported from a component). */
export interface StepItem {
	label: string;
	from?: Categorical;
	to?: Categorical;
}

/** The step a list shows for an operation that took `before` to `after`. */
export function stepOf(
	operation: Operation,
	before: Board,
	after: Board,
	stepLabel: StepLabel
): StepItem {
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
export function stepsOf(mood: Mood, operations: readonly Operation[], stepLabel: StepLabel) {
	const boards = replay(startBoard(syllogismOf(mood)), operations);
	const steps = operations.map((op, i) => stepOf(op, boards[i], boards[i + 1], stepLabel));
	return { boards, steps };
}
