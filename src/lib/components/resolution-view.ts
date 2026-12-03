/**
 * What the pages of the resolution show of an exercise at a given moment, and
 * the conclusion the student is building. Shared by «Resolución guiada»,
 * «Resolver» and «El algoritmo». (A plain module, so that typed lint can
 * follow the import, and so that it can be tested without a browser.)
 */
import { marks, type QuestionId } from '#lib/content/resolucion.js';
import { classifyBuild, type CopulaChoice, type QuantifierChoice } from '#lib/logic/render.js';
import {
	takenAs,
	type Answer,
	type ConditionId,
	type Resolution,
	type Verdict
} from '#lib/logic/resolution.js';
import {
	TERMS,
	categorical,
	type Categorical,
	type Place,
	type TermId
} from '#lib/logic/syllogism.js';

// ----- what is shown ---------------------------------------------------------------------------

export type ConditionState = 'pending' | 'met' | 'failed';
export type ConditionStates = Readonly<Record<ConditionId, ConditionState>>;

export interface ResolutionView {
	/** The terms the student has identified: the others are written without their colour. */
	known: readonly TermId[];
	/**
	 * The terms whose marks («univ.», «part.») are shown. Null while the rows
	 * do not keep the line of the marks yet.
	 */
	marked: readonly TermId[] | null;
	/** The state of each condition; null while the list is not shown. */
	conditions: ConditionStates | null;
}

/** Nothing identified yet: the start of an exercise. */
export const BLANK_VIEW: ResolutionView = { known: [], marked: null, conditions: null };

/** Each condition as the premises settle it. */
export function settledConditions(r: Resolution): ConditionStates {
	const state = (id: ConditionId): ConditionState => (r.conditions[id].met ? 'met' : 'failed');
	return {
		negatives: state('negatives'),
		particulars: state('particulars'),
		middle: state('middle'),
		extremes: state('extremes')
	};
}

/** Everything shown: an exercise that is over, or a pair of the explorer. */
export function settledView(r: Resolution): ResolutionView {
	return { known: TERMS, marked: TERMS, conditions: settledConditions(r) };
}

/** The question of the guided mode that settles each condition. */
const QUESTION_OF = {
	negatives: 'negatives',
	particulars: 'particulars',
	middle: 'middleTaken',
	extremes: 'extremes'
} as const satisfies Record<ConditionId, QuestionId>;

/**
 * The guided mode after the questions `answered` (in the order of
 * `questionsFor`), `done` once the last one is answered.
 *
 *  - The middle takes its colour after the first question, the extremes
 *    after the second.
 *  - The line of the marks and the list of the conditions come with step 2,
 *    once the terms are identified; a mark appears when its question is
 *    answered (the middle, then P, then S), and all of them at the end.
 *  - The run stops at the first condition that fails: the ones after it stay
 *    pending.
 */
export function guidedView(
	r: Resolution,
	answered: readonly QuestionId[],
	done: boolean
): ResolutionView {
	const has = (id: QuestionId) => answered.includes(id);
	if (!has('subject')) {
		return { ...BLANK_VIEW, known: has('middle') ? [r.middle] : [] };
	}

	const marked: TermId[] = [];
	if (done || has('middleTaken')) marked.push(r.middle);
	if (done || has('extremes')) marked.push(r.majorTerm);
	if (done || has('quantity')) marked.push(r.minorTerm);

	const settled = settledConditions(r);
	const state = (id: ConditionId): ConditionState => {
		if (has(QUESTION_OF[id])) return settled[id];
		// Without a negative premise the fourth condition needs no question.
		if (id === 'extremes' && !r.conditions.extremes.needed && r.conditions.middle.met) {
			return has('middleTaken') ? 'met' : 'pending';
		}
		return 'pending';
	};

	return {
		known: TERMS,
		marked,
		conditions: {
			negatives: state('negatives'),
			particulars: state('particulars'),
			middle: state('middle'),
			extremes: state('extremes')
		}
	};
}

/** How a term is taken where it stands: the short mark, and what a screen reader hears. */
export type TermMark = (typeof marks)['universal' | 'particular'];

/**
 * The marks of a proposition for a `SyllogismRow`: undefined when the line of
 * the marks is not kept, `{}` when it is kept and still empty.
 */
export function marksOf(
	p: Categorical,
	marked: readonly TermId[] | null
): Partial<Record<Place, TermMark>> | undefined {
	if (marked === null) return undefined;
	const out: Partial<Record<Place, TermMark>> = {};
	for (const place of ['subject', 'predicate'] as const) {
		if (marked.includes(p[place])) out[place] = marks[takenAs(p, p[place])];
	}
	return out;
}

// ----- the conclusion being built --------------------------------------------------------------

/** The answer of the free mode while it is built: a sentence in four pieces, or «none» with its reason. */
export interface Draft {
	quantifier: QuantifierChoice | null;
	subject: TermId | null;
	copula: CopulaChoice | null;
	predicate: TermId | null;
	/** «No hay conclusión» is chosen: the pieces are kept, but they do not count. */
	none: boolean;
	reason: ConditionId | null;
}

export const EMPTY_DRAFT: Draft = {
	quantifier: null,
	subject: null,
	copula: null,
	predicate: null,
	none: false,
	reason: null
};

/**
 * The answer a draft states: `incomplete` while a piece or the reason is
 * missing, `non-canonical` for «Todo… no es» and «Ningún… no es».
 */
export function answerOf(draft: Draft): Answer | 'incomplete' | 'non-canonical' {
	if (draft.none) {
		return draft.reason === null ? 'incomplete' : { kind: 'none', reason: draft.reason };
	}
	const species = classifyBuild(draft);
	if (species === 'incomplete' || draft.subject === null || draft.predicate === null) {
		return 'incomplete';
	}
	if (species === 'non-canonical') return 'non-canonical';
	return { kind: 'conclusion', proposition: categorical(species, draft.subject, draft.predicate) };
}

/** The conclusion a draft states, when it is one of the four species. */
export function builtOf(draft: Draft): Categorical | null {
	const answer = answerOf(draft);
	return typeof answer === 'object' && answer.kind === 'conclusion' ? answer.proposition : null;
}

/**
 * The tone of the comment on an answer. One that follows, though it is not
 * the conclusion, is commented without red; it still does not count as correct.
 */
export function verdictTone(verdict: Verdict): 'ok' | 'info' | 'bad' {
	if (verdict.kind === 'correct') return 'ok';
	if (verdict.kind === 'weakened' || verdict.kind === 'reversed-follows') return 'info';
	if (verdict.kind === 'extremes-reversed' && verdict.follows !== 'no') return 'info';
	return 'bad';
}
