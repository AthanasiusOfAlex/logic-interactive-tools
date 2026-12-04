/**
 * What the content of a language provides: the bundle a component reads
 * through `useContent()` (context.ts), and the types its parts are written
 * with. A language is a directory beside this file (`es/`, …) whose `index.ts`
 * assembles a `Content`; a string or a function it lacks does not compile.
 *
 * The tables of fixed wording are derived from the Spanish, the original:
 * the same keys, any text. What is more than a table (the wording of a
 * proposition, the functions that turn an outcome of the engine into its
 * message, the entries of the shell) is spelled out here.
 *
 * Nothing outside `content/` imports from a language's directory, except the
 * loader (index.ts).
 */

import type { RouteKey } from '#lib/i18n/routes.js';
import type { ConversionKind, ConversionRefusal } from '../logic/conversion';
import type { Species } from '../logic/proposition';
import type {
	Board,
	CompletionVerdict,
	FirstFigureFault,
	LetterMeaning,
	Operation,
	OperationResult,
	Refusal,
	Target
} from '../logic/reduction';
import type { Build, CopulaChoice, QuantifierChoice, TermPair, Terms } from '../logic/render';
import type { Answer, ConditionId, Resolution, Taken, Verdict } from '../logic/resolution';
import type { Inferred, Materia, Relation, RuleId, TruthValue } from '../logic/square';
import type { Categorical, Figure, Mood, MoodId, TermId } from '../logic/syllogism';
import type { Lexicon, TermTriple } from '../logic/triples';
import type { cuadro } from './es/cuadro';
import type { progreso } from './es/progreso';
import type { reduccion } from './es/reduccion';
import type { resolucion } from './es/resolucion';
import type { es as shell } from './es/shell';

/**
 * A table of the Spanish with its literals widened: the same keys and the
 * same shape (a tuple keeps its length), any wording. A function keeps the
 * parameters the Spanish declares and may return any wording.
 */
type Widen<T> = T extends string
	? string
	: T extends number
		? number
		: T extends boolean
			? boolean
			: T extends (...args: infer A) => infer R
				? (...args: A) => Widen<R>
				: T extends object
					? { [K in keyof T]: Widen<T[K]> }
					: T;

/** `T`, with the keys of `U` as `U` declares them. */
type Override<T, U> = Omit<T, keyof U> & U;

// ----- the shell ----------------------------------------------------------------------------

export type ToolId = 'cuadro' | 'reduccion' | 'resolucion';

export interface ToolText {
	id: ToolId;
	route: RouteKey;
	numeral: string;
	/** Short name for the navigation bar. */
	short: string;
	title: string;
	description: string;
	/** Where the course notes treat it. */
	unit: string;
	available: boolean;
}

export type CuadroModeId = 'explorar' | 'construir' | 'inferir';
export type ReduccionModeId = 'directa' | 'absurdum' | 'modos';
export type ResolucionModeId = 'guiada' | 'resolver' | 'algoritmo';

/** A mode of a tool. `Id` defaults to the square's modes, which the existing code relies on. */
export interface ModeText<Id extends string = CuadroModeId> {
	id: Id;
	route: RouteKey;
	title: string;
	description: string;
	available: boolean;
}

/** The table of the shell as a language writes it (its `shell.ts`), without the lists. */
export type ShellText = Widen<typeof shell>;

/** The text of the shell (home, navigation, hubs, error page) and the lists of tools and modes. */
export type Shell = ShellText & {
	tools: readonly ToolText[];
	cuadroModes: readonly ModeText[];
	reduccionModes: readonly ModeText<ReduccionModeId>[];
	resolucionModes: readonly ModeText<ResolucionModeId>[];
};

export type Progreso = Widen<typeof progreso>;

// ----- the square ---------------------------------------------------------------------------

export interface SpeciesText {
	/** «universal afirmativa», … */
	name: string;
	/** Abstract form, in guillemets. */
	form: string;
}

export interface RelationText {
	/** As it completes «… es la ___ de A». */
	singular: string;
	/** As a heading: «Contradictorias». */
	plural: string;
	pairs: string;
	/** What the two enunciations differ in. */
	definition: string;
	rules: readonly string[];
	note?: string;
}

export interface TruthText {
	label: string;
	short: string;
}

export interface MateriaText {
	name: string;
	description: string;
	example: string;
}

/**
 * Explanation of one inference rule, given the two species involved and the
 * truth value of the given one.
 */
export type RuleText = (given: Species, target: Species, value: TruthValue) => string;

/**
 * A proposition of the square in its four slots, which a component writes
 * joined by single spaces. Null marks a slot the student has not chosen yet.
 */
export interface SentenceParts {
	quantifier: string | null;
	subject: string;
	copula: string | null;
	predicate: string;
}

/**
 * How a language writes the propositions of the square: over S and P (`terms`
 * null) or over a pair of its own bank, whose forms only it knows.
 */
export interface SquareGrammar {
	/** The four slots of a species. */
	partsOf: (species: Species, terms: Terms) => SentenceParts;
	/** The slots of what the student is assembling in the builder. */
	partsOfBuild: (build: Build, terms: Terms) => SentenceParts;
	/** The plain sentence, without quotation marks or final stop. */
	sentence: (species: Species, terms: Terms) => string;
	/** A quantifier as a piece of the builder. */
	quantifierText: (quantifier: QuantifierChoice, terms: Terms) => string;
	/** A copula as a piece of the builder; it may follow the quantifier chosen so far (its number). */
	copulaText: (copula: CopulaChoice, build: Build, terms: Terms) => string;
}

/**
 * The text of the square (`CuadroText`, a language's `cuadro.ts`) and its grammar. The relations and the rules are
 * declared in full: a language may give a relation more or fewer rules than
 * the Spanish, a note where the Spanish has none, and use the truth value in
 * any rule.
 */
export type CuadroText = Override<
	Widen<typeof cuadro>,
	{
		species: Readonly<Record<Species, SpeciesText>>;
		relations: Readonly<Record<Relation, RelationText>>;
		truth: Readonly<Record<Inferred, TruthText>>;
		materia: Readonly<Record<Materia, MateriaText>>;
		rules: Readonly<Record<RuleId, RuleText>>;
	}
>;

export type Cuadro = CuadroText & { grammar: SquareGrammar };

// ----- the wording of a proposition of a syllogism -------------------------------------------

export interface SpeciesWords {
	/** «Todo», «Ningún», «Algún». */
	quantifier: string;
	/** «es» or «no es». */
	copula: string;
}

/** The four parts of a proposition, in the order they are written. */
export interface PropositionParts {
	quantifier: string;
	/** The role of the subject, by which a component colours it. */
	subject: TermId;
	copula: string;
	/** The role of the predicate. */
	predicate: TermId;
	/** The subject as written: the letter, or the noun in the number of the proposition. */
	subjectText: string;
	/** The predicate as written: the letter, or the noun in the number of the subject, in its own gender. */
	predicateText: string;
}

/** One entry of the term legend: the term as shown, and its role after it. */
export interface LegendEntry {
	/** «S», or the noun: «gato». */
	term: string;
	/** «término menor», or with a noun «· término menor». */
	role: string;
}

/**
 * How a language writes a proposition over S, M and P, or over a triple of
 * nouns (`lexicon`; null, the default, for the letters), and names a figure.
 */
export interface SyllogismWording {
	/** The parts of a proposition, for a component that sets each in its column. */
	parts: (p: Categorical, lexicon?: Lexicon) => PropositionParts;
	/** The proposition as plain text: «Todo S es P» without the guillemets. */
	sentence: (p: Categorical, lexicon?: Lexicon) => string;
	/** The proposition in quotation marks, as it is quoted inside a message. */
	quoted: (p: Categorical, lexicon?: Lexicon) => string;
	/** A term mentioned alone inside a sentence: the letter, or the noun in quotation marks. */
	termName: (t: TermId, lexicon?: Lexicon) => string;
	/** A term as a piece of the conclusion builder: the letter, or the noun in the form the pieces use. */
	piece: (t: TermId, lexicon: Lexicon) => string;
	/** «1.ª», «2.ª», … */
	ordinals: Readonly<Record<Figure, string>>;
	/** «2.ª figura». */
	figureLabel: (f: Figure) => string;
}

// ----- the reduction ------------------------------------------------------------------------

/**
 * What the feedback line says after an operation, and of what kind it is:
 *  - applied: a conversion or a transposition was made;
 *  - concluded: the first-figure claim held;
 *  - refused: the operation was not made;
 *  - dead-end: it was made, but the original conclusion is now out of reach.
 */
export type OperationOutcome = 'applied' | 'concluded' | 'refused' | 'dead-end';

export interface OperationFeedback {
	outcome: OperationOutcome;
	text: string;
}

/** The functions that turn an outcome of the engine of the reduction into its message. */
export interface ReduccionMessages {
	/** What one letter of a name says, as a line of the list next to the letter. */
	letterText: (meaning: LetterMeaning, mood: Mood) => string;
	/** The label of an operation in the list of steps. `perfect` names the mood a claim reached. */
	stepLabel: (operation: Operation, perfect: MoodId | null) => string;
	/** The reason a refused operation was refused. `before` is the board it was tried on. */
	refusalText: (refusal: Refusal, operation: Operation, before: Board, lexicon?: Lexicon) => string;
	operationFeedback: (
		before: Board,
		operation: Operation,
		result: OperationResult,
		goal: Categorical,
		lexicon?: Lexicon
	) => OperationFeedback;
	/** The answer to «Comprobar la reducción». */
	completionText: (
		verdict: CompletionVerdict,
		mood: Mood,
		board: Board,
		goal: Categorical,
		lexicon?: Lexicon
	) => string;
	/** The hint for the next operation; `complete` tells a finished board from a dead end. */
	hintText: (next: Operation | null, complete: boolean) => string;
}

/**
 * The phrases of a language from which the messages of the reduction are
 * made. The functions of `ReduccionMessages` are the same in every language
 * (shared/reduccion-messages.ts): they ask the engine what happened and pick
 * the phrase for it. A phrase that quotes a proposition takes the `lexicon`
 * last (S, M and P without it).
 */
export interface ReduccionPhrases {
	/** The lines of the list of steps. */
	steps: {
		/** «Convertir la mayor (simple)», «Reconvertir la conclusión (simple)». */
		convert: (target: Target, kind: ConversionKind) => string;
		transpose: string;
		/** A first-figure claim that held, with its mood: «Primera figura: Celarent». */
		conclude: (mood: MoodId) => string;
		/** The same before the mood is known: «Primera figura». */
		firstFigure: string;
	};
	/** What the feedback line says after an operation or a check. */
	feedback: {
		converted: (
			target: Target,
			kind: ConversionKind,
			from: Categorical,
			to: Categorical,
			lexicon?: Lexicon
		) => string;
		/** E per accidens: legitimate, but it only weakens. */
		degenerate: (from: Categorical, to: Categorical, lexicon?: Lexicon) => string;
		transposed: string;
		/** A transposition of alike premises, away from the order of the goal: the longer road. */
		transposedAlike: string;
		concluded: (mood: MoodId, conclusion: Categorical, lexicon?: Lexicon) => string;
		refusals: {
			/** `kind` is the conversion that was asked for. */
			conversion: Readonly<
				Record<
					ConversionRefusal,
					(p: Categorical, kind: ConversionKind, lexicon?: Lexicon) => string
				>
			>;
			'premises-settled': string;
			'no-conclusion': string;
		};
		/** The first-figure claim fails: the middle is not sub-prae. */
		misplaced: (figure: Exclude<Figure, 1>) => string;
		/** The first-figure claim fails: sub-prae, but not a perfect mood. */
		notLegitimate: (faults: readonly FirstFigureFault[]) => string;
		/** A legitimate operation that leaves the original conclusion out of reach. */
		deadEnd: (degenerate: boolean) => string;
		completion: {
			'no-conclusion': string;
			'needs-reconversion': (now: Categorical, goal: Categorical, lexicon?: Lexicon) => string;
			unreachable: (now: Categorical, goal: Categorical, lexicon?: Lexicon) => string;
		};
		complete: (mood: MoodId, perfect: MoodId) => string;
	};
	hints: {
		convert: (target: Target, kind: ConversionKind) => string;
		transpose: string;
		conclude: string;
		/** Nothing is left to do but to check. */
		check: string;
		deadEnd: string;
	};
	/** What a letter of the name of a mood says, as a line next to the letter. */
	letters: {
		/** The initial of a perfect mood itself. */
		perfectSelf: string;
		/** The initial of an imperfect mood: the perfect mood it is reduced to. */
		perfect: (mood: MoodId) => string;
		/** A vowel: the species of a proposition. */
		species: (of: Target, species: Species) => string;
		/** s or p: the conversion of the proposition of the preceding vowel. */
		convert: (target: Target, kind: ConversionKind) => string;
		/** m. */
		transpose: string;
		/** c, when it is not the initial. */
		absurdum: string;
	};
}

/** The table of the reduction as a language writes it (its `reduccion.ts`). */
export type ReduccionText = Widen<typeof reduccion>;

export type Reduccion = ReduccionText & ReduccionMessages;

// ----- the resolution -----------------------------------------------------------------------

export type QuestionId =
	| 'middle'
	| 'subject'
	| 'negatives'
	| 'particulars'
	| 'middleTaken'
	| 'extremes'
	| 'quality'
	| 'quantity';

export interface Question {
	id: QuestionId;
	/** The step of the algorithm, from 0. */
	step: 0 | 1 | 2 | 3;
	text: string;
	options: { id: string; label: string }[];
	/** The id of the right option. */
	answer: string;
	right: string;
	wrong: (chosen: string) => string;
}

/** How a term is taken where it stands: the short mark, and what a screen reader hears. */
export interface TermMark {
	short: string;
	full: string;
	universal: boolean;
}

/** The marks of the terms and the functions that turn an outcome of the engine of the resolution into its message. */
export interface ResolucionMessages {
	marks: Readonly<Record<Taken, TermMark>>;
	/** The line under a settled condition. */
	conditionDetail: (id: ConditionId, r: Resolution, lexicon: Lexicon) => string;
	/** The questions of the guided mode for one pair; they stop at the first condition that fails. */
	questionsFor: (r: Resolution, lexicon: Lexicon) => Question[];
	/** What the panel says when the guided exercise is over. */
	guidedClosing: (r: Resolution, lexicon: Lexicon) => string;
	/** The comment on an answer that has been checked. */
	verdictText: (verdict: Verdict, answer: Answer, r: Resolution, lexicon: Lexicon) => string;
	/** Two hints: a light one, then a pointed one. */
	hintTexts: (r: Resolution, lexicon: Lexicon) => readonly [string, string];
	/** The solution, one paragraph for each step. */
	solutionSteps: (r: Resolution, lexicon: Lexicon) => string[];
}

/** The table of the resolution as a language writes it (its `resolucion.ts`). */
export type ResolucionText = Widen<typeof resolucion>;

export type Resolucion = ResolucionText & ResolucionMessages;

// ----- the bundle ---------------------------------------------------------------------------

export interface Content {
	/** The BCP 47 tag of the language, for sorting and for folding case. */
	locale: string;
	shell: Shell;
	progreso: Progreso;
	cuadro: Cuadro;
	silogismo: SyllogismWording;
	reduccion: Reduccion;
	resolucion: Resolucion;
	/** The pairs of terms of the square. */
	terminos: readonly TermPair[];
	/** The triples of nouns of the syllogism. */
	ternas: readonly TermTriple[];
}
