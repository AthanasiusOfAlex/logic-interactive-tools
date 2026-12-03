/**
 * Draft wording of the mock of the resolution (M2). Throwaway: the approved
 * wording will be written in src/lib/content/resolucion.ts (M3) from notes 4.4
 * and 4.2. It exists so that the mock can be read as the tool will be.
 */

import { parts, quoted, termName } from '#lib/content/reduccion.js';
import { qualityOf, quantityOf } from '#lib/logic/proposition.js';
import type { Answer, ConditionId, Resolution, Taken, Verdict } from '#lib/logic/resolution.js';
import { placeOf, type Categorical, type Figure, type TermId } from '#lib/logic/syllogism.js';
import { holds, type TermTriple } from '#lib/logic/triples.js';

const adverb = {
	universal: 'universalmente',
	particular: 'particularmente'
} as const satisfies Record<Taken, string>;

const ordinal = {
	1: 'primera',
	2: 'segunda',
	3: 'tercera',
	4: 'cuarta'
} as const satisfies Record<Figure, string>;

/** «sujeto de una universal», «predicado de una afirmativa»… */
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

/** «Todos los…», the quantifier a premise opens with. */
function opening(p: Categorical, lex: TermTriple): string {
	return `«${parts(p, lex).quantifier}…»`;
}

export const marks = {
	universal: { short: 'univ.', full: 'tomado universalmente', universal: true },
	particular: { short: 'part.', full: 'tomado particularmente', universal: false }
} as const satisfies Record<Taken, { short: string; full: string; universal: boolean }>;

export const draft = {
	title: 'Resolución de silogismos (boceto)',
	lead: {
		guiada:
			'Dadas dos premisas, halla la conclusión paso a paso: los términos, las condiciones, la cualidad y la cantidad. La primera premisa es la mayor; la segunda, la menor.',
		resolver:
			'Dadas dos premisas, forma la conclusión que se sigue de ellas o reconoce que no hay conclusión. La primera premisa es la mayor; la segunda, la menor.'
	},
	mock: {
		heading: 'Controles del boceto',
		view: 'Modo',
		views: { guiada: 'Resolución guiada', resolver: 'Resolver' },
		pair: 'Premisas',
		random: 'Al azar',
		terms: 'Otros términos',
		concludes: 'Concluyen',
		sterile: 'No concluyen',
		reversed: 'concluyen con los extremos invertidos',
		short: {
			negatives: 'dos negativas',
			particulars: 'dos particulares',
			middle: 'medio',
			extremes: 'mayor'
		} satisfies Record<ConditionId, string>
	},
	steps: ['Los términos', '¿Hay conclusión?', 'La cualidad', 'La cantidad'],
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
	guided: {
		eyebrow: (step: number) => `Paso ${step} de 4`,
		next: 'Siguiente silogismo',
		restart: 'Empezar de nuevo',
		counts: { 0: 'Ninguna', 1: 'Una', 2: 'Las dos' } as Record<string, string>,
		where: {
			major: 'En la mayor',
			minor: 'En la menor',
			both: 'En las dos',
			none: 'En ninguna'
		} as Record<string, string>,
		taken: { universal: 'Universalmente', particular: 'Particularmente' } as Record<string, string>,
		quality: { affirmative: 'Afirmativa', negative: 'Negativa' } as Record<string, string>
	},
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
		next: 'Siguiente silogismo',
		nonCanonical:
			'«Todo… no es» y «Ningún… no es» no son ninguna de las cuatro especies. Cambia el cuantificador o la cópula.',
		idle: 'Forma la conclusión o indica que no la hay; después, comprueba.',
		hint: {
			concludes:
				'Hay conclusión. Fija primero su sujeto y su predicado; después, la cualidad; y para la cantidad mira cómo está tomado el término menor en su premisa.',
			sterile: 'Antes de concluir, repasa las cuatro condiciones: aquí falla al menos una.'
		},
		solutionShown: 'Se muestra la solución: repasa sus pasos.',
		solutionHeading: 'La solución, paso a paso'
	}
};

type R = Resolution;
type Lex = TermTriple;

const name = (term: TermId, lex: Lex) => termName(term, lex);

/** «En la mayor, «mamífero» es sujeto de una universal: está tomado universalmente.» */
function takenIn(which: 'major' | 'minor', term: TermId, r: R, lex: Lex): string {
	const premise = r[which];
	const taken = standing(premise, term);
	const how =
		placeOf(premise, term) === 'subject'
			? quantityOf(premise.species)
			: qualityOf(premise.species) === 'negative'
				? 'universal'
				: 'particular';
	return `En la ${which === 'major' ? 'mayor' : 'menor'}, ${name(term, lex)} es ${taken}: está tomado ${adverb[how]}.`;
}

/** Why a condition fails, as the end of a sentence. */
function fault(id: ConditionId, r: R, lex: Lex): string {
	const P = name(r.majorTerm, lex);
	switch (id) {
		case 'negatives':
			return 'las dos premisas son negativas, y de dos negativas no se sigue nada (ley 5)';
		case 'particulars':
			return 'las dos premisas son particulares, y de dos particulares no se sigue nada (ley 8)';
		case 'middle':
			return `el término medio, ${name(r.middle, lex)}, no está tomado universalmente ninguna vez (es ${standing(r.major, r.middle)} en la mayor y ${standing(r.minor, r.middle)} en la menor): no media (ley 4)`;
		case 'extremes': {
			const base = `la conclusión sería negativa y tomaría ${P} universalmente, pero en la mayor ${P} está tomado particularmente`;
			switch (r.conditions.extremes.trap) {
				case 'predicate-of-universal':
					return `${base}: la mayor dice ${opening(r.major, lex)}, pero ${P} es su predicado, y el predicado de una afirmativa se toma particularmente. Es el mayor ilícito (ley 2)`;
				case 'predicate-of-particular':
					return `${base}, como predicado de una afirmativa. Es el mayor ilícito (ley 2)`;
				default:
					return `${base}: lo dice su cuantificador, ${opening(r.major, lex)}. Es el mayor ilícito (ley 2)`;
			}
		}
	}
}

/** Why a condition is met, as the end of a sentence. */
function holdsBecause(id: ConditionId, r: R, lex: Lex): string {
	const c = r.conditions;
	switch (id) {
		case 'negatives':
			return c.negatives.count === 0
				? 'las dos premisas son afirmativas'
				: 'solo una de las premisas es negativa';
		case 'particulars':
			return c.particulars.count === 0
				? 'las dos premisas son universales'
				: 'solo una de las premisas es particular';
		case 'middle': {
			const both = c.middle.inMajor === 'universal' && c.middle.inMinor === 'universal';
			const where = both
				? 'las dos premisas'
				: c.middle.inMajor === 'universal'
					? 'la mayor'
					: 'la menor';
			return `el término medio, ${name(r.middle, lex)}, está tomado universalmente en ${where}`;
		}
		case 'extremes':
			return c.extremes.needed
				? `${name(r.majorTerm, lex)} ya está tomado universalmente en la mayor (es ${standing(r.major, r.majorTerm)}), y la conclusión puede tomarlo así`
				: 'no hay premisa negativa, de modo que la conclusión es afirmativa y no toma universalmente su predicado: ningún extremo puede ampliarse';
	}
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase('es') + s.slice(1);

/** The line under a condition of the list, once it is known. */
export function conditionDetail(id: ConditionId, r: R, lex: Lex): string {
	return `${capital(r.conditions[id].met ? holdsBecause(id, r, lex) : fault(id, r, lex))}.`;
}

/** What is said when the premises give no conclusion, after the fault itself. */
function sterileNote(r: R, lex: Lex): string {
	const S = name(r.minorTerm, lex);
	if (r.reversed !== null) {
		return `Con las premisas en el otro orden sí concluyen: ${quoted(r.reversed.conclusion, lex)} (es ${r.reversed.mood.name}). El orden de las premisas no importa para la validez, pero por convención decide qué extremo es el sujeto, y aquí se pide una conclusión con ${S} como sujeto.`;
	}
	return holds(r.tempting, lex)
		? `Ni siquiera ${quoted(r.tempting, lex)}, aunque sea verdad, se sigue de estas premisas.`
		: `Sería un error concluir ${quoted(r.tempting, lex)}, que además es falso.`;
}

function moodLine(r: R): string {
	return r.mood === null ? '' : `Es ${r.mood.name}, de la ${ordinal[r.figure]} figura.`;
}

// ----- the guided mode ------------------------------------------------------------------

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
	step: number;
	text: string;
	options: { id: string; label: string }[];
	answer: string;
	right: string;
	wrong: (chosen: string) => string;
}

const countOptions = ['0', '1', '2'].map((id) => ({ id, label: draft.guided.counts[id] }));
const takenOptions = ['universal', 'particular'].map((id) => ({
	id,
	label: draft.guided.taken[id]
}));

/** The questions of the guided mode for one pair; they stop at the first condition that fails. */
export function questionsFor(r: R, lex: Lex): Question[] {
	const S = name(r.minorTerm, lex);
	const M = name(r.middle, lex);
	const P = name(r.majorTerm, lex);
	const c = r.conditions;
	const nouns = (terms: TermId[]) =>
		terms
			.map((id) => ({ id, label: lex.terms[id].sg }))
			.sort((a, b) => a.label.localeCompare(b.label, 'es'));
	const questions: Question[] = [];

	questions.push({
		id: 'middle',
		step: 0,
		text: '¿Cuál es el término medio?',
		options: nouns(['S', 'M', 'P']),
		answer: r.middle,
		right: `Sí: ${M} está en las dos premisas. Es el término medio, y no entrará en la conclusión.`,
		wrong: (chosen) =>
			`No: ${name(chosen as TermId, lex)} solo está en una de las premisas. El término medio es el que se repite en las dos.`
	});
	questions.push({
		id: 'subject',
		step: 0,
		text: 'De los otros dos términos, ¿cuál será el sujeto de la conclusión?',
		options: nouns([r.minorTerm, r.majorTerm]),
		answer: r.minorTerm,
		right: `Sí: ${S} es el extremo de la menor, la segunda premisa. Es el término menor, y será el sujeto de la conclusión. ${capital(P)}, el extremo de la mayor, es el término mayor: será el predicado.`,
		wrong: () =>
			`No: ${P} es el extremo de la mayor, la primera premisa, y por convención el extremo de la mayor es el predicado de la conclusión. El sujeto es el extremo de la menor.`
	});

	const closing = (id: ConditionId) => (c[id].met ? '' : ' No hay conclusión.');
	questions.push({
		id: 'negatives',
		step: 1,
		text: '¿Cuántas premisas negativas hay?',
		options: countOptions,
		answer: String(c.negatives.count),
		right: `Sí: ${holdsOrFault('negatives')}.${closing('negatives')}`,
		wrong: () =>
			'No. Son negativas las premisas que niegan: «Ningún… es» y «Algunos… no son». Cuéntalas otra vez.'
	});
	function holdsOrFault(id: ConditionId): string {
		return c[id].met ? holdsBecause(id, r, lex) : fault(id, r, lex);
	}
	if (!c.negatives.met) return questions;

	questions.push({
		id: 'particulars',
		step: 1,
		text: '¿Cuántas premisas particulares hay?',
		options: countOptions,
		answer: String(c.particulars.count),
		right: `Sí: ${holdsOrFault('particulars')}.${closing('particulars')}`,
		wrong: () =>
			'No. Son particulares las premisas que empiezan por «Algunos» o «Algunas». Cuéntalas otra vez.'
	});
	if (!c.particulars.met) return questions;

	const whereAnswer =
		c.middle.inMajor === 'universal'
			? c.middle.inMinor === 'universal'
				? 'both'
				: 'major'
			: c.middle.inMinor === 'universal'
				? 'minor'
				: 'none';
	const noNegative = c.middle.met && !c.extremes.needed;
	questions.push({
		id: 'middleTaken',
		step: 1,
		text: `¿En qué premisa está tomado universalmente el término medio, ${M}?`,
		options: ['major', 'minor', 'both', 'none'].map((id) => ({
			id,
			label: draft.guided.where[id]
		})),
		answer: whereAnswer,
		right:
			`Sí. ${takenIn('major', r.middle, r, lex)} ${takenIn('minor', r.middle, r, lex)} ` +
			(c.middle.met
				? 'Basta una vez para que medie (ley 4).'
				: 'Tomado particularmente las dos veces, no media (ley 4). No hay conclusión.') +
			(noNegative
				? ' La cuarta condición no necesita más comprobación: sin premisa negativa, la conclusión es afirmativa y no puede ampliar ningún extremo. Hay conclusión.'
				: ''),
		wrong: () =>
			'No. Recuerda cómo se toma un término: el sujeto, según la cantidad de la premisa; el predicado, universalmente en las negativas y particularmente en las afirmativas.'
	});
	if (!c.middle.met) return questions;

	if (c.extremes.needed) {
		const trap = c.extremes.trap;
		const amplified = `La conclusión, negativa, lo tomaría universalmente: el término mayor se ampliaría. Es el mayor ilícito (ley 2). No hay conclusión.`;
		questions.push({
			id: 'extremes',
			step: 1,
			text: `Hay una premisa negativa, de modo que la conclusión sería negativa y tomaría universalmente su predicado, ${P}. ¿Cómo está tomado ${P} en la mayor?`,
			options: takenOptions,
			answer: c.extremes.inPremise,
			right:
				trap === null
					? `Sí. ${takenIn('major', r.majorTerm, r, lex)} La conclusión puede tomarlo así: ningún extremo se amplía (ley 2). Hay conclusión.`
					: trap === 'predicate-of-universal'
						? `Sí, y es el caso que más engaña: la mayor dice ${opening(r.major, lex)}, pero ${P} es su predicado, y el predicado de una afirmativa se toma particularmente. ${amplified}`
						: trap === 'predicate-of-particular'
							? `Sí: ${P} es predicado de una afirmativa, y se toma particularmente. ${amplified}`
							: `Sí: lo dice su cuantificador, ${opening(r.major, lex)}. ${capital(P)} es sujeto de una particular. ${amplified}`,
			wrong: () =>
				trap === 'predicate-of-universal'
					? `No. La mayor dice ${opening(r.major, lex)}, pero ese cuantificador mide a su sujeto. ${capital(P)} es el predicado, y el predicado de una afirmativa se toma particularmente.`
					: `No. ${takenIn('major', r.majorTerm, r, lex)}`
		});
		if (!c.extremes.met) return questions;
	}

	questions.push({
		id: 'quality',
		step: 2,
		text: '¿Será la conclusión afirmativa o negativa?',
		options: ['affirmative', 'negative'].map((id) => ({
			id,
			label: draft.guided.quality[id]
		})),
		answer: r.quality,
		right:
			r.quality === 'negative'
				? 'Sí: hay una premisa negativa, y la conclusión sigue siempre la parte más débil (ley 7).'
				: 'Sí: las dos premisas son afirmativas, y de dos afirmativas no sale una negativa (ley 6).',
		wrong: () =>
			r.quality === 'negative'
				? 'No. Una de las premisas es negativa, y la conclusión sigue la parte más débil (ley 7).'
				: 'No. Las dos premisas son afirmativas: la conclusión no puede ser negativa (ley 6).'
	});

	const quantityWord = r.quantity.taken === 'universal' ? 'universal' : 'particular';
	questions.push({
		id: 'quantity',
		step: 3,
		text: `La conclusión tendrá la cantidad con que su sujeto, ${S}, esté tomado en la menor. ¿Cómo está tomado?`,
		options: takenOptions,
		answer: r.quantity.taken,
		right: r.quantity.disguised
			? `Sí, aunque la menor diga ${opening(r.minor, lex)}: ${S} es su predicado, y el predicado de una afirmativa se toma particularmente. La conclusión solo puede ser particular.`
			: `Sí. ${takenIn('minor', r.minorTerm, r, lex)} La conclusión será ${quantityWord}.`,
		wrong: () =>
			r.quantity.disguised
				? `No. La menor dice ${opening(r.minor, lex)}, pero ese cuantificador mide a su sujeto, ${M}. ${capital(S)} es el predicado de una afirmativa: está tomado particularmente, y concluir en universal lo ampliaría.`
				: `No. ${takenIn('minor', r.minorTerm, r, lex)}`
	});
	return questions;
}

/** What the panel says when the guided exercise is over. */
export function guidedClosing(r: R, lex: Lex): string {
	if (r.conclusion !== null) {
		return `Conclusión: ${quoted(r.conclusion, lex)}. ${moodLine(r)}`;
	}
	return `No hay conclusión. ${sterileNote(r, lex)}`;
}

// ----- the free mode ---------------------------------------------------------------------

/** The comment on an answer that has been checked. */
export function verdictText(verdict: Verdict, answer: Answer, r: R, lex: Lex): string {
	const S = name(r.minorTerm, lex);
	const M = name(r.middle, lex);
	const P = name(r.majorTerm, lex);
	const convention = `por convención el sujeto de la conclusión es el extremo de la menor, ${S}, y el predicado, el de la mayor, ${P}`;
	switch (verdict.kind) {
		case 'correct':
			return r.conclusion !== null
				? `Correcto: ${quoted(r.conclusion, lex)}. ${moodLine(r)}`
				: `Correcto: no hay conclusión, porque ${fault(r.failed[0], r, lex)}. ${sterileNote(r, lex)}`;
		case 'middle-in-conclusion':
			return `Paso 1. ${capital(M)} es el término medio: está en las dos premisas y por eso no entra en la conclusión, que relaciona los otros dos términos.`;
		case 'extremes-reversed':
			switch (verdict.follows) {
				case 'no':
					return `Paso 1. Los extremos están al revés: ${convention}. Tal como la has formado, además, no se sigue.`;
				case 'equivalent':
					return `Paso 1. Lo que dices se sigue, pero es la conversa de la conclusión: ${convention}.`;
				case 'weaker':
					return `Paso 1. Lo que dices se sigue, pero no es la conclusión: tiene los extremos al revés y dice menos de lo que dan las premisas. Recuerda que ${convention}.`;
				case 'stronger':
					return `Paso 1. Lo que dices se sigue, y es más de lo que da la conclusión pedida: son las premisas de Barbara en el otro orden. Pero ${convention}; con ${S} como sujeto la conclusión es otra.`;
			}
		// falls through: every case above returns
		case 'wrong-quality':
			return r.quality === 'negative'
				? 'Paso 3. Hay una premisa negativa: la conclusión tiene que ser negativa, porque sigue la parte más débil (ley 7).'
				: 'Paso 3. Las dos premisas son afirmativas: la conclusión no puede ser negativa (ley 6).';
		case 'weakened':
			return `Paso 4. Lo que dices se sigue, pero las premisas dan más: es solo la subalterna de la conclusión. ${takenIn('minor', r.minorTerm, r, lex)} La conclusión es universal.`;
		case 'minor-amplified':
			return r.quantity.disguised
				? `Paso 4. La menor dice ${opening(r.minor, lex)}, pero ${S} es su predicado, y el predicado de una afirmativa se toma particularmente. La conclusión solo puede ser particular: en universal ampliaría el término menor (ley 2).`
				: `Paso 4. ${takenIn('minor', r.minorTerm, r, lex)} La conclusión solo puede ser particular: en universal ampliaría el término menor (ley 2).`;
		case 'missed-conclusion':
			return `Paso 2. Sí hay conclusión. Esa condición se cumple: ${holdsBecause(verdict.reason, r, lex)}. Y las otras tres también.`;
		case 'sterile':
			return `Paso 2. Esa conclusión no se sigue: ${fault(verdict.failed[0], r, lex)}.`;
		case 'reversed-follows':
			return `Lo que dices se sigue, en efecto: es ${r.reversed?.mood.name ?? ''} con las premisas en el otro orden. Pero no es la conclusión que se pide: ${convention}. Y con ${S} como sujeto no hay conclusión, porque ${fault('extremes', r, lex)}.`;
		case 'wrong-reason':
			return `Paso 2. No hay conclusión, pero no por eso: ${holdsBecause(verdict.reason, r, lex)}. Mira las otras condiciones.`;
	}
	return answer.kind;
}

/** The solution, one line for each step. */
export function solutionSteps(r: R, lex: Lex): string[] {
	const S = name(r.minorTerm, lex);
	const M = name(r.middle, lex);
	const P = name(r.majorTerm, lex);
	const steps = [
		`Los términos. El medio es ${M}, que está en las dos premisas. ${capital(P)}, el extremo de la mayor, es el término mayor: el predicado de la conclusión. ${capital(S)}, el extremo de la menor, es el término menor: su sujeto.`
	];
	if (r.conclusion === null) {
		steps.push(`¿Hay conclusión? No: ${fault(r.failed[0], r, lex)}. ${sterileNote(r, lex)}`);
		return steps;
	}
	steps.push(
		`¿Hay conclusión? Sí: ${(['negatives', 'particulars', 'middle', 'extremes'] as const)
			.map((id) => holdsBecause(id, r, lex))
			.join('; ')}.`
	);
	steps.push(
		r.quality === 'negative'
			? 'La cualidad. Hay una premisa negativa: la conclusión es negativa (ley 7).'
			: 'La cualidad. Las dos premisas son afirmativas: la conclusión es afirmativa (ley 6).'
	);
	steps.push(
		`La cantidad. ${takenIn('minor', r.minorTerm, r, lex)} La conclusión es ${r.quantity.taken === 'universal' ? 'universal' : 'particular'}: ${quoted(r.conclusion, lex)}. ${moodLine(r)}`
	);
	return steps;
}
