/**
 * Spanish text of the reduction tool (course notes 4.5, with 3.6, 4.3 and
 * referencia-19-modos.md): the wording of a proposition over S, M and P, the
 * labels of the board, and the instructions and feedback of its three modes.
 *
 * The terms S, M and P stand alone as words in every string, so that the UI
 * can set them in italics and in their colours. Quoted propositions are in
 * guillemets.
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M and P, or a triple of nouns from the
 * bank (ternas.ts). With nouns, propositions follow the house style of the
 * square, and a term mentioned alone is the singular noun in guillemets. The
 * abstract wording does not change with this parameter; where a sentence
 * cannot carry a noun in place of a letter, the concrete case has its own
 * variant of it. The UI finds the nouns in a message by their forms, so no
 * form of the bank occurs in the fixed wording (ternas.test.ts).
 *
 * The functions at the bottom map every outcome of the engine
 * (src/lib/logic/reduction.ts, absurdum.ts) to its message; their switches end
 * in a `never` check, so a new outcome cannot be added without a message.
 */

import type { ConversionKind, ConversionRefusal } from '../logic/conversion';
import type { Absurdum } from '../logic/absurdum';
import type { Species } from '../logic/proposition';
import {
	alikePremises,
	canReach,
	inGoalOrder,
	type Board,
	type CompletionVerdict,
	type FailedFigureVerdict,
	type FirstFigureFault,
	type LetterMeaning,
	type Operation,
	type OperationResult,
	type Premise,
	type Refusal,
	type Target,
	type Traditional
} from '../logic/reduction';
import { relationBetween, subalternRole } from '../logic/square';
import {
	contradictoryOf,
	moodById,
	type Categorical,
	type Figure,
	type Mood,
	type MoodId,
	type TermId
} from '../logic/syllogism';
import type { Gender, GrammaticalNumber } from '../logic/render';
import type { TermTriple } from '../logic/triples';
import { cuadro } from './cuadro';

// ----- A. the wording of a proposition over S, M and P ----------------------------

/**
 * The terms a proposition is written with: null for the abstract S, M and P,
 * or a triple of nouns that stand for them.
 */
export type Lexicon = TermTriple | null;

export interface SpeciesWords {
	/** «Todo», «Ningún», «Algún». */
	quantifier: string;
	/** «es» or «no es». */
	copula: string;
}

const words = {
	A: { quantifier: 'Todo', copula: 'es' },
	E: { quantifier: 'Ningún', copula: 'es' },
	I: { quantifier: 'Algún', copula: 'es' },
	O: { quantifier: 'Algún', copula: 'no es' }
} as const satisfies Record<Species, SpeciesWords>;

/**
 * The same with concrete terms, in the house style of the square (render.ts):
 * plural, except E; the quantifier agrees with the gender of the subject.
 */
const concreteWords = {
	A: { quantifier: { m: 'Todos los', f: 'Todas las' }, copula: 'son', number: 'pl' },
	E: { quantifier: { m: 'Ningún', f: 'Ninguna' }, copula: 'es', number: 'sg' },
	I: { quantifier: { m: 'Algunos', f: 'Algunas' }, copula: 'son', number: 'pl' },
	O: { quantifier: { m: 'Algunos', f: 'Algunas' }, copula: 'no son', number: 'pl' }
} as const satisfies Record<
	Species,
	{ quantifier: Record<Gender, string>; copula: string; number: GrammaticalNumber }
>;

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

/** The parts of a proposition, for a component that sets each in its column. */
export function parts(p: Categorical, lexicon: Lexicon = null): PropositionParts {
	let quantifier: string;
	let copula: string;
	let subjectText: string;
	let predicateText: string;
	if (lexicon === null) {
		({ quantifier, copula } = words[p.species]);
		subjectText = p.subject;
		predicateText = p.predicate;
	} else {
		const subject = lexicon.terms[p.subject];
		const predicate = lexicon.terms[p.predicate];
		const concrete = concreteWords[p.species];
		quantifier = concrete.quantifier[subject.gender];
		copula = concrete.copula;
		subjectText = subject[concrete.number];
		predicateText = predicate[concrete.number];
	}
	return {
		quantifier,
		subject: p.subject,
		subjectText,
		copula,
		predicate: p.predicate,
		predicateText
	};
}

/** The proposition as plain text: «Todo S es P» without the guillemets. */
export function sentence(p: Categorical, lexicon: Lexicon = null): string {
	const { quantifier, subjectText, copula, predicateText } = parts(p, lexicon);
	return `${quantifier} ${subjectText} ${copula} ${predicateText}`;
}

/** The proposition in guillemets, as it is quoted inside a message. */
export function quoted(p: Categorical, lexicon: Lexicon = null): string {
	return `«${sentence(p, lexicon)}»`;
}

/**
 * A term mentioned alone inside a sentence: the letter, or the singular noun
 * in guillemets, as the course notes mention a concrete term («el medio
 * «mamífero»», notes 4.4).
 */
export function termName(t: TermId, lexicon: Lexicon = null): string {
	return lexicon === null ? t : `«${lexicon.terms[t].sg}»`;
}

/**
 * A term as the object of «tomar»: «tomaría P universalmente», but «tomaría
 * el término «mamífero» universalmente», so that the participle that follows
 * («tomado») agrees whatever the gender of the noun.
 */
function termTaken(t: TermId, lexicon: Lexicon): string {
	return lexicon === null ? t : `el término ${termName(t, lexicon)}`;
}

// ----- B. shared labels ---------------------------------------------------------------

const ordinals = { 1: '1.ª', 2: '2.ª', 3: '3.ª', 4: '4.ª' } as const satisfies Record<
	Figure,
	string
>;

/** The place of the middle in each figure (notes 4.3 §2). */
const middlePlaces = {
	1: 'sub-prae',
	2: 'prae-prae',
	3: 'sub-sub',
	4: 'prae-sub'
} as const satisfies Record<Figure, string>;

/** Where the middle stands, as it completes «el medio es ___». */
const middleWhere = {
	1: 'sujeto en la mayor y predicado en la menor',
	2: 'predicado en ambas premisas',
	3: 'sujeto en ambas premisas',
	4: 'predicado en la mayor y sujeto en la menor'
} as const satisfies Record<Figure, string>;

/** Row labels of a syllogism, as set in the role column. */
const roles = {
	major: 'Mayor',
	minor: 'Menor',
	conclusion: 'Concl.'
} as const satisfies Record<Target, string>;

/** The same, written out, for screen readers. */
const rolesFull = {
	major: 'Mayor',
	minor: 'Menor',
	conclusion: 'Conclusión'
} as const satisfies Record<Target, string>;

/** The roles inside a sentence. */
const the = {
	major: 'la mayor',
	minor: 'la menor',
	conclusion: 'la conclusión'
} as const satisfies Record<Target, string>;

/** The kind of a conversion, as in «Convertir la mayor (simple)». */
const conversionKinds = {
	simple: 'simple',
	accidental: 'por accidente'
} as const satisfies Record<ConversionKind, string>;

/** The kind as an adverb, inside a sentence: «se convierte simplemente». */
const conversionAdverbs = {
	simple: 'simplemente',
	accidental: 'por accidente'
} as const satisfies Record<ConversionKind, string>;

const terms = {
	S: 'término menor',
	M: 'medio',
	P: 'término mayor'
} as const satisfies Record<TermId, string>;

/** Spelled-out counts, for the notes of the terms switch (digits beyond). */
const countWords = [
	'cero',
	'uno',
	'dos',
	'tres',
	'cuatro',
	'cinco',
	'seis',
	'siete',
	'ocho',
	'nueve',
	'diez',
	'once',
	'doce',
	'trece',
	'catorce',
	'quince',
	'dieciséis',
	'diecisiete',
	'dieciocho',
	'diecinueve'
];

const spelled = (n: number): string => countWords[n] ?? String(n);

/** The switch between abstract and concrete terms, with the same words as in the square. */
const termsSwitch = {
	label: cuadro.ui.termsLabel,
	abstract: cuadro.actions.abstractTerms,
	concrete: cuadro.actions.concreteTerms,
	/**
	 * Under the switch, while the student has not yet done every mood with S,
	 * M and P and has not chosen the terms himself.
	 */
	pending: (done: number, total: number) => {
		const progress =
			done === 0
				? `Aún no has hecho ninguno de los ${spelled(total)} modos con S, M y P.`
				: `Has hecho ${spelled(done)} de los ${spelled(total)} modos con S, M y P.`;
		return `${progress} Cuando hayas hecho los ${spelled(total)}, los ejercicios vendrán con términos concretos.`;
	},
	/** Under the switch, once every mood has been done with S, M and P. */
	reached: (total: number) =>
		`Ya has hecho los ${spelled(total)} modos con S, M y P: ahora los ejercicios vienen con términos concretos.`
};

/** One entry of the term legend: the term as shown, and its role after it. */
export interface LegendEntry {
	/** «S», or the noun: «gato». */
	term: string;
	/** «término menor», or with a noun «· término menor». */
	role: string;
}

const shared = {
	/** «2.ª figura». */
	figure: (f: Figure) => `${ordinals[f]} figura`,
	/** Headings of the figures in «Los modos». */
	figureNames: {
		1: 'Primera figura',
		2: 'Segunda figura',
		3: 'Tercera figura',
		4: 'Cuarta figura'
	} satisfies Record<Figure, string>,
	middlePlaces,
	roles,
	rolesFull,
	the,
	terms,
	termsSwitch,
	conversionKinds,
	original: 'Silogismo original',
	working: 'Tu reducción',
	/** The empty conclusion row of the working copy. */
	noConclusion: 'aún sin conclusión',
	/** The row under the conclusion drawn, once it has been converted. */
	reconverted: 'Conclusión reconvertida',
	goal: 'Meta: primera figura',
	/** Text alternative of the small sketch of sub-prae next to the goal. */
	goalSketch: 'El medio, sujeto en la mayor y predicado en la menor: sub-prae.',
	/** Accessible name of the arrow from the conclusion drawn to the reconverted one. */
	reconversionArrow: (kind: ConversionKind) => `Conversión ${conversionKinds[kind]}`,
	/** Screen-reader text of a row of the working copy: «Menor: Ningún S es M, seleccionada». */
	rowLabel: (
		role: Target | 'reconverted',
		p: Categorical | null,
		selected = false,
		lexicon: Lexicon = null
	) => {
		const name = role === 'reconverted' ? 'Conclusión reconvertida' : rolesFull[role];
		const text = p === null ? `${name}: todavía vacía` : `${name}: ${sentence(p, lexicon)}`;
		return selected ? `${text}, seleccionada` : text;
	},
	/** Screen-reader text of the term legend: «S, término menor», «gato, término menor». */
	termLabel: (t: TermId, lexicon: Lexicon = null) =>
		`${lexicon === null ? t : lexicon.terms[t].sg}, ${terms[t]}`,
	/** The visible legend of a term: «S término menor», «gato · término menor». */
	legendEntry: (t: TermId, lexicon: Lexicon = null): LegendEntry =>
		lexicon === null
			? { term: t, role: terms[t] }
			: { term: lexicon.terms[t].sg, role: `· ${terms[t]}` },
	next: 'Siguiente modo',
	restart: 'Empezar de nuevo'
};

// ----- C. reducción directa -----------------------------------------------------------

/** «convierte simplemente la mayor», «reconvierte por accidente la conclusión». */
function convertImperative(target: Target, kind: ConversionKind): string {
	const verb = target === 'conclusion' ? 'reconvierte' : 'convierte';
	return `${verb} ${conversionAdverbs[kind]} ${the[target]}`;
}

/** The converse that a refused conversion would give, with the quantity kept. */
function swapped(p: Categorical): Categorical {
	return { species: p.species, subject: p.predicate, predicate: p.subject };
}

/**
 * Why a species does not admit a conversion (notes 3.6 §4). `kind` is the
 * conversion that was asked for. With nouns, the term taken universally is
 * «el término «mamífero»», so that «tomado» agrees with it.
 */
const conversionRefusals = {
	'a-not-simple': (p: Categorical, _kind?: ConversionKind, lexicon: Lexicon = null) =>
		`La A no se convierte simplemente: ${quoted(swapped(p), lexicon)} tomaría ${termTaken(p.predicate, lexicon)} universalmente, cuando en ${quoted(p, lexicon)} solo está tomado particularmente.`,
	'i-not-accidental': () =>
		'La I no se convierte por accidente: esa conversión rebaja una universal a particular, y la I ya es particular.',
	'o-not-convertible': (p: Categorical, kind: ConversionKind, lexicon: Lexicon = null) =>
		kind === 'simple'
			? `La O no se convierte, ni simplemente ni por accidente: ${quoted(swapped(p), lexicon)} tomaría ${termTaken(p.subject, lexicon)} universalmente, cuando en ${quoted(p, lexicon)} solo está tomado particularmente.`
			: 'La O no se convierte, ni simplemente ni por accidente: la conversión por accidente rebaja una universal a particular, y la O ya es particular.'
} as const satisfies Record<
	ConversionRefusal,
	(p: Categorical, kind: ConversionKind, lexicon?: Lexicon) => string
>;

/** The special laws of the first figure (notes 4.3 §2), as they complete «donde ___». */
const firstFigureLaws = {
	'major-particular': 'la mayor no puede ser particular',
	'minor-negative': 'la menor no puede ser negativa'
} as const satisfies Record<FirstFigureFault, string>;

const directa = {
	title: 'Reducción directa',
	instructions:
		'Lleva el silogismo a un modo de la primera figura con los mismos términos: convierte y transpón las premisas hasta que el medio quede sub-prae. La reducción termina cuando llegas a la conclusión original.',

	panel: {
		/** Panel heading with nothing selected. */
		convertHeading: 'Convertir',
		/** Panel heading with a proposition selected: «Convertir la mayor». */
		convert: (t: Target) => `Convertir ${the[t]}`,
		/** Shown with nothing selected. */
		prompt: 'Selecciona una proposición para convertirla.',
		simple: 'Simplemente',
		accidental: 'Por accidente',
		premises: 'Las premisas',
		transpose: 'Transponer',
		conclude: 'Ya está en primera figura',
		check: 'Comprobar la reducción',
		next: shared.next
	},

	steps: {
		heading: 'Pasos',
		none: 'Todavía no has dado ningún paso.',
		undo: 'Deshacer',
		restart: shared.restart,
		/** «Convertir la mayor (simple)», «Reconvertir la conclusión (simple)». */
		convert: (t: Target, k: ConversionKind) =>
			`${t === 'conclusion' ? 'Reconvertir' : 'Convertir'} ${the[t]} (${conversionKinds[k]})`,
		transpose: 'Transponer las premisas',
		/** «Primera figura: Celarent». */
		conclude: (mood: MoodId) => `Primera figura: ${moodById(mood).name}`
	},

	help: {
		hint: 'Pista',
		solution: 'Ver la solución',
		letters: 'Las letras del nombre'
	},

	/** The list from which the student picks the mood to reduce. */
	picker: {
		toggle: 'Elegir otro modo',
		/** Name of the group of moods, for assistive technology. */
		label: 'Modos que se reducen directamente'
	},

	feedback: {
		/** A conversion applied, on a premise or on the conclusion. */
		converted: (
			t: Target,
			k: ConversionKind,
			from: Categorical,
			to: Categorical,
			lexicon: Lexicon = null
		) =>
			t === 'conclusion'
				? `La conclusión ${quoted(from, lexicon)} se reconvierte ${conversionAdverbs[k]} en ${quoted(to, lexicon)}.`
				: `${t === 'major' ? 'La mayor' : 'La menor'}, ${quoted(from, lexicon)}, se convierte ${conversionAdverbs[k]} en ${quoted(to, lexicon)}.`,
		/** E por accidente: legitimate, but it only weakens (notes 3.6, «conversiones degeneradas»). */
		degenerate: (from: Categorical, to: Categorical, lexicon: Lexicon = null) =>
			`${quoted(from, lexicon)} se convierte por accidente en ${quoted(to, lexicon)}. Esa conversión existe, pero no es útil: solo debilita la proposición.`,
		/** Deliberately silent about the conclusion: the student must notice that it will need reconverting. */
		transposed:
			'Premisas transpuestas: la que era la menor hace ahora de mayor, y la mayor de menor.',
		/**
		 * A transposition of premises that are alike (the same species, the middle
		 * in the same place: Darapti), away from the order of the original
		 * conclusion. It is the longer road: it says so, without saying which the
		 * shorter one is.
		 */
		transposedAlike:
			'Premisas transpuestas: la que era la menor hace ahora de mayor, y la mayor de menor. En un modo como este, con las dos premisas de la misma especie y el medio en el mismo lugar, el orden de las premisas no importa para la validez. Desde aquí la reducción sigue siendo posible, pero hay un camino más corto, sin transponer.',
		/** The first-figure claim holds. */
		concluded: (mood: MoodId, conclusion: Categorical, lexicon: Lexicon = null) =>
			`Así es: el medio está sub-prae y las premisas forman un ${moodById(mood).name}, que concluye ${quoted(conclusion, lexicon)}.`,
		refusals: {
			conversion: conversionRefusals,
			'premises-settled':
				'La conclusión ya está sacada: las premisas no se modifican más. Para cambiarlas, deshaz los pasos necesarios.',
			'no-conclusion':
				'Aún no hay conclusión que convertir: la conclusión se saca cuando las premisas forman un modo de la primera figura.'
		},
		/** The first-figure claim fails: the middle is not sub-prae. The one message that names the figure. */
		misplaced: (f: Exclude<Figure, 1>) =>
			`El medio aún no está sub-prae: es ${middleWhere[f]}, así que las premisas están en la ${ordinals[f]} figura (${middlePlaces[f]}).`,
		/** The first-figure claim fails: sub-prae, but not one of the four perfect moods. */
		notLegitimate: (faults: readonly FirstFigureFault[]) => {
			const lead =
				'El medio está sub-prae, pero las premisas no forman un modo legítimo de la primera figura';
			const major = faults.includes('major-particular');
			const minor = faults.includes('minor-negative');
			if (major && minor)
				return `${lead}, donde la mayor no puede ser particular, ni la menor negativa.`;
			if (major) return `${lead}, donde ${firstFigureLaws['major-particular']}.`;
			if (minor) return `${lead}, donde ${firstFigureLaws['minor-negative']}.`;
			return `${lead}.`;
		},
		/** Said at once after a legitimate operation that leaves the original conclusion out of reach. */
		deadEnd: (degenerate: boolean) =>
			degenerate
				? 'La E se convierte por accidente, pero esa conversión no es útil: debilita la proposición, y desde aquí ya no se llega a la conclusión original. Deshaz el último paso.'
				: 'El paso es legítimo, pero desde aquí ya no se puede llegar a la conclusión original. Deshaz el último paso.',
		completion: {
			'no-conclusion':
				'La reducción aún no está terminada: las premisas todavía no han dado ninguna conclusión.',
			/** «Falta reconvertir la conclusión»; which conversion is left to the hint. */
			'needs-reconversion': (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`Falta reconvertir la conclusión: ${quoted(now, lexicon)} todavía no es la conclusión original, ${quoted(goal, lexicon)}.`,
			unreachable: (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`De ${quoted(now, lexicon)} ya no se puede llegar a la conclusión original, ${quoted(goal, lexicon)}. Deshaz pasos o empieza de nuevo.`
		},
		/** The reduction is finished. */
		complete: (mood: MoodId, perfect: MoodId) =>
			`Reducción completa: ${moodById(mood).name} se reduce a ${moodById(perfect).name}, con los mismos términos.`,
		/**
		 * After a valid reduction that is not the traditional one (only Darapti and
		 * Bamalip allow it); the page then lists the traditional steps.
		 */
		traditional: (mood: MoodId, perfect: MoodId) =>
			`Tu reducción es válida, aunque no es la tradicional. La tradicional reduce ${moodById(mood).name} a ${moodById(perfect).name} con estos pasos:`,
		/** After «Ver la solución». */
		solutionShown: 'Se muestra la solución: repasa sus pasos.'
	},

	/** The hint for each kind of next operation (`hint` in reduction.ts). */
	hints: {
		convert: (t: Target, k: ConversionKind) => `Pista: ${convertImperative(t, k)}.`,
		transpose: 'Pista: transpón las premisas.',
		conclude: 'Pista: las premisas ya están en la primera figura.',
		check: 'Pista: ya tienes la conclusión original. Comprueba la reducción.',
		deadEnd:
			'Pista: desde aquí ya no se puede llegar a la conclusión original. Deshaz pasos o empieza de nuevo.'
	},

	/** The letters of the name (notes 4.3 §4 and the box of 4.5 §2). */
	letters: {
		heading: 'Las letras del nombre',
		optional:
			'Las letras del nombre son un recurso opcional: indican cómo reducir el modo, pero se puede reducir sin ellas.',
		/** Screen-reader text of the spelled name. */
		spelled: (mood: MoodId) => `Las letras de ${moodById(mood).name}`
	}
};

/** What one letter of a name says, as a line of the list next to the letter. */
export function letterText(meaning: LetterMeaning, mood: Mood): string {
	switch (meaning.type) {
		case 'perfect':
			return meaning.mood === mood.id
				? 'la inicial de un modo perfecto: no hay nada que reducir'
				: `el modo perfecto al que se reduce: ${moodById(meaning.mood).name}`;
		case 'species':
			return `${the[meaning.of]}: ${meaning.species}, ${cuadro.species[meaning.species].name}`;
		case 'convert':
			return `${meaning.target === 'conclusion' ? 'reconvertir' : 'convertir'} ${conversionAdverbs[meaning.kind]} ${the[meaning.target]}`;
		case 'transpose':
			return 'transponer las premisas (mutare)';
		case 'absurdum':
			return 'solo cabe la reducción ad absurdum';
		default: {
			const unreachable: never = meaning;
			return unreachable;
		}
	}
}

/** The label of an operation in the list of steps. `perfect` names the mood a claim reached. */
export function stepLabel(operation: Operation, perfect: MoodId | null): string {
	switch (operation.type) {
		case 'convert':
			return directa.steps.convert(operation.target, operation.kind);
		case 'transpose':
			return directa.steps.transpose;
		case 'conclude':
			return perfect === null ? 'Primera figura' : directa.steps.conclude(perfect);
		default: {
			const unreachable: never = operation;
			return unreachable;
		}
	}
}

/** The reason a refused operation was refused. `before` is the board it was tried on. */
export function refusalText(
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
			return conversionRefusals[refusal.why](p, operation.kind, lexicon);
		}
		case 'premises-settled':
			return directa.feedback.refusals['premises-settled'];
		case 'no-conclusion':
			return directa.feedback.refusals['no-conclusion'];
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
			return directa.feedback.misplaced(verdict.figure);
		case 'not-legitimate':
			return directa.feedback.notLegitimate(verdict.faults);
		default: {
			const unreachable: never = verdict;
			return unreachable;
		}
	}
}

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

export function operationFeedback(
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
		return { outcome: 'dead-end', text: directa.feedback.deadEnd(result.degenerate) };
	}
	switch (operation.type) {
		case 'convert': {
			const from = before[operation.target];
			const to = after[operation.target];
			if (from === null || to === null) throw new Error('A conversion needs a proposition');
			const text = result.degenerate
				? directa.feedback.degenerate(from, to, lexicon)
				: directa.feedback.converted(operation.target, operation.kind, from, to, lexicon);
			return { outcome: 'applied', text };
		}
		case 'transpose': {
			const longer = alikePremises(after) && !inGoalOrder(after, goal);
			return {
				outcome: 'applied',
				text: longer ? directa.feedback.transposedAlike : directa.feedback.transposed
			};
		}
		case 'conclude': {
			if (after.perfect === null || after.conclusion === null) {
				throw new Error('A claim that holds draws a conclusion');
			}
			return {
				outcome: 'concluded',
				text: directa.feedback.concluded(after.perfect, after.conclusion, lexicon)
			};
		}
		default: {
			const unreachable: never = operation;
			return unreachable;
		}
	}
}

/** The answer to «Comprobar la reducción». */
export function completionText(
	verdict: CompletionVerdict,
	mood: Mood,
	board: Board,
	goal: Categorical,
	lexicon: Lexicon = null
): string {
	if (verdict.ok) {
		if (board.perfect === null) throw new Error('A complete reduction has a perfect mood');
		return directa.feedback.complete(mood.id, board.perfect);
	}
	switch (verdict.reason) {
		case 'no-conclusion':
			return directa.feedback.completion['no-conclusion'];
		case 'needs-reconversion':
		case 'unreachable': {
			if (board.conclusion === null) throw new Error('The verdict needs a conclusion');
			return directa.feedback.completion[verdict.reason](board.conclusion, goal, lexicon);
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
export function hintText(next: Operation | null, complete: boolean): string {
	if (next === null) return complete ? directa.hints.check : directa.hints.deadEnd;
	switch (next.type) {
		case 'convert':
			return directa.hints.convert(next.target, next.kind);
		case 'transpose':
			return directa.hints.transpose;
		case 'conclude':
			return directa.hints.conclude;
		default: {
			const unreachable: never = next;
			return unreachable;
		}
	}
}

// ----- D. reducción ad absurdum -------------------------------------------------------

/**
 * Why a proposition over the terms of the conclusion, other than its
 * contradictory, does not suppose the conclusion false. Uses the vocabulary of
 * the square (notes 3.5).
 */
function notTheSupposition(chosen: Categorical, conclusion: Categorical, lexicon: Lexicon): string {
	if (chosen.species === conclusion.species) {
		return `${quoted(chosen, lexicon)} es la conclusión misma. Suponerla falsa es tomar su contradictoria.`;
	}
	const relation = relationBetween(chosen.species, conclusion.species);
	const name = cuadro.relationOf(chosen.species, conclusion.species);
	const lead = `${quoted(chosen, lexicon)} es la ${name} de la conclusión`;
	const take = 'Hay que tomar la contradictoria de la conclusión.';
	switch (relation) {
		case 'contradictory':
			throw new Error('The contradictory is the right answer');
		case 'contrary':
			return `${lead}: pueden ser falsas las dos a la vez, así que suponerla dice más que negar la conclusión. ${take}`;
		case 'subcontrary':
			return `${lead}: pueden ser verdaderas las dos a la vez, así que suponerla no niega la conclusión. ${take}`;
		case 'subalternation':
			return subalternRole(chosen.species) === 'subalternant'
				? `${lead}: si fuera verdadera, también lo sería la conclusión. ${take}`
				: `${lead}: pueden ser verdaderas las dos a la vez, así que suponerla no niega la conclusión. ${take}`;
		default: {
			const unreachable: never = relation;
			return unreachable;
		}
	}
}

const absurdum = {
	title: 'Reducción ad absurdum',
	instructions:
		'Baroco y Bocardo solo se reducen ad absurdum. Supón falsa la conclusión y muestra que, con las premisas concedidas, eso lleva a una contradicción.',

	/** The four steps, as named in the stepper. */
	stepNames: [
		'Negar la conclusión',
		'La premisa que se refuta',
		'Armar el Barbara',
		'La contradicción'
	] as const,
	/** «Paso 2». */
	step: (n: number) => `Paso ${n}`,
	/** Screen-reader text of the stepper: «Paso 2 de 4: La premisa que se refuta». */
	stepOf: (n: number, total: number, name: string) => `Paso ${n} de ${total}: ${name}`,
	/** Screen-reader state of a step already done. */
	stepDone: 'hecho',

	/** Tags of the rows. */
	tags: {
		granted: 'concedida',
		refuted: 'se refuta',
		supposedFalse: 'se supone falsa',
		grantedPremise: 'premisa concedida',
		supposition: 'contradictoria de la conclusión'
	},
	newSyllogism: 'Silogismo nuevo',
	contradicts: 'contradice',
	/** Labels of the two premises as answers. */
	premises: { major: 'La mayor', minor: 'La menor' } satisfies Record<Premise, string>,

	/** Step 1: the contradictory of the conclusion, among the four species over its terms. */
	negate: {
		prompt: (conclusion: Categorical, lexicon: Lexicon = null) =>
			`Supón que la conclusión ${quoted(conclusion, lexicon)} es falsa. ¿Qué proposición tienes que tomar entonces como verdadera?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correcto: ${quoted(a.supposition, lexicon)} es la contradictoria de la conclusión. Si la conclusión es falsa, su contradictoria es verdadera.`,
		wrong: (chosen: Categorical, a: Absurdum, lexicon: Lexicon = null) =>
			notTheSupposition(chosen, a.original.conclusion, lexicon)
	},

	/** Step 2: the premise that will be refuted. */
	refute: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.supposition, lexicon)} se combinará con una de las premisas, que se conserva, para refutar la otra. ¿Qué premisa se refuta?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correcto: se refuta ${the[a.refuted]}, la premisa en O. Su contradictoria, ${quoted(contradictoryOf(a.original[a.refuted]), lexicon)}, es una A, y será la conclusión del Barbara.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) => {
			const contradictory = contradictoryOf(a.original[chosen]);
			return `La contradictoria de ${the[chosen]}, ${quoted(contradictory, lexicon)}, es una ${contradictory.species}, y en un Barbara todo está en A. Se refuta la premisa en O.`;
		}
	},

	/** Step 3: the premise kept and the supposition as major and minor of the Barbara. */
	place: {
		prompt:
			'Arma el Barbara con la premisa concedida y la contradictoria de la conclusión. ¿Cuál de las dos hace de mayor?',
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correcto: ${quoted(a.syllogism.major, lexicon)} hace de mayor y ${quoted(a.syllogism.minor, lexicon)} de menor. El medio, ${termName(a.middle, lexicon)}, queda sub-prae.`,
		/** The truco of notes 4.5 §5: the roles are read off the conclusion to be reached. */
		wrong: (a: Absurdum, lexicon: Lexicon = null) =>
			`Así el medio, ${termName(a.middle, lexicon)}, no queda sub-prae. El Barbara ha de concluir ${quoted(a.syllogism.conclusion, lexicon)}: su predicado, ${termName(a.syllogism.conclusion.predicate, lexicon)}, es el término mayor, y hace de mayor la premisa que lo tiene.`
	},

	/** Step 4: the premise the conclusion of the Barbara contradicts. */
	contradiction: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`El Barbara concluye ${quoted(a.syllogism.conclusion, lexicon)}. ¿Qué premisa concedida contradice?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correcto: ${quoted(a.syllogism.conclusion, lexicon)} es la contradictoria de ${the[a.refuted]}, ${quoted(a.original[a.refuted], lexicon)}.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.syllogism.conclusion, lexicon)} no contradice ${the[chosen]}, ${quoted(a.original[chosen], lexicon)}: no tienen los mismos términos. Dos contradictorias tienen los mismos términos y difieren a la vez en cualidad y en cantidad.`
	},

	/** The closing, under the two propositions that clash. */
	absurd: 'Absurdo',
	closing: (a: Absurdum, lexicon: Lexicon = null) =>
		`Absurdo: ${the[a.refuted]} se había concedido como verdadera, y el Barbara concluye su contradictoria. Luego la conclusión ${quoted(a.original.conclusion, lexicon)} no podía ser falsa.`,
	/** Why these two moods have no direct reduction (notes 4.5 §4). */
	noDirect: (mood: Mood, a: Absurdum) =>
		`${mood.name} no se reduce directamente: ${the[a.refuted]} está en O, y la O no se convierte, así que el medio no puede llevarse a sub-prae.`,
	complete: (mood: MoodId) =>
		`Reducción completa: la validez de ${moodById(mood).name} queda probada ad absurdum, mediante un Barbara.`,
	next: shared.next,
	restart: shared.restart
};

// ----- E. los modos -----------------------------------------------------------------

const modos = {
	title: 'Los modos',
	intro:
		'Los diecinueve modos legítimos, por figura, con la reducción de cada modo imperfecto. Es una tabla de consulta: no se pide memorizar los nombres, sino saber reducir.',
	/** One line under each figure heading (referencia-19-modos.md). */
	schemes: {
		1: 'El medio es sujeto en la mayor y predicado en la menor. Son los modos perfectos.',
		2: 'El medio es predicado en las dos premisas. La conclusión es siempre negativa.',
		3: 'El medio es sujeto en las dos premisas. La conclusión es siempre particular.',
		4: 'El medio es predicado en la mayor y sujeto en la menor: es la primera figura invertida.'
	} satisfies Record<Figure, string>,
	/** Heading of a figure: «Segunda figura (prae-prae)». */
	figureHeading: (f: Figure) => `${shared.figureNames[f]} (${middlePlaces[f]})`,
	/** Accessible name of the list of the moods. */
	listLabel: 'Los diecinueve modos',
	/** Next to the name of a mood: «vocales A-E-E». */
	vowels: (mood: Mood) => `vocales ${mood.vowels.join('-')}`,
	perfect: 'Modo perfecto',
	perfectNote: 'Es un modo perfecto: no hay nada que reducir.',
	/** Heading of the steps of a direct reduction. */
	reductionHeading: 'Reducción',
	/** Before the steps of a direct reduction (reuse `directa.steps` for each step). */
	reducesTo: (mood: MoodId, perfect: MoodId) =>
		`${moodById(mood).name} se reduce a ${moodById(perfect).name}.`,
	/** Over the first-figure syllogism a direct reduction arrives at. */
	reduced: 'Silogismo reducido',
	absurdumOnly: 'Solo ad absurdum',
	/** Baroco and Bocardo, in one sentence. */
	absurdumSummary: (a: Absurdum, lexicon: Lexicon = null) =>
		`Se supone falsa la conclusión: ${quoted(a.supposition, lexicon)}. Con ${the[a.kept]} forma un Barbara que concluye ${quoted(a.syllogism.conclusion, lexicon)}, la contradictoria de ${the[a.refuted]}.`,
	/** The consonants (notes 4.5 §2, box). */
	consonants: {
		heading: 'Las consonantes',
		optional: directa.letters.optional,
		initial: 'La inicial (B, C, D, F) señala el modo perfecto al que se reduce.',
		s: 's: convertir simplemente la proposición de la vocal anterior.',
		p: 'p: convertirla por accidente.',
		m: 'm: transponer las premisas (mutare).',
		c: 'c, fuera de la inicial: solo cabe la reducción ad absurdum.'
	},
	/** Said to a screen reader when a mood is chosen: what the page now shows of it. */
	announce: (mood: Mood, traditional: Traditional): string => {
		switch (traditional.kind) {
			case 'perfect':
				return `${mood.name}: modo perfecto.`;
			case 'direct':
				return `${mood.name} se reduce a ${moodById(traditional.reduction.perfect).name}.`;
			case 'absurdum':
				return `${mood.name}: solo ad absurdum.`;
			default: {
				const unreachable: never = traditional;
				return unreachable;
			}
		}
	}
};

export const reduccion = {
	words,
	shared,
	directa,
	absurdum,
	modos
} as const;
