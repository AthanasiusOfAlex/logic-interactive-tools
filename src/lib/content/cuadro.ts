/**
 * Spanish text of the square-of-opposition tool: doctrine (species, relations,
 * rules, materia) and the instructions and feedback of its three modes.
 *
 * Wording follows the course notes 3.2, 3.3 and 3.5. Species letters and the
 * terms S and P are plain text here; the UI sets them in italics.
 */

import type { Species } from '../logic/proposition';
import {
	differences,
	relationBetween,
	subalternRole,
	type Inferred,
	type Materia,
	type Relation,
	type RuleId,
	type SubalternRole,
	type TruthValue
} from '../logic/square';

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

const species = {
	A: { name: 'universal afirmativa', form: '«Todo S es P»' },
	E: { name: 'universal negativa', form: '«Ningún S es P»' },
	I: { name: 'particular afirmativa', form: '«Algún S es P»' },
	O: { name: 'particular negativa', form: '«Algún S no es P»' }
} as const satisfies Record<Species, SpeciesText>;

const relations = {
	contradictory: {
		singular: 'contradictoria',
		plural: 'contradictorias',
		pairs: 'A–O, E–I',
		definition: 'Difieren a la vez en cualidad y en cantidad.',
		rules: [
			'Una es necesariamente verdadera y la otra necesariamente falsa.',
			'No pueden ser ambas verdaderas, ni ambas falsas.'
		],
		note: 'Es la oposición más fuerte: una niega exactamente lo que la otra afirma.'
	},
	contrary: {
		singular: 'contraria',
		plural: 'contrarias',
		pairs: 'A–E',
		definition: 'Son dos universales que difieren en cualidad.',
		rules: [
			'No pueden ser ambas verdaderas.',
			'Pueden ser ambas falsas, cuando el predicado conviene solo a algunos individuos del sujeto.',
			'Por tanto, al menos una es falsa.'
		]
	},
	subcontrary: {
		singular: 'subcontraria',
		plural: 'subcontrarias',
		pairs: 'I–O',
		definition: 'Son dos particulares que difieren en cualidad.',
		rules: [
			'No pueden ser ambas falsas.',
			'Pueden ser ambas verdaderas.',
			'Por tanto, al menos una es verdadera.'
		],
		note: 'Es oposición solo en sentido lato, porque el sujeto puede no denotar los mismos individuos en una y en otra.'
	},
	subalternation: {
		singular: 'subalterna',
		plural: 'subalternas',
		pairs: 'A–I, E–O',
		definition: 'Difieren solo en cantidad; tienen la misma cualidad.',
		rules: [
			'Si la universal (subalternante) es verdadera, la particular (subalternada) también lo es: la verdad desciende.',
			'Si la particular (subalternada) es falsa, la universal (subalternante) también lo es: la falsedad asciende.'
		],
		note: 'No son una oposición, pues no hay diferencia entre afirmar y negar.'
	}
} as const satisfies Record<Relation, RelationText>;

const subalternRoles = {
	subalternant: 'subalternante',
	subalternate: 'subalternada'
} as const satisfies Record<SubalternRole, string>;

/**
 * The word naming `target` in relation to `given`, as it completes
 * «… es la ___ de A»: «contradictoria», «contraria», «subcontraria»,
 * «subalternada» or «subalternante».
 */
function relationOf(target: Species, given: Species): string {
	const relation = relationBetween(target, given);
	if (relation === 'subalternation') return subalternRoles[subalternRole(target)];
	return relations[relation].singular;
}

const truth = {
	V: { label: 'verdadera', short: 'V' },
	F: { label: 'falsa', short: 'F' },
	ind: { label: 'indeterminada', short: 'Ind.' }
} as const satisfies Record<Inferred, TruthText>;

const materia = {
	necessary: {
		name: 'necesaria',
		description: 'El predicado conviene per se al sujeto, en razón de su esencia.',
		example: '«hombre / mortal»'
	},
	impossible: {
		name: 'imposible',
		description: 'El predicado repugna per se al sujeto, porque excluye su razón.',
		example: '«hombre / alado»'
	},
	contingent: {
		name: 'contingente',
		description:
			'El predicado ni conviene ni repugna per se al sujeto: le conviene o no de modo contingente, per accidens.',
		example: '«hombre / blanco»'
	}
} as const satisfies Record<Materia, MateriaText>;

/** «A y E», but «E e I»: the conjunction is «e» before the letter I. */
function pair(first: Species, second: Species): string {
	return `${first} ${second === 'I' ? 'e' : 'y'} ${second}`;
}

const rules = {
	contradictory: (given, target, value) =>
		`${pair(given, target)} son contradictorias: una es necesariamente verdadera y la otra necesariamente falsa. Como ${given} es ${truth[value].label}, ${target} es ${truth[value === 'V' ? 'F' : 'V'].label}.`,
	'contrary-from-true': (given, target) =>
		`${pair(given, target)} son contrarias: no pueden ser ambas verdaderas. Si ${given} es verdadera, ${target} es falsa.`,
	'contrary-from-false': (given, target) =>
		`${pair(given, target)} son contrarias: pueden ser ambas falsas, así que la falsedad de ${given} no fija el valor de ${target}, que queda indeterminada.`,
	'subcontrary-from-false': (given, target) =>
		`${pair(given, target)} son subcontrarias: no pueden ser ambas falsas. Si ${given} es falsa, ${target} es verdadera.`,
	'subcontrary-from-true': (given, target) =>
		`${pair(given, target)} son subcontrarias: pueden ser ambas verdaderas, así que la verdad de ${given} no fija el valor de ${target}, que queda indeterminada.`,
	'descent-from-true': (given, target) =>
		`${target} es la subalternada de ${given}; si la subalternante es verdadera, la subalternada también lo es: la verdad desciende.`,
	'descent-from-false': (given, target) =>
		`${target} es la subalternada de ${given}, pero la falsedad no desciende: si la subalternante es falsa, la subalternada puede ser verdadera o falsa. Por eso ${target} queda indeterminada.`,
	'ascent-from-false': (given, target) =>
		`${target} es la subalternante de ${given}; si la subalternada es falsa, la subalternante también lo es: la falsedad asciende.`,
	'ascent-from-true': (given, target) =>
		`${target} es la subalternante de ${given}, pero la verdad no asciende: si la subalternada es verdadera, la subalternante puede ser verdadera o falsa. Por eso ${target} queda indeterminada.`
} as const satisfies Record<RuleId, RuleText>;

/** What two species differ in, as it completes «… difiere de ella ___». */
function differencePhrase(a: Species, b: Species): string {
	const { quantity, quality } = differences(a, b);
	if (quantity && quality) return 'a la vez en cualidad y en cantidad';
	return quality ? 'solo en cualidad' : 'solo en cantidad';
}

const build = {
	instructions:
		'Forma las otras tres enunciaciones del cuadro: para cada una, elige el cuantificador y la cópula.',
	/** Labels of the two groups of pieces. */
	groups: { quantifier: 'Cuantificador', copula: 'Cópula' },
	/** Shown for «Todo… no es…» and «Ningún… no es…». */
	nonCanonical:
		'Esa combinación no da ninguna de las cuatro formas del cuadro. Construye la enunciación con una de ellas: A, E, I u O.',
	missing: 'Falta completar esta enunciación.',
	correct: (target: Species, given: Species) =>
		`Correcto. ${target} es la ${relationOf(target, given)} de ${given}.`,
	/** `built` is the species the student actually formed, other than `target`. */
	wrong: (target: Species, given: Species, built: Species) => {
		const wanted = `La ${relationOf(target, given)} de ${given} difiere de ella ${differencePhrase(target, given)}: es ${target}.`;
		const formed =
			built === given
				? `Has vuelto a formar ${given}, la enunciación dada.`
				: `Has formado ${built}, que es la ${relationOf(built, given)} de ${given}.`;
		return `${wanted} ${formed}`;
	}
};

const infer = {
	instructions:
		'Conocido el valor de verdad de una enunciación, indica si cada una de las otras tres es verdadera, falsa o indeterminada, atendiendo solo a la forma, sin considerar la materia.',
	/** Lead-in before the given enunciation. */
	given: (value: TruthValue) => `Supón que esta enunciación es ${truth[value].label}:`,
	question: '¿Qué se concluye de cada una de las otras tres?',
	correct: 'Correcto.',
	missing: 'Falta indicar el valor de esta enunciación.',
	/**
	 * Closing remark for a corner the form leaves indeterminada, when the terms
	 * are concrete. `value` is that corner's truth value in the given materia
	 * (`truthInMateria(materia, target)`).
	 */
	materiaAside: (m: Materia, value: TruthValue) =>
		`La forma sola no determina su valor, pero la materia sí: estos términos son de materia ${materia[m].name}, y en materia ${materia[m].name} esta enunciación es ${truth[value].label}.`,
	/** Label of the group of answers. */
	valueLabel: 'Valor de verdad',
	/** Texts of the three answers. */
	options: { V: 'Verdadera', F: 'Falsa', ind: 'Indeterminada' } satisfies Record<Inferred, string>,
	/** Heading of the answer panel. */
	answering: (s: Species) => `Valor de ${s}, la ${species[s].name}`,
	/** Answer panel when the three corners have a value. */
	allAnswered:
		'Has indicado el valor de las tres enunciaciones. Compruébalas, o elige una de ellas para cambiar su valor.',
	/** The right value of a corner, before the rule that settles it. */
	valueOf: (target: Species, value: Inferred) =>
		value === 'ind' ? `${target} queda indeterminada.` : `${target} es ${truth[value].label}.`
};

const explore = {
	heading: 'Explorar el cuadro',
	intro:
		'Selecciona una especie o una relación para ver sus reglas. Elige una materia para ver qué valor de verdad toma cada una de las cuatro enunciaciones.',
	materiaLabel: 'Materia',
	noMateria: 'Sin determinar',
	existentialImportTitle: 'La universal supone la existencia del sujeto',
	existentialImport:
		'A diferencia de la lógica moderna, que lee «Todo S es P» como un condicional, la lógica aristotélica entiende que la enunciación universal implica que su sujeto existe: «Todos los hombres son mortales» significa «existen hombres, y todos ellos son mortales». Por eso vale la subalternación: de «Todo S es P» se sigue «Algún S es P».',
	/** Options of the materia selector, after `noMateria`. */
	materiaOptions: {
		necessary: 'Necesaria',
		impossible: 'Imposible',
		contingent: 'Contingente'
	} satisfies Record<Materia, string>,
	/** Lead-in of the materia's example pair. */
	exampleLabel: 'Ejemplo',
	/** Detail panel with nothing selected. */
	prompt:
		'Selecciona una de las cuatro enunciaciones para ver su diagrama, o una de las relaciones para ver sus reglas.',
	/**
	 * What each species says about the extension of S and P, as its Euler
	 * diagram shows it (notes 3.3 §5–6). Also the text alternative of the diagram.
	 */
	euler: {
		A: 'Todo S está contenido en P, pero P no se agota en S: el sujeto se toma universalmente y el predicado particularmente.',
		E: 'Todo S queda excluido de todo P: el sujeto y el predicado se toman universalmente.',
		I: 'Una parte de S coincide con una parte de P: el sujeto y el predicado se toman particularmente.',
		O: 'Una parte de S queda excluida de P entero: el sujeto se toma particularmente y el predicado universalmente.'
	} satisfies Record<Species, string>,
	/** Caption of the Euler diagrams, as in the course figure. */
	eulerShading: 'Sombreada, la porción del predicado P que la enunciación pone en juego.',
	/** One line of the list of relations of a species: «O es su contradictoria». */
	relationLine: (other: Species, s: Species) => `${other} es su ${relationOf(other, s)}`
};

const actions = {
	check: 'Comprobar',
	next: 'Siguiente ejercicio',
	retry: 'Volver a intentarlo',
	solution: 'Ver la solución',
	abstractTerms: 'Términos abstractos',
	concreteTerms: 'Términos concretos'
};

/** Interface text shared by the square's screens. */
const ui = {
	/** Accessible name of the figure. */
	figureLabel: 'El cuadro de oposiciones',
	/** Tag on the corner whose enunciation is given. */
	given: 'dada',
	/** Screen-reader text for a slot not yet chosen. */
	blank: 'hueco',
	/** Screen-reader state of a corner after checking. */
	status: { correct: 'correcta', wrong: 'incorrecta' },
	/** Accessible label of a corner: «E, universal negativa, dada». */
	corner: (s: Species, state?: string) =>
		state ? `${s}, ${species[s].name}, ${state}` : `${s}, ${species[s].name}`,
	/** Label of the concrete / abstract switch. */
	termsLabel: 'Términos',
	/** Heading of the builder panel. */
	forming: (s: Species) => `Forma ${s}, la ${species[s].name}`,
	/** Builder panel when the three corners are complete. */
	allFormed:
		'Las tres enunciaciones están formadas. Compruébalas, o elige una de ellas para cambiarla.',
	feedbackHeading: 'Resultado',
	solutionShown: 'Se muestra la solución.',
	/** Guillemets around a quoted enunciation. */
	quotes: { open: '«', close: '»' },
	/** One line of the solution, naming the relation. */
	solutionItem: (target: Species, given: Species) =>
		`${target} es la ${relationOf(target, given)} de ${given}.`
};

export const cuadro = {
	ui,
	species,
	relations,
	subalternRoles,
	relationOf,
	truth,
	materia,
	rules,
	build,
	infer,
	explore,
	actions
} as const;
