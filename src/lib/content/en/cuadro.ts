/**
 * English text of the square-of-opposition tool: doctrine (species, relations,
 * rules, matter) and the instructions and feedback of its three modes.
 *
 * Made from the Spanish (es/cuadro.ts), which follows the course notes 3.2,
 * 3.3 and 3.5. The square speaks of enunciations and of the four species; the
 * English says a term is distributed where the Spanish says «tomado
 * universalmente». Every proposition is written by the grammar (grammar.ts),
 * never by hand. Species letters and the terms S and P are plain text here;
 * the UI sets them in italics.
 */

import type { Species } from '../../logic/proposition';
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
} from '../../logic/square';
import type {
	CuadroText,
	MateriaText,
	RelationText,
	RuleText,
	SpeciesText,
	TruthText
} from '../types';
import { sentence } from './grammar';
import type { EnglishPair } from './nouns';

/** An abstract form in quotation marks: “All S are P”. */
const form = (s: Species) => `“${sentence(s, null)}”`;

const species = {
	A: { name: 'universal affirmative', form: form('A') },
	E: { name: 'universal negative', form: form('E') },
	I: { name: 'particular affirmative', form: form('I') },
	O: { name: 'particular negative', form: form('O') }
} as const satisfies Record<Species, SpeciesText>;

const relations = {
	contradictory: {
		singular: 'contradictory',
		plural: 'contradictories',
		pairs: 'A–O, E–I',
		definition: 'They differ in both quality and quantity.',
		rules: [
			'One is necessarily true and the other necessarily false.',
			'They cannot both be true, nor both be false.'
		],
		note: 'It is the strongest opposition: the one denies exactly what the other affirms.'
	},
	contrary: {
		singular: 'contrary',
		plural: 'contraries',
		pairs: 'A–E',
		definition: 'They are two universals that differ in quality.',
		rules: [
			'They cannot both be true.',
			'They can both be false, when the predicate belongs only to some individuals of the subject.',
			'Hence at least one of them is false.'
		]
	},
	subcontrary: {
		singular: 'subcontrary',
		plural: 'subcontraries',
		pairs: 'I–O',
		definition: 'They are two particulars that differ in quality.',
		rules: [
			'They cannot both be false.',
			'They can both be true.',
			'Hence at least one of them is true.'
		],
		note: 'It is an opposition only in a broad sense, because the subject may not denote the same individuals in the one and in the other.'
	},
	subalternation: {
		singular: 'subaltern',
		plural: 'subalterns',
		pairs: 'A–I, E–O',
		definition: 'They differ only in quantity; they have the same quality.',
		rules: [
			'If the universal (the superaltern) is true, the particular (the subaltern) is true as well: truth descends.',
			'If the particular (the subaltern) is false, the universal (the superaltern) is false as well: falsity ascends.'
		],
		note: 'They are not an opposition, since there is no difference between affirming and denying.'
	}
} as const satisfies Record<Relation, RelationText>;

const subalternRoles = {
	subalternant: 'superaltern',
	subalternate: 'subaltern'
} as const satisfies Record<SubalternRole, string>;

/**
 * The word naming `target` in relation to `given`, as it completes
 * “… is the ___ of A”: “contradictory”, “contrary”, “subcontrary”,
 * “subaltern” or “superaltern”.
 */
function relationOf(target: Species, given: Species): string {
	const relation = relationBetween(target, given);
	if (relation === 'subalternation') return subalternRoles[subalternRole(target)];
	return relations[relation].singular;
}

const truth = {
	V: { label: 'true', short: 'T' },
	F: { label: 'false', short: 'F' },
	ind: { label: 'undetermined', short: 'Und.' }
} as const satisfies Record<Inferred, TruthText>;

const materia = {
	necessary: {
		name: 'necessary',
		description: 'The predicate belongs to the subject per se, by reason of its essence.',
		example: '“man / mortal”'
	},
	impossible: {
		name: 'impossible',
		description:
			'The predicate is repugnant to the subject per se, because it excludes its nature.',
		example: '“man / winged”'
	},
	contingent: {
		name: 'contingent',
		description:
			'The predicate neither belongs to the subject per se nor is repugnant to it: it belongs to it or not contingently, per accidens.',
		example: '“man / white”'
	}
} as const satisfies Record<Materia, MateriaText>;

/** «A and E»: English, unlike the Spanish, has one conjunction before every letter. */
function pair(first: Species, second: Species): string {
	return `${first} and ${second}`;
}

const rules = {
	contradictory: (given, target, value) =>
		`${pair(given, target)} are contradictories: one is necessarily true and the other necessarily false. Since ${given} is ${truth[value].label}, ${target} is ${truth[value === 'V' ? 'F' : 'V'].label}.`,
	'contrary-from-true': (given, target) =>
		`${pair(given, target)} are contraries: they cannot both be true. If ${given} is true, ${target} is false.`,
	'contrary-from-false': (given, target) =>
		`${pair(given, target)} are contraries: they can both be false, so the falsity of ${given} does not settle the value of ${target}, which remains undetermined.`,
	'subcontrary-from-false': (given, target) =>
		`${pair(given, target)} are subcontraries: they cannot both be false. If ${given} is false, ${target} is true.`,
	'subcontrary-from-true': (given, target) =>
		`${pair(given, target)} are subcontraries: they can both be true, so the truth of ${given} does not settle the value of ${target}, which remains undetermined.`,
	'descent-from-true': (given, target) =>
		`${target} is the subaltern of ${given}; if the superaltern is true, the subaltern is true as well: truth descends.`,
	'descent-from-false': (given, target) =>
		`${target} is the subaltern of ${given}, but falsity does not descend: if the superaltern is false, the subaltern may be true or false. That is why ${target} remains undetermined.`,
	'ascent-from-false': (given, target) =>
		`${target} is the superaltern of ${given}; if the subaltern is false, the superaltern is false as well: falsity ascends.`,
	'ascent-from-true': (given, target) =>
		`${target} is the superaltern of ${given}, but truth does not ascend: if the subaltern is true, the superaltern may be true or false. That is why ${target} remains undetermined.`
} as const satisfies Record<RuleId, RuleText>;

/** What two species differ in, as it completes “… differs from it ___”. */
function differencePhrase(a: Species, b: Species): string {
	const { quantity, quality } = differences(a, b);
	if (quantity && quality) return 'in both quality and quantity';
	return quality ? 'only in quality' : 'only in quantity';
}

const build = {
	instructions:
		'Form the other three enunciations of the square: for each one, choose the quantifier and the copula.',
	/** Labels of the two groups of pieces. */
	groups: { quantifier: 'Quantifier', copula: 'Copula' },
	/** Shown for “All… are not…” and “No… are not…”. */
	nonCanonical:
		'That combination gives none of the four forms of the square. Build the enunciation with one of them: A, E, I, or O.',
	missing: 'This enunciation is not complete yet.',
	correct: (target: Species, given: Species) =>
		`Correct. ${target} is the ${relationOf(target, given)} of ${given}.`,
	/** `built` is the species the student actually formed, other than `target`. */
	wrong: (target: Species, given: Species, built: Species) => {
		const wanted = `The ${relationOf(target, given)} of ${given} differs from it ${differencePhrase(target, given)}: it is ${target}.`;
		const formed =
			built === given
				? `You have formed ${given} again, the given enunciation.`
				: `You have formed ${built}, which is the ${relationOf(built, given)} of ${given}.`;
		return `${wanted} ${formed}`;
	}
};

const infer = {
	instructions:
		'Given the truth value of one enunciation, state whether each of the other three is true, false, or undetermined, by the form alone, without considering the matter.',
	/** Lead-in before the given enunciation. */
	given: (value: TruthValue) => `Suppose that this enunciation is ${truth[value].label}:`,
	question: 'What follows for each of the other three?',
	correct: 'Correct.',
	missing: 'This enunciation still needs a value.',
	/**
	 * Closing remark for a corner the form leaves undetermined, when the terms
	 * are concrete. `value` is that corner's truth value in the given matter
	 * (`truthInMateria(materia, target)`).
	 */
	materiaAside: (m: Materia, value: TruthValue) =>
		`The form alone does not determine its value, but the matter does: these terms are of ${materia[m].name} matter, and in ${materia[m].name} matter this enunciation is ${truth[value].label}.`,
	/** Label of the group of answers. */
	valueLabel: 'Truth value',
	/** Texts of the three answers. */
	options: { V: 'True', F: 'False', ind: 'Undetermined' } satisfies Record<Inferred, string>,
	/** Heading of the answer panel. */
	answering: (s: Species) => `Value of ${s}, the ${species[s].name}`,
	/** Answer panel when the three corners have a value. */
	allAnswered:
		'You have given a value to all three enunciations. Check them, or choose one of them to change its value.',
	/** The right value of a corner, before the rule that settles it. */
	valueOf: (target: Species, value: Inferred) =>
		value === 'ind' ? `${target} remains undetermined.` : `${target} is ${truth[value].label}.`
};

/** The example of the existential import: the course's «hombres / mortales». */
const men: EnglishPair = {
	id: 'men-mortal',
	subject: { sg: 'man', pl: 'men' },
	predicate: 'mortal',
	materia: 'necessary'
};

const explore = {
	heading: 'Explore the square',
	intro:
		'Select a species or a relation to see its rules. Choose a matter to see which truth value each of the four enunciations takes.',
	materiaLabel: 'Matter',
	noMateria: 'Unspecified',
	existentialImportTitle: 'The universal presupposes that its subject exists',
	existentialImport: `Unlike modern logic, which reads ${form('A')} as a conditional, Aristotelian logic holds that the universal enunciation implies that its subject exists: “${sentence('A', men)}” means “there are ${men.subject.pl}, and all of them are ${men.predicate}”. That is why subalternation holds: ${form('I')} follows from ${form('A')}.`,
	/** Options of the matter selector, after `noMateria`. */
	materiaOptions: {
		necessary: 'Necessary',
		impossible: 'Impossible',
		contingent: 'Contingent'
	} satisfies Record<Materia, string>,
	/** Lead-in of the matter's example pair. */
	exampleLabel: 'Example',
	/** Detail panel with nothing selected. */
	prompt:
		'Select one of the four enunciations to see its diagram, or one of the relations to see its rules.',
	/**
	 * What each species says about the extension of S and P, as its Euler
	 * diagram shows it (notes 3.3 §5–6). Also the text alternative of the
	 * diagram. No sentence begins with the article “A”, which would read as
	 * the species.
	 */
	euler: {
		A: 'The whole of S is contained in P, but P is not exhausted by S: the subject is distributed and the predicate undistributed.',
		E: 'The whole of S is excluded from the whole of P: the subject and the predicate are both distributed.',
		I: 'Part of S coincides with part of P: the subject and the predicate are both undistributed.',
		O: 'Part of S is excluded from the whole of P: the subject is undistributed and the predicate distributed.'
	} satisfies Record<Species, string>,
	/** Caption of the Euler diagrams, as in the course figure. */
	eulerShading: 'Shaded: the portion of the predicate P that the enunciation puts in play.',
	/** One line of the list of relations of a species: “O is its contradictory”. */
	relationLine: (other: Species, s: Species) => `${other} is its ${relationOf(other, s)}`
};

const actions = {
	check: 'Check',
	next: 'Next exercise',
	retry: 'Try again',
	solution: 'Show the solution',
	abstractTerms: 'Abstract terms',
	concreteTerms: 'Concrete terms'
};

/** Interface text shared by the square's screens. */
const ui = {
	/** Accessible name of the figure. */
	figureLabel: 'The square of opposition',
	/** Tag on the corner whose enunciation is given. */
	given: 'given',
	/** Screen-reader text for a slot not yet chosen. */
	blank: 'blank',
	/** Screen-reader state of a corner after checking. */
	status: { correct: 'correct', wrong: 'incorrect' },
	/** Accessible label of a corner: “E, universal negative, given”. */
	corner: (s: Species, state?: string) =>
		state ? `${s}, ${species[s].name}, ${state}` : `${s}, ${species[s].name}`,
	/** Label of the concrete / abstract switch. */
	termsLabel: 'Terms',
	/** Heading of the builder panel. */
	forming: (s: Species) => `Form ${s}, the ${species[s].name}`,
	/** Builder panel when the three corners are complete. */
	allFormed: 'The three enunciations are formed. Check them, or choose one of them to change it.',
	feedbackHeading: 'Result',
	solutionShown: 'The solution is shown.',
	/** Quotation marks around a quoted enunciation. */
	quotes: { open: '“', close: '”' },
	/** One line of the solution, naming the relation. */
	solutionItem: (target: Species, given: Species) =>
		`${target} is the ${relationOf(target, given)} of ${given}.`
};

export const cuadro: CuadroText = {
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
};
