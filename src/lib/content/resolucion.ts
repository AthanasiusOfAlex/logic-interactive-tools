/**
 * Spanish text of the resolution tool (course notes 4.4, with the laws of 4.2
 * and the figures of 4.3): the labels of the card and of the conditions, the
 * questions of the guided mode, the comments on an answer of the free mode,
 * the hints, the solution and the texts of the consultation page.
 *
 * Every function that writes a proposition or a term takes a `lexicon`: null
 * for the abstract S, M and P (the consultation page), or the triple of nouns
 * of an exercise, keyed by the roles of its premises. With nouns a term
 * mentioned alone is the singular noun in guillemets, treated as masculine
 * («el término «planta»»), as the notes do. With null nothing is said about
 * the truth of a proposition. The UI finds the terms in a message by their
 * forms, so no form of the bank occurs in the fixed wording.
 *
 * The functions map every outcome of the engine (src/lib/logic/resolution.ts)
 * to its message; their switches end in a `never` check, so a new outcome
 * cannot be added without a message.
 */

import { qualityOf, quantityOf, type Quality, type Species } from '../logic/proposition';
import {
	takenAs,
	type Answer,
	type ConditionId,
	type Resolution,
	type Taken,
	type Verdict
} from '../logic/resolution';
import { placeOf, type Categorical, type Figure, type TermId } from '../logic/syllogism';
import { holds } from '../logic/triples';
import { parts, quoted, termName, termTaken, type Lexicon } from './silogismo';

// ----- small words ---------------------------------------------------------------------

/**
 * The one name for an amplified minor term. The notes name only the «mayor
 * ilícito»; whether to call this the «menor ilícito» is for the author.
 */
const amplifiesMinor = 'ampliaría el término menor (ley 2)';

const adverbs = {
	universal: 'universalmente',
	particular: 'particularmente'
} as const satisfies Record<Taken, string>;

const quantityWords = {
	universal: 'universal',
	particular: 'particular'
} as const satisfies Record<Taken, string>;

const figureWords = {
	1: 'primera',
	2: 'segunda',
	3: 'tercera',
	4: 'cuarta'
} as const satisfies Record<Figure, string>;

type Which = 'major' | 'minor';

const WHICH: readonly Which[] = ['major', 'minor'];

/** The premises inside a sentence, and at its start. */
const the = { major: 'la mayor', minor: 'la menor' } as const satisfies Record<Which, string>;
const The = { major: 'La mayor', minor: 'La menor' } as const satisfies Record<Which, string>;

/** A clause made a sentence: capital initial and full stop. */
const sentenceOf = (clause: string): string =>
	`${clause.charAt(0).toLocaleUpperCase('es')}${clause.slice(1)}.`;

// ----- how a term stands in a premise ---------------------------------------------------

/** «sujeto de una universal», «predicado de una afirmativa»… (notes 4.2 §3). */
function standing(p: Categorical, term: TermId): string {
	if (placeOf(p, term) === 'subject') {
		return quantityOf(p.species) === 'universal'
			? 'sujeto de una universal'
			: 'sujeto de una particular';
	}
	return qualityOf(p.species) === 'affirmative'
		? 'predicado de una afirmativa'
		: 'predicado de una negativa';
}

/** ««Todos los…»», ««Algún…»»: the quantifier a premise opens with. */
function opening(p: Categorical, lexicon: Lexicon): string {
	return `«${parts(p, lexicon).quantifier}…»`;
}

/** «En la mayor, «mamífero» es sujeto de una universal: está tomado universalmente.» */
function takenIn(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	return `En ${the[which]}, ${termName(term, lexicon)} es ${standing(p, term)}: está tomado ${adverbs[takenAs(p, term)]}.`;
}

/**
 * Why a term is taken as it is in a premise, by what the premise says: its
 * quantifier for the subject, its quality for the predicate, with the warning
 * that a «Todo» does not reach the predicate.
 */
function explainTaken(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	const name = termName(term, lexicon);
	if (placeOf(p, term) === 'subject') {
		return `${The[which]} empieza por ${opening(p, lexicon)}: su sujeto, ${name}, está tomado ${adverbs[takenAs(p, term)]}.`;
	}
	if (p.species === 'A') {
		return `Aunque ${the[which]} diga ${opening(p, lexicon)}, ${name} es su predicado, y el predicado de una afirmativa se toma particularmente.`;
	}
	const quality = qualityOf(p.species) === 'negative' ? 'negativa' : 'afirmativa';
	return `En ${the[which]}, ${name} es predicado de una ${quality}, y el predicado de una ${quality} se toma ${adverbs[takenAs(p, term)]}.`;
}

/** How a negative premise shows it: «empieza por «Ningún…»», «dice «no son»». */
function negativeMark(p: Categorical, lexicon: Lexicon): string {
	return p.species === 'E'
		? `empieza por ${opening(p, lexicon)}`
		: `dice «${parts(p, lexicon).copula}»`;
}

const negativesOf = (r: Resolution): Which[] =>
	WHICH.filter((w) => qualityOf(r[w].species) === 'negative');

const particularsOf = (r: Resolution): Which[] =>
	WHICH.filter((w) => quantityOf(r[w].species) === 'particular');

/** The negative premise of a pair that has one. */
function theNegative(r: Resolution): Which {
	const [which] = negativesOf(r);
	if (which === undefined) throw new Error('The premises have no negative');
	return which;
}

/**
 * An A major with P as its subject, beside a negative minor (Camestres,
 * Camenes, Baroco, and AO-4): nothing is amplified, though the major is
 * affirmative and a premise negative.
 */
const subjectOfUniversalAffirmative = (r: Resolution): boolean =>
	r.conditions.extremes.place === 'subject' && r.major.species === 'A';

// ----- the conditions --------------------------------------------------------------------

function negativesClause(r: Resolution): string {
	const negatives = negativesOf(r);
	switch (negatives.length) {
		case 0:
			return 'las dos premisas son afirmativas';
		case 1:
			return `solo una premisa es negativa, ${the[negatives[0]]}`;
		default:
			return 'las dos premisas son negativas, y de dos negativas no se sigue nada (ley 5)';
	}
}

function particularsClause(r: Resolution): string {
	const particulars = particularsOf(r);
	switch (particulars.length) {
		case 0:
			return 'las dos premisas son universales';
		case 1:
			return `solo una premisa es particular, ${the[particulars[0]]}`;
		default:
			return 'las dos premisas son particulares, y de dos particulares no se sigue nada (ley 8)';
	}
}

/** How the middle stands in the two premises, and whether it mediates (ley 4). */
function middleText(r: Resolution, lexicon: Lexicon): string {
	const c = r.conditions.middle;
	const name = termName(r.middle, lexicon);
	const inMajor = standing(r.major, r.middle);
	const inMinor = standing(r.minor, r.middle);
	const both =
		inMajor === inMinor
			? `${inMajor} en las dos premisas`
			: `${inMajor} en la mayor y ${inMinor} en la menor`;
	if (!c.met) {
		return `El medio, ${name}, es ${both}: está tomado particularmente las dos veces, y no media (ley 4).`;
	}
	if (c.inMajor === 'universal' && c.inMinor === 'universal') {
		return `El medio, ${name}, es ${both}: está tomado universalmente las dos veces, y media (ley 4).`;
	}
	const which: Which = c.inMajor === 'universal' ? 'major' : 'minor';
	return `El medio, ${name}, es ${standing(r[which], r.middle)} en ${the[which]}: está tomado universalmente, y basta una vez para que medie (ley 4).`;
}

/** Why nothing is amplified. */
function extremesMet(r: Resolution, lexicon: Lexicon): string {
	if (!r.conditions.extremes.needed) {
		return r.conclusion !== null
			? 'Sin premisa negativa, la conclusión es afirmativa y no toma universalmente su predicado: no hay nada que comprobar.'
			: 'Sin premisa negativa, una conclusión sería afirmativa y no tomaría universalmente su predicado: no hay nada que comprobar.';
	}
	const P = termName(r.majorTerm, lexicon);
	const may =
		r.conclusion !== null
			? 'La conclusión, negativa, puede tomarlo así sin ampliarlo (ley 2).'
			: 'Una conclusión negativa podría tomarlo así sin ampliarlo (ley 2).';
	if (subjectOfUniversalAffirmative(r)) {
		return `La mayor es afirmativa, pero ${P} es su sujeto, no su predicado: como sujeto de una universal, está tomado universalmente. ${may}`;
	}
	return `En la mayor, ${P} es ${standing(r.major, r.majorTerm)}: está tomado universalmente. ${may}`;
}

/** Where to see, in the major, that P is taken particularly. */
function majorWhere(r: Resolution, lexicon: Lexicon): string {
	const P = termName(r.majorTerm, lexicon);
	const trap = r.conditions.extremes.trap;
	switch (trap) {
		case 'particular-subject':
			return `la mayor empieza por ${opening(r.major, lexicon)}: su sujeto, ${P}, está tomado particularmente`;
		case 'predicate-of-particular':
			return `en la mayor ${P} es predicado de una afirmativa: está tomado particularmente`;
		case 'predicate-of-universal':
			return `en la mayor, aunque diga ${opening(r.major, lexicon)}, ${P} es predicado de una afirmativa: está tomado particularmente`;
		case null:
			throw new Error('The major term is not amplified');
		default: {
			const unreachable: never = trap;
			return unreachable;
		}
	}
}

/** The illicit major (ley 2), in full. */
function extremesFault(r: Resolution, lexicon: Lexicon): string {
	const lead =
		r.conditions.negatives.count === 2 ? 'Con dos premisas negativas' : 'Con una premisa negativa';
	return `${lead}, la conclusión sería negativa y tomaría ${termTaken(r.majorTerm, lexicon)} universalmente. Pero ${majorWhere(r, lexicon)}. El término mayor se ampliaría: es el mayor ilícito (ley 2).`;
}

/** Why a condition is met, or why it fails, in full sentences. */
function conditionText(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return sentenceOf(negativesClause(r));
		case 'particulars':
			return sentenceOf(particularsClause(r));
		case 'middle':
			return middleText(r, lexicon);
		case 'extremes':
			return r.conditions.extremes.met ? extremesMet(r, lexicon) : extremesFault(r, lexicon);
		default: {
			const unreachable: never = id;
			return unreachable;
		}
	}
}

/** Why a condition fails, as the end of «no hay conclusión, porque ___». */
function shortFault(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'de dos negativas no se sigue nada (ley 5)';
		case 'particulars':
			return 'de dos particulares no se sigue nada (ley 8)';
		case 'middle':
			return `el medio, ${termName(r.middle, lexicon)}, no está tomado universalmente ninguna vez (ley 4)`;
		case 'extremes':
			return `el término mayor, ${termName(r.majorTerm, lexicon)}, se ampliaría: es el mayor ilícito (ley 2)`;
		default: {
			const unreachable: never = id;
			return unreachable;
		}
	}
}

/**
 * The line under a settled condition. Where there is a conclusion, the fourth
 * adds that the minor term is safe, which is the other half of the law.
 */
export function conditionDetail(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	const text = conditionText(id, r, lexicon);
	return id === 'extremes' && r.conclusion !== null
		? `${text} El término menor queda a salvo si se sigue el paso 4.`
		: text;
}

// ----- what is said where there is no conclusion -------------------------------------------

function moodLine(r: Resolution): string {
	return r.mood === null ? '' : `Es ${r.mood.name}, de la ${figureWords[r.figure]} figura.`;
}

/** The eight pairs that conclude with the premises transposed (notes 4.4, «Nota al margen»). */
function reversedNote(r: Resolution, lexicon: Lexicon): string {
	if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
	return `Con las premisas en el otro orden, en cambio, sí concluyen: ${quoted(r.reversed.conclusion, lexicon)} (es ${r.reversed.mood.name}). El orden de las premisas no importa para la validez, pero por convención decide cuál es el sujeto de la conclusión: el extremo de la menor.`;
}

/** The conclusion that tempts, by the facts of the nouns (notes 4.4 §4). */
function temptingNote(r: Resolution, lexicon: NonNullable<Lexicon>): string {
	const q = quoted(r.tempting, lexicon);
	return holds(r.tempting, lexicon)
		? `Ni siquiera ${q}, aunque sea verdad, se sigue de estas premisas.`
		: `Sería un error concluir ${q}, que además es falso.`;
}

/** What follows the fault of premises with no conclusion; null when there is nothing to add. */
function sterileNote(r: Resolution, lexicon: Lexicon): string | null {
	if (r.reversed !== null) return reversedNote(r, lexicon);
	return lexicon === null ? null : temptingNote(r, lexicon);
}

const joined = (...texts: (string | null)[]): string =>
	texts.filter((t): t is string => t !== null && t !== '').join(' ');

// ----- the labels ---------------------------------------------------------------------------

export const marks = {
	universal: { short: 'univ.', full: 'tomado universalmente', universal: true },
	particular: { short: 'part.', full: 'tomado particularmente', universal: false }
} as const satisfies Record<Taken, { short: string; full: string; universal: boolean }>;

const counts = { '0': 'Ninguna', '1': 'Una', '2': 'Las dos' } as const satisfies Record<
	'0' | '1' | '2',
	string
>;

const where = {
	major: 'En la mayor',
	minor: 'En la menor',
	both: 'En las dos',
	none: 'En ninguna'
} as const satisfies Record<'major' | 'minor' | 'both' | 'none', string>;

const taken = {
	universal: 'Universalmente',
	particular: 'Particularmente'
} as const satisfies Record<Taken, string>;

const quality = {
	affirmative: 'Afirmativa',
	negative: 'Negativa'
} as const satisfies Record<Quality, string>;

const shared = {
	steps: ['Los términos', '¿Hay conclusión?', 'La cualidad', 'La cantidad'] as const,
	/** «Paso 2 de 4». */
	stepEyebrow: (n: number) => `Paso ${n} de 4`,
	card: {
		premises: 'Premisas',
		syllogism: 'Silogismo',
		pending: 'La conclusión, si la hay',
		none: 'No hay conclusión',
		marksKey: 'univ. = tomado universalmente · part. = tomado particularmente'
	},
	conditions: {
		heading: 'Las cuatro condiciones',
		labels: {
			negatives: 'A lo sumo una premisa negativa',
			particulars: 'A lo sumo una premisa particular',
			middle: 'El término medio, tomado universalmente al menos una vez',
			extremes: 'Ningún extremo se amplía en la conclusión'
		} satisfies Record<ConditionId, string>,
		/** The reasons offered after «No hay conclusión». */
		faults: {
			negatives: 'Las dos premisas son negativas',
			particulars: 'Las dos premisas son particulares',
			middle: 'El término medio no está tomado universalmente ninguna vez',
			extremes: 'Un extremo se amplía en la conclusión'
		} satisfies Record<ConditionId, string>,
		met: 'se cumple',
		failed: 'falla',
		pending: 'por comprobar'
	},
	next: 'Siguiente silogismo',
	restart: 'Empezar de nuevo'
};

const guiada = {
	title: 'Resolución guiada',
	lead: 'Dadas dos premisas, halla la conclusión paso a paso: los términos, las condiciones, la cualidad y la cantidad. La primera premisa es la mayor; la segunda, la menor.',
	counts,
	where,
	taken,
	quality
};

const resolver = {
	title: 'Resolver',
	lead: 'Dadas dos premisas, forma la conclusión que se sigue de ellas o reconoce que no hay conclusión. La primera premisa es la mayor; la segunda, la menor.',
	builder: {
		heading: 'Tu conclusión',
		quantifier: 'Cuantificador',
		subject: 'Sujeto',
		copula: 'Cópula',
		predicate: 'Predicado',
		quantifiers: { todo: 'Todo', ningun: 'Ningún', algun: 'Algún' },
		copulas: { affirmative: 'es', negative: 'no es' },
		blank: '…',
		none: 'No hay conclusión',
		back: 'Sí hay conclusión',
		why: '¿Qué condición falla?',
		check: 'Comprobar',
		nonCanonical:
			'«Todo… no es» y «Ningún… no es» no son ninguna de las cuatro especies. Cambia el cuantificador o la cópula.',
		idle: 'Forma la conclusión o indica que no la hay; después, comprueba.',
		solutionShown: 'Se muestra la solución: repasa sus pasos.',
		solutionHeading: 'La solución, paso a paso'
	}
};

// ----- the consultation page ---------------------------------------------------------------

const algoritmo = {
	title: 'El algoritmo',
	lead: 'Resolver un silogismo es hallar la conclusión que se sigue de dos premisas dadas, o reconocer que no se sigue ninguna. No hace falta saber los modos: bastan las reglas generales del silogismo, aplicadas en cuatro pasos.',
	stepsHeading: 'Los cuatro pasos',
	steps: [
		{
			title: 'Los términos',
			body: 'El término medio, M, es el que está en las dos premisas, y no entra en la conclusión. Por convención, la primera premisa es la mayor: su extremo es el término mayor, P, que será el predicado de la conclusión. La segunda es la menor: su extremo es el término menor, S, que será el sujeto.'
		},
		{
			title: '¿Hay conclusión?',
			body: 'Antes de redactar la conclusión hay que comprobar que las premisas concluyen. Han de cumplirse las cuatro condiciones; si falla una sola, no hay conclusión.'
		},
		{
			title: 'La cualidad',
			body: 'Si alguna premisa es negativa, la conclusión es negativa, porque sigue siempre la parte más débil (ley 7). Si las dos son afirmativas, la conclusión es afirmativa (ley 6).'
		},
		{
			title: 'La cantidad',
			body: 'La conclusión tiene la cantidad con que S está tomado en la menor: es universal si allí está tomado universalmente, y particular si lo está particularmente. No basta leer el cuantificador de la menor: en la tercera y la cuarta figura S es su predicado, y el predicado se toma según la cualidad. En «Todo M es S», S está tomado particularmente, aunque la premisa diga «Todo».'
		}
	],
	conditions: {
		heading: 'Las cuatro condiciones',
		explanation: {
			negatives:
				'De dos premisas negativas no se sigue nada (ley 5). Son negativas las que empiezan por «Ningún» o llevan «no» en la cópula.',
			particulars:
				'De dos premisas particulares no se sigue nada (ley 8). Son particulares las que empiezan por «Algún».',
			middle:
				'El término medio ha de estar tomado universalmente al menos una vez (ley 4). Si está tomado particularmente las dos veces, no media. Es la regla que más silogismos descarta.',
			extremes:
				'Ningún extremo puede tener en la conclusión más extensión que en su premisa (ley 2). El término menor queda a salvo si se sigue el paso 4. El peligro está en el término mayor, y solo cuando alguna premisa es negativa: es el mayor ilícito.'
		} satisfies Record<ConditionId, string>
	},
	taking: {
		heading: 'Cómo está tomado un término',
		intro:
			'El sujeto está tomado según la cantidad de la proposición; el predicado, según su cualidad: universalmente en las negativas y particularmente en las afirmativas.',
		/** The headers of the table: each row reads «El término es… / Está tomado…». */
		columns: { place: 'El término es', example: 'Ejemplos', taken: 'Está tomado' },
		rows: [
			{
				place: 'Sujeto de una universal',
				example: '«Todo S es M», «Ningún S es M»',
				taken: 'Universalmente'
			},
			{
				place: 'Sujeto de una particular',
				example: '«Algún S es M», «Algún S no es M»',
				taken: 'Particularmente'
			},
			{
				place: 'Predicado de una afirmativa',
				example: '«Todo M es S», «Algún M es S»',
				taken: 'Particularmente'
			},
			{
				place: 'Predicado de una negativa',
				example: '«Ningún M es S», «Algún M no es S»',
				taken: 'Universalmente'
			}
		]
	},
	tips: {
		heading: 'Lo que hay que vigilar',
		items: [
			'El término menor no puede ampliarse si se sigue el paso 4, que da a la conclusión la cantidad con que S está tomado en la menor. Lo único que hay que vigilar es S como predicado de una universal afirmativa: en «Todo M es S» está tomado particularmente, aunque la premisa diga «Todo». Por eso Darapti, Felapton, Bamalip y Fesapo concluyen en particular a partir de dos universales.',
			'El mayor ilícito solo puede darse cuando alguna premisa es negativa: la conclusión es entonces negativa, P es su predicado, y el predicado de una negativa está tomado universalmente. Si las dos premisas son afirmativas, no hay nada que comprobar.',
			'Hay que mirar cómo está tomado P en la mayor. Salta a la vista cuando P es sujeto de una particular, porque lo dice el cuantificador: «Algún P…». Se ve también cuando es predicado de una particular afirmativa, «Algún M es P». El caso que mejor se disfraza es el de una mayor universal afirmativa con P como predicado, «Todo M es P», y una menor negativa: la mayor dice «Todo», y sin embargo P está tomado particularmente.',
			'Una mayor afirmativa con una menor negativa no basta para que no haya conclusión. Si P es el sujeto de una mayor universal, «Todo P es M», está tomado universalmente y nada se amplía: así concluyen Camestres, Camenes y Baroco.'
		]
	},
	explorer: {
		heading: 'Los sesenta y cuatro pares de premisas',
		intro:
			'Elige la especie de cada premisa y la figura. De los sesenta y cuatro pares, diecinueve concluyen: son los diecinueve modos. Los demás no tienen conclusión con S como sujeto, aunque ocho de ellos sí concluyen con las premisas en el otro orden.',
		major: 'Mayor',
		minor: 'Menor',
		figure: 'Figura',
		species: {
			A: 'A · universal afirmativa',
			E: 'E · universal negativa',
			I: 'I · particular afirmativa',
			O: 'O · particular negativa'
		} satisfies Record<Species, string>,
		concludes: 'Hay conclusión',
		sterile: 'No hay conclusión'
	}
};

export const resolucion = {
	shared,
	guiada,
	resolver,
	algoritmo
} as const;

// ----- the guided mode ----------------------------------------------------------------------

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

const countOptions = (['0', '1', '2'] as const).map((id) => ({ id, label: counts[id] }));
const takenOptions = (['universal', 'particular'] as const).map((id) => ({
	id,
	label: taken[id]
}));

/** The options of a term: the noun (or the letter), in alphabetical order. */
function termOptions(ids: readonly TermId[], lexicon: Lexicon) {
	return ids
		.map((id) => ({ id, label: lexicon === null ? id : lexicon.terms[id].sg }))
		.sort((a, b) => a.label.localeCompare(b.label, 'es'));
}

function isTerm(id: string): id is TermId {
	return id === 'S' || id === 'M' || id === 'P';
}

function middleQuestion(r: Resolution, lexicon: Lexicon): Question {
	const M = termName(r.middle, lexicon);
	return {
		id: 'middle',
		step: 0,
		text: '¿Cuál es el término medio?',
		options: termOptions(['S', 'M', 'P'], lexicon),
		answer: r.middle,
		right: `Sí: ${M} está en las dos premisas. Es el término medio, y no entrará en la conclusión (ley 3).`,
		wrong: (chosen) => {
			const only = isTerm(chosen) && placeOf(r.major, chosen) !== null ? the.major : the.minor;
			const name = isTerm(chosen) ? termName(chosen, lexicon) : 'ese término';
			return `No: ${name} solo está en ${only}. El término medio es el que se repite en las dos premisas.`;
		}
	};
}

function subjectQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const P = termName(r.majorTerm, lexicon);
	const rule =
		'por convención el extremo de la mayor es el predicado de la conclusión. El sujeto es el extremo de la menor.';
	return {
		id: 'subject',
		step: 0,
		text: 'De los otros dos términos, ¿cuál será el sujeto de la conclusión?',
		options: termOptions([r.minorTerm, r.majorTerm], lexicon),
		answer: r.minorTerm,
		right: `Sí: ${S} es el extremo de la menor, la segunda premisa. Es el término menor, y será el sujeto de la conclusión. El extremo de la mayor, ${P}, es el término mayor: será el predicado.`,
		wrong: () =>
			r.conditions.extremes.place === 'subject'
				? `No: ${P} es el sujeto de la mayor, pero no lo será de la conclusión. Es el extremo de la mayor, la primera premisa, y ${rule}`
				: `No: ${P} es el extremo de la mayor, la primera premisa, y ${rule}`
	};
}

function negativesWrong(r: Resolution, lexicon: Lexicon): string {
	const negatives = negativesOf(r);
	switch (negatives.length) {
		case 0:
			return 'No. Las dos premisas son afirmativas: ninguna empieza por «Ningún» ni lleva «no» en la cópula.';
		case 1: {
			const [which] = negatives;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Solo una premisa es negativa: ${the[which]}, que ${negativeMark(r[which], lexicon)}. ${The[other]} es afirmativa.`;
		}
		default: {
			const major = negativeMark(r.major, lexicon);
			const minor = negativeMark(r.minor, lexicon);
			if (major !== minor) {
				return `No. Las dos premisas son negativas: la mayor ${major}, y la menor ${minor}.`;
			}
			return r.major.species === 'E'
				? `No. Las dos premisas son negativas: las dos empiezan por ${opening(r.major, lexicon)}.`
				: `No. Las dos premisas son negativas: las dos dicen «${parts(r.major, lexicon).copula}».`;
		}
	}
}

function particularsWrong(r: Resolution, lexicon: Lexicon): string {
	const particulars = particularsOf(r);
	const major = opening(r.major, lexicon);
	const minor = opening(r.minor, lexicon);
	const openings =
		major === minor
			? `las dos empiezan por ${major}`
			: `la mayor empieza por ${major}, y la menor por ${minor}`;
	switch (particulars.length) {
		case 0:
			return `No. Las dos premisas son universales: ${openings}.`;
		case 1: {
			const [which] = particulars;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Solo una premisa es particular: ${the[which]}, que empieza por ${opening(r[which], lexicon)}. ${The[other]}, que empieza por ${opening(r[other], lexicon)}, es universal.`;
		}
		default:
			return `No. Las dos premisas son particulares: ${openings}.`;
	}
}

const noConclusion = 'No hay conclusión.';

function middleTakenQuestion(r: Resolution, lexicon: Lexicon): Question {
	const c = r.conditions.middle;
	const universalIn = { major: c.inMajor === 'universal', minor: c.inMinor === 'universal' };
	const answer = universalIn.major
		? universalIn.minor
			? 'both'
			: 'major'
		: universalIn.minor
			? 'minor'
			: 'none';
	const tail = c.met
		? r.conditions.extremes.needed
			? 'Basta una vez para que medie (ley 4).'
			: 'Basta una vez para que medie (ley 4). No hace falta comprobar la cuarta condición: sin premisa negativa, la conclusión es afirmativa y no toma universalmente su predicado. Hay conclusión.'
		: `Tomado particularmente las dos veces, no media (ley 4). ${noConclusion}`;
	return {
		id: 'middleTaken',
		step: 1,
		text: `¿En qué premisa está tomado universalmente el término medio, ${termName(r.middle, lexicon)}?`,
		options: (['major', 'minor', 'both', 'none'] as const).map((id) => ({
			id,
			label: where[id]
		})),
		answer,
		right: `Sí. ${takenIn('major', r.middle, r, lexicon)} ${takenIn('minor', r.middle, r, lexicon)} ${tail}`,
		wrong: (chosen) => {
			const claimed = {
				major: chosen === 'major' || chosen === 'both',
				minor: chosen === 'minor' || chosen === 'both'
			};
			const misjudged = WHICH.filter((w) => claimed[w] !== universalIn[w]);
			return joined('No.', ...misjudged.map((w) => explainTaken(w, r.middle, r, lexicon)));
		}
	};
}

function extremesQuestion(r: Resolution, lexicon: Lexicon): Question {
	const e = r.conditions.extremes;
	const P = termName(r.majorTerm, lexicon);
	const open = opening(r.major, lexicon);
	const amplified = `Una conclusión negativa lo tomaría universalmente y lo ampliaría: es el mayor ilícito (ley 2). ${noConclusion}`;
	const allowed = 'La conclusión puede tomarlo así: nada se amplía (ley 2). Hay conclusión.';
	let right: string;
	switch (e.trap) {
		case null:
			right = subjectOfUniversalAffirmative(r)
				? `Sí: aunque la mayor sea afirmativa, ${P} es su sujeto, no su predicado, y como sujeto de una universal está tomado universalmente. ${allowed}`
				: `Sí. ${takenIn('major', r.majorTerm, r, lexicon)} ${allowed}`;
			break;
		case 'predicate-of-universal':
			right = `Sí, y es el caso que más engaña: aunque la mayor diga ${open}, ${P} es su predicado, y el predicado de una afirmativa se toma particularmente. ${amplified}`;
			break;
		case 'predicate-of-particular':
			right = `Sí: en la mayor, ${P} es predicado de una afirmativa, y el predicado de una afirmativa se toma particularmente. ${amplified}`;
			break;
		case 'particular-subject':
			right = `Sí: la mayor empieza por ${open}, y su sujeto, ${P}, está tomado particularmente. ${amplified}`;
			break;
		default: {
			const unreachable: never = e.trap;
			right = unreachable;
		}
	}
	return {
		id: 'extremes',
		step: 1,
		text: `Hay una premisa negativa: la conclusión sería negativa y tomaría universalmente su predicado, ${P}. ¿Cómo está tomado ${P} en la mayor?`,
		options: takenOptions,
		answer: e.inPremise,
		right,
		wrong: () => {
			if (e.trap === 'predicate-of-universal') {
				return `No. La mayor dice ${open}, pero ese cuantificador mide a su sujeto: ${P} es su predicado, y el predicado de una afirmativa se toma particularmente.`;
			}
			if (subjectOfUniversalAffirmative(r)) {
				return `No. La mayor es afirmativa, pero ${P} es su sujeto, no su predicado: como sujeto de una universal, está tomado universalmente.`;
			}
			return `No. ${explainTaken('major', r.majorTerm, r, lexicon)}`;
		}
	};
}

function qualityQuestion(r: Resolution, lexicon: Lexicon): Question {
	const negative = r.quality === 'negative';
	const which = negative ? theNegative(r) : null;
	return {
		id: 'quality',
		step: 2,
		text: '¿Será la conclusión afirmativa o negativa?',
		options: (['affirmative', 'negative'] as const).map((id) => ({ id, label: quality[id] })),
		answer: r.quality,
		right:
			which !== null
				? `Sí: ${the[which]} es negativa, y la conclusión sigue siempre la parte más débil (ley 7).`
				: 'Sí: las dos premisas son afirmativas, y entonces la conclusión no puede ser negativa (ley 6).',
		wrong: () =>
			which !== null
				? `No. ${The[which]} es negativa: ${negativeMark(r[which], lexicon)}. La conclusión sigue siempre la parte más débil, y será negativa (ley 7).`
				: 'No. Las dos premisas son afirmativas: la conclusión no puede ser negativa (ley 6).'
	};
}

function quantityQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const { taken: how, disguised } = r.quantity;
	const twoUniversals = r.conditions.particulars.count === 0;
	return {
		id: 'quantity',
		step: 3,
		text: `La conclusión tendrá la cantidad con que su sujeto, ${S}, esté tomado en la menor. ¿Cómo está tomado?`,
		options: takenOptions,
		answer: how,
		right: disguised
			? `Sí: aunque la menor diga ${opening(r.minor, lexicon)}, ${S} es su predicado, y el predicado de una afirmativa se toma particularmente. La conclusión solo puede ser particular${twoUniversals ? ', por universales que sean las dos premisas' : ''}.`
			: `Sí. ${takenIn('minor', r.minorTerm, r, lexicon)} La conclusión será ${quantityWords[how]}.`,
		wrong: () =>
			joined(
				'No.',
				explainTaken('minor', r.minorTerm, r, lexicon),
				how === 'particular' ? `En universal, la conclusión ${amplifiesMinor}.` : null
			)
	};
}

/** The questions of the guided mode for one pair; they stop at the first condition that fails. */
export function questionsFor(r: Resolution, lexicon: Lexicon): Question[] {
	const c = r.conditions;
	const questions: Question[] = [middleQuestion(r, lexicon), subjectQuestion(r, lexicon)];
	const closing = (id: ConditionId) => (c[id].met ? '' : ` ${noConclusion}`);

	questions.push({
		id: 'negatives',
		step: 1,
		text: '¿Cuántas premisas negativas hay?',
		options: countOptions,
		answer: String(c.negatives.count),
		right: `Sí: ${negativesClause(r)}.${closing('negatives')}`,
		wrong: () => negativesWrong(r, lexicon)
	});
	if (!c.negatives.met) return questions;

	questions.push({
		id: 'particulars',
		step: 1,
		text: '¿Cuántas premisas particulares hay?',
		options: countOptions,
		answer: String(c.particulars.count),
		right: `Sí: ${particularsClause(r)}.${closing('particulars')}`,
		wrong: () => particularsWrong(r, lexicon)
	});
	if (!c.particulars.met) return questions;

	questions.push(middleTakenQuestion(r, lexicon));
	if (!c.middle.met) return questions;

	if (c.extremes.needed) {
		questions.push(extremesQuestion(r, lexicon));
		if (!c.extremes.met) return questions;
	}

	questions.push(qualityQuestion(r, lexicon), quantityQuestion(r, lexicon));
	return questions;
}

/** What the panel says when the guided exercise is over. */
export function guidedClosing(r: Resolution, lexicon: Lexicon): string {
	if (r.conclusion !== null) {
		return `Conclusión: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
	}
	if (r.reversed !== null) {
		return `No hay conclusión con ${termName(r.minorTerm, lexicon)} como sujeto. ${reversedNote(r, lexicon)}`;
	}
	return joined('No hay conclusión: las premisas son estériles.', sterileNote(r, lexicon));
}

// ----- the free mode ------------------------------------------------------------------------

/** «por convención el sujeto de la conclusión es el extremo de la menor, S, y su predicado, el de la mayor, P». */
function convention(r: Resolution, lexicon: Lexicon): string {
	return `por convención el sujeto de la conclusión es el extremo de la menor, ${termName(r.minorTerm, lexicon)}, y su predicado, el de la mayor, ${termName(r.majorTerm, lexicon)}`;
}

function extremesReversedText(
	follows: Extract<Verdict, { kind: 'extremes-reversed' }>['follows'],
	r: Resolution,
	lexicon: Lexicon
): string {
	const rule = convention(r, lexicon);
	switch (follows) {
		case 'no':
			return `Paso 1. Los extremos están al revés: ${rule}. Además, tal como la has formado, no se sigue de las premisas.`;
		case 'equivalent':
			return `Paso 1. Lo que dices se sigue: es la conclusión convertida simplemente, y equivale a ella. Pero tiene los extremos al revés: ${rule}.`;
		case 'weaker':
			return `Paso 1. Lo que dices se sigue: es la conclusión convertida por accidente, y dice menos que ella. Pero tiene los extremos al revés: ${rule}.`;
		case 'stronger':
			return `Paso 1. Lo que dices se sigue, y dice incluso más que la conclusión que se pide: son las premisas de Barbara en el otro orden. Pero tiene los extremos al revés: ${rule}. Con ${termName(r.minorTerm, lexicon)} como sujeto se concluye menos.`;
		default: {
			const unreachable: never = follows;
			return unreachable;
		}
	}
}

/** The comment on an answer that has been checked; it opens with the step it sends back to. */
export function verdictText(
	verdict: Verdict,
	answer: Answer,
	r: Resolution,
	lexicon: Lexicon
): string {
	const S = termName(r.minorTerm, lexicon);
	switch (verdict.kind) {
		case 'correct': {
			if (r.conclusion !== null) {
				return `Correcto: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
			}
			const reason = answer.kind === 'none' ? answer.reason : r.failed[0];
			return joined(
				`Correcto: no hay conclusión, porque ${shortFault(reason, r, lexicon)}.`,
				sterileNote(r, lexicon)
			);
		}
		case 'middle-in-conclusion':
			return `Paso 1. El término medio, ${termName(r.middle, lexicon)}, está en las dos premisas y no entra en la conclusión (ley 3): la conclusión une los otros dos términos.`;
		case 'extremes-reversed':
			return extremesReversedText(verdict.follows, r, lexicon);
		case 'wrong-quality': {
			if (r.quality === 'affirmative') {
				return 'Paso 3. Las dos premisas son afirmativas: la conclusión no puede ser negativa (ley 6).';
			}
			const which = theNegative(r);
			return `Paso 3. ${The[which]} es negativa, y la conclusión sigue siempre la parte más débil: ha de ser negativa (ley 7).`;
		}
		case 'weakened':
			return `Paso 4. Lo que dices se sigue, pero las premisas dan más: es la subalterna de la conclusión. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusión es universal.`;
		case 'minor-amplified':
			return `Paso 4. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusión solo puede ser particular: en universal ${amplifiesMinor}.`;
		case 'missed-conclusion':
			return `Paso 2. Sí hay conclusión: esa condición se cumple. ${conditionText(verdict.reason, r, lexicon)} Las otras tres también se cumplen.`;
		case 'sterile': {
			const [first] = verdict.failed;
			if (first === undefined) throw new Error('A sterile verdict names a condition');
			const backwards = answer.kind === 'conclusion' && answer.proposition.subject !== r.minorTerm;
			return `Paso 2. Esa conclusión no se sigue${backwards ? ', y además tiene los extremos al revés' : ''}. ${conditionText(first, r, lexicon)}`;
		}
		case 'reversed-follows': {
			if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
			return `Paso 1. Lo que dices se sigue: con las premisas en el otro orden, es ${r.reversed.mood.name}. Pero por convención el sujeto de la conclusión es el extremo de la menor, ${S}, y con ese sujeto no hay conclusión, porque ${shortFault('extremes', r, lexicon)}.`;
		}
		case 'wrong-reason':
			return `Paso 2. No hay conclusión, pero no por esa condición, que se cumple. ${conditionText(verdict.reason, r, lexicon)} Busca entre las otras.`;
		default: {
			const unreachable: never = verdict;
			return unreachable;
		}
	}
}

/** Two hints: a light one, then a pointed one. Neither gives the conclusion. */
export function hintTexts(r: Resolution, lexicon: Lexicon): readonly [string, string] {
	if (r.conclusion !== null) {
		const S = termName(r.minorTerm, lexicon);
		const why =
			r.quality === 'negative'
				? `${the[theNegative(r)]} es negativa (ley 7)`
				: 'las dos premisas son afirmativas (ley 6)';
		const pointed = joined(
			`La conclusión será ${r.quality === 'negative' ? 'negativa' : 'afirmativa'}, porque ${why}. Para la cantidad, mira cómo está tomado su sujeto, ${S}, en la menor.`,
			r.quantity.disguised
				? `Cuidado: aunque la menor diga ${opening(r.minor, lexicon)}, ${S} es su predicado.`
				: null
		);
		return [
			'Estas premisas tienen conclusión. Fija primero su sujeto y su predicado; después, la cualidad; y para la cantidad, mira cómo está tomado el sujeto en su premisa.',
			pointed
		];
	}
	const light =
		'Aquí no hay conclusión: falla al menos una de las cuatro condiciones. Repásalas en orden.';
	const [first] = r.failed;
	if (first === undefined) throw new Error('Premises with no conclusion break a condition');
	return [light, failedHint(first, r, lexicon)];
}

function failedHint(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'Mira la cualidad de las dos premisas: ¿cuántas son negativas?';
		case 'particulars':
			return 'Mira la cantidad de las dos premisas: ¿cuántas son particulares?';
		case 'middle':
			return `Mira cómo está tomado el medio, ${termName(r.middle, lexicon)}, en cada premisa: ¿lo está universalmente alguna vez?`;
		case 'extremes': {
			const P = termName(r.majorTerm, lexicon);
			const lead = `Hay una premisa negativa, así que la conclusión sería negativa y tomaría su predicado, ${P}, universalmente. Mira cómo está tomado ${P} en la mayor`;
			const trap = r.conditions.extremes.trap;
			switch (trap) {
				case 'particular-subject':
					return `${lead}: fíjate en su cuantificador.`;
				case 'predicate-of-particular':
					return `${lead}: ¿es su sujeto o su predicado?`;
				case 'predicate-of-universal':
					return `${lead}, y no te fíes del cuantificador: mide al sujeto.`;
				case null:
					throw new Error('The major term is not amplified');
				default: {
					const unreachable: never = trap;
					return unreachable;
				}
			}
		}
		default: {
			const unreachable: never = id;
			return unreachable;
		}
	}
}

/** The solution, one paragraph for each step: four when there is a conclusion, two when there is none. */
export function solutionSteps(r: Resolution, lexicon: Lexicon): string[] {
	const S = termName(r.minorTerm, lexicon);
	const steps = [
		`Los términos. El medio es ${termName(r.middle, lexicon)}, que está en las dos premisas. El término mayor es ${termName(r.majorTerm, lexicon)}, el extremo de la mayor: será el predicado de la conclusión. El término menor es ${S}, el extremo de la menor: será su sujeto.`
	];
	if (r.conclusion === null) {
		const [first] = r.failed;
		if (first === undefined) throw new Error('Premises with no conclusion break a condition');
		steps.push(
			r.reversed !== null
				? `¿Hay conclusión? Con ${S} como sujeto, no. ${conditionText(first, r, lexicon)} ${reversedNote(r, lexicon)}`
				: joined(
						`¿Hay conclusión? No: las premisas son estériles. ${conditionText(first, r, lexicon)}`,
						sterileNote(r, lexicon)
					)
		);
		return steps;
	}
	steps.push(
		`¿Hay conclusión? Sí: no hay dos negativas ni dos particulares. ${conditionText('middle', r, lexicon)} ${conditionText('extremes', r, lexicon)}`
	);
	steps.push(
		r.quality === 'negative'
			? `La cualidad. ${The[theNegative(r)]} es negativa: la conclusión es negativa (ley 7).`
			: 'La cualidad. Las dos premisas son afirmativas: la conclusión es afirmativa (ley 6).'
	);
	steps.push(
		`La cantidad. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusión es ${quantityWords[r.quantity.taken]}: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`
	);
	return steps;
}
