/**
 * Italian text of the square-of-opposition tool: doctrine (species, relations,
 * rules, materia) and the instructions and feedback of its three modes.
 *
 * Translated from the Spanish (es/cuadro.ts), which follows the course notes
 * 3.2, 3.3 and 3.5; the vocabulary is that of GLOSSARY.md and, where the
 * glossary is silent, of Contat's textbook. The square speaks of
 * «enunciazioni». Species letters and the terms S and P are plain text here;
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

/** An abstract form, as the grammar writes it, in guillemets: «Ogni S è P». */
const form = (s: Species): string => `«${sentence(s, null)}»`;

const species = {
	A: { name: 'universale affermativa', form: form('A') },
	E: { name: 'universale negativa', form: form('E') },
	I: { name: 'particolare affermativa', form: form('I') },
	O: { name: 'particolare negativa', form: form('O') }
} satisfies Record<Species, SpeciesText>;

/**
 * The name of a species with its article: «l'universale affermativa», «la
 * particolare negativa». The names are this file's own, never a noun of the bank.
 */
function theSpecies(s: Species): string {
	const { name } = species[s];
	return /^[aeiou]/.test(name) ? `l'${name}` : `la ${name}`;
}

const relations = {
	contradictory: {
		singular: 'contraddittoria',
		plural: 'contraddittorie',
		pairs: 'A–O, E–I',
		definition: 'Differiscono sia in qualità sia in quantità.',
		rules: [
			"L'una è necessariamente vera e l'altra necessariamente falsa.",
			'Non possono essere entrambe vere, né entrambe false.'
		],
		note: "È l'opposizione più forte: l'una nega esattamente ciò che l'altra afferma."
	},
	contrary: {
		singular: 'contraria',
		plural: 'contrarie',
		pairs: 'A–E',
		definition: 'Sono due universali che differiscono in qualità.',
		rules: [
			'Non possono essere entrambe vere.',
			'Possono essere entrambe false, quando il predicato conviene solo ad alcuni individui del soggetto.',
			'Perciò almeno una è falsa.'
		]
	},
	subcontrary: {
		singular: 'subcontraria',
		plural: 'subcontrarie',
		pairs: 'I–O',
		definition: 'Sono due particolari che differiscono in qualità.',
		rules: [
			'Non possono essere entrambe false.',
			'Possono essere entrambe vere.',
			'Perciò almeno una è vera.'
		],
		note: "È opposizione solo in senso lato, perché il soggetto può non denotare gli stessi individui nell'una e nell'altra."
	},
	subalternation: {
		singular: 'subalterna',
		plural: 'subalterne',
		pairs: 'A–I, E–O',
		definition: 'Differiscono solo in quantità; hanno la stessa qualità.',
		rules: [
			"Se l'universale (subalternante) è vera, anche la particolare (subalternata) lo è: la verità discende.",
			"Se la particolare (subalternata) è falsa, anche l'universale (subalternante) lo è: la falsità ascende."
		],
		note: "Non sono un'opposizione, perché non c'è differenza tra affermare e negare."
	}
} satisfies Record<Relation, RelationText>;

const subalternRoles = {
	subalternant: 'subalternante',
	subalternate: 'subalternata'
} satisfies Record<SubalternRole, string>;

/**
 * The word naming `target` in relation to `given`, as it completes
 * «… è la ___ di A»: «contraddittoria», «contraria», «subcontraria»,
 * «subalternata» or «subalternante».
 */
function relationOf(target: Species, given: Species): string {
	const relation = relationBetween(target, given);
	if (relation === 'subalternation') return subalternRoles[subalternRole(target)];
	return relations[relation].singular;
}

const truth = {
	V: { label: 'vera', short: 'V' },
	F: { label: 'falsa', short: 'F' },
	ind: { label: 'indeterminata', short: 'Ind.' }
} satisfies Record<Inferred, TruthText>;

const materia = {
	necessary: {
		name: 'necessaria',
		description: 'Il predicato conviene per se al soggetto, in ragione della sua essenza.',
		example: '«uomo / mortale»'
	},
	impossible: {
		name: 'impossibile',
		description: 'Il predicato ripugna per se al soggetto, perché ne esclude la ragione.',
		example: '«uomo / alato»'
	},
	contingent: {
		name: 'contingente',
		description:
			'Il predicato né conviene né ripugna per se al soggetto: gli conviene o no in modo contingente, per accidens.',
		example: '«uomo / bianco»'
	}
} satisfies Record<Materia, MateriaText>;

/** «A e I», but «A ed E»: the conjunction is «ed» before the letter E. */
function pair(first: Species, second: Species): string {
	return `${first} ${second === 'E' ? 'ed' : 'e'} ${second}`;
}

const rules = {
	contradictory: (given, target, value) =>
		`${pair(given, target)} sono contraddittorie: l'una è necessariamente vera e l'altra necessariamente falsa. Poiché ${given} è ${truth[value].label}, ${target} è ${truth[value === 'V' ? 'F' : 'V'].label}.`,
	'contrary-from-true': (given, target) =>
		`${pair(given, target)} sono contrarie: non possono essere entrambe vere. Se ${given} è vera, ${target} è falsa.`,
	'contrary-from-false': (given, target) =>
		`${pair(given, target)} sono contrarie: possono essere entrambe false, quindi la falsità di ${given} non fissa il valore di ${target}, che resta indeterminata.`,
	'subcontrary-from-false': (given, target) =>
		`${pair(given, target)} sono subcontrarie: non possono essere entrambe false. Se ${given} è falsa, ${target} è vera.`,
	'subcontrary-from-true': (given, target) =>
		`${pair(given, target)} sono subcontrarie: possono essere entrambe vere, quindi la verità di ${given} non fissa il valore di ${target}, che resta indeterminata.`,
	'descent-from-true': (given, target) =>
		`${target} è la subalternata di ${given}; se la subalternante è vera, anche la subalternata lo è: la verità discende.`,
	'descent-from-false': (given, target) =>
		`${target} è la subalternata di ${given}, ma la falsità non discende: se la subalternante è falsa, la subalternata può essere vera o falsa. Per questo ${target} resta indeterminata.`,
	'ascent-from-false': (given, target) =>
		`${target} è la subalternante di ${given}; se la subalternata è falsa, anche la subalternante lo è: la falsità ascende.`,
	'ascent-from-true': (given, target) =>
		`${target} è la subalternante di ${given}, ma la verità non ascende: se la subalternata è vera, la subalternante può essere vera o falsa. Per questo ${target} resta indeterminata.`
} satisfies Record<RuleId, RuleText>;

/** What two species differ in, as it completes «… ne differisce ___». */
function differencePhrase(a: Species, b: Species): string {
	const { quantity, quality } = differences(a, b);
	if (quantity && quality) return 'sia in qualità sia in quantità';
	return quality ? 'solo in qualità' : 'solo in quantità';
}

const build = {
	instructions:
		'Forma le altre tre enunciazioni del quadrato: per ciascuna, scegli il quantificatore e la copula.',
	/** Labels of the two groups of pieces. */
	groups: { quantifier: 'Quantificatore', copula: 'Copula' },
	/** Shown for «Ogni… non è…» and «Nessun… non è…». */
	nonCanonical:
		"Questa combinazione non dà nessuna delle quattro forme del quadrato. Costruisci l'enunciazione con una di esse: A, E, I o O.",
	missing: 'Resta da completare questa enunciazione.',
	correct: (target: Species, given: Species) =>
		`Corretto. ${target} è la ${relationOf(target, given)} di ${given}.`,
	/** `built` is the species the student actually formed, other than `target`. */
	wrong: (target: Species, given: Species, built: Species) => {
		const wanted = `La ${relationOf(target, given)} di ${given} ne differisce ${differencePhrase(target, given)}: è ${target}.`;
		const formed =
			built === given
				? `Hai formato di nuovo ${given}, l'enunciazione data.`
				: `Hai formato ${built}, che è la ${relationOf(built, given)} di ${given}.`;
		return `${wanted} ${formed}`;
	}
};

const infer = {
	instructions:
		"Noto il valore di verità di un'enunciazione, indica se ciascuna delle altre tre è vera, falsa o indeterminata, badando solo alla forma, senza considerare la materia.",
	/** Lead-in before the given enunciation. */
	given: (value: TruthValue) => `Supponi che questa enunciazione sia ${truth[value].label}:`,
	question: 'Che cosa si conclude di ciascuna delle altre tre?',
	correct: 'Corretto.',
	missing: 'Resta da indicare il valore di questa enunciazione.',
	/**
	 * Closing remark for a corner the form leaves indeterminata, when the terms
	 * are concrete. `value` is that corner's truth value in the given materia
	 * (`truthInMateria(materia, target)`).
	 */
	materiaAside: (m: Materia, value: TruthValue) =>
		`La forma da sola non ne determina il valore, ma la materia sì: questi termini sono di materia ${materia[m].name}, e in materia ${materia[m].name} questa enunciazione è ${truth[value].label}.`,
	/** Label of the group of answers. */
	valueLabel: 'Valore di verità',
	/** Texts of the three answers. */
	options: { V: 'Vera', F: 'Falsa', ind: 'Indeterminata' } satisfies Record<Inferred, string>,
	/** Heading of the answer panel. */
	answering: (s: Species) => `Valore di ${s}, ${theSpecies(s)}`,
	/** Answer panel when the three corners have a value. */
	allAnswered:
		'Hai indicato il valore delle tre enunciazioni. Verificale, o scegline una per cambiarne il valore.',
	/** The right value of a corner, before the rule that settles it. */
	valueOf: (target: Species, value: Inferred) =>
		value === 'ind' ? `${target} resta indeterminata.` : `${target} è ${truth[value].label}.`
};

/** The concrete example of the existential import, as the grammar writes the pair uomini-mortali. */
const allMenAreMortal = 'Tutti gli uomini sono mortali';

const explore = {
	heading: 'Esplorare il quadrato',
	intro:
		'Seleziona una specie o una relazione per vederne le regole. Scegli una materia per vedere quale valore di verità assume ciascuna delle quattro enunciazioni.',
	materiaLabel: 'Materia',
	noMateria: 'Non determinata',
	existentialImportTitle: "L'universale suppone l'esistenza del soggetto",
	existentialImport: `A differenza della logica moderna, che legge ${form('A')} come un condizionale, la logica aristotelica ritiene che l'enunciazione universale implichi l'esistenza del suo soggetto: «${allMenAreMortal}» significa «esistono degli uomini, e sono tutti mortali». Per questo vale la subalternazione: da ${form('A')} segue ${form('I')}.`,
	/** Options of the materia selector, after `noMateria`. */
	materiaOptions: {
		necessary: 'Necessaria',
		impossible: 'Impossibile',
		contingent: 'Contingente'
	} satisfies Record<Materia, string>,
	/** Lead-in of the materia's example pair. */
	exampleLabel: 'Esempio',
	/** Detail panel with nothing selected. */
	prompt:
		'Seleziona una delle quattro enunciazioni per vederne il diagramma, o una delle relazioni per vederne le regole.',
	/**
	 * What each species says about the extension of S and P, as its Euler
	 * diagram shows it (notes 3.3 §5–6). Also the text alternative of the diagram.
	 */
	euler: {
		A: 'Tutto S è contenuto in P, ma P non si esaurisce in S: il soggetto è preso universalmente e il predicato particolarmente.',
		E: 'Tutto S è escluso da tutto P: il soggetto e il predicato sono presi universalmente.',
		I: 'Una parte di S coincide con una parte di P: il soggetto e il predicato sono presi particolarmente.',
		O: 'Una parte di S è esclusa da P intero: il soggetto è preso particolarmente e il predicato universalmente.'
	} satisfies Record<Species, string>,
	/** Caption of the Euler diagrams, as in the course figure. */
	eulerShading: "Ombreggiata, la porzione del predicato P che l'enunciazione mette in gioco.",
	/** One line of the list of relations of a species: «O è la sua contraddittoria». */
	relationLine: (other: Species, s: Species) => `${other} è la sua ${relationOf(other, s)}`
};

const actions = {
	check: 'Verifica',
	next: 'Esercizio successivo',
	retry: 'Riprova',
	solution: 'Vedi la soluzione',
	abstractTerms: 'Termini astratti',
	concreteTerms: 'Termini concreti'
};

/** Interface text shared by the square's screens. */
const ui = {
	/** Accessible name of the figure. */
	figureLabel: 'Il quadrato delle opposizioni',
	/** Tag on the corner whose enunciation is given. */
	given: 'data',
	/** Screen-reader text for a slot not yet chosen. */
	blank: 'spazio vuoto',
	/** Screen-reader state of a corner after checking. */
	status: { correct: 'corretta', wrong: 'errata' },
	/** Accessible label of a corner: «E, universale negativa, data». */
	corner: (s: Species, state?: string) =>
		state ? `${s}, ${species[s].name}, ${state}` : `${s}, ${species[s].name}`,
	/** Label of the concrete / abstract switch. */
	termsLabel: 'Termini',
	/** Heading of the builder panel. */
	forming: (s: Species) => `Forma ${s}, ${theSpecies(s)}`,
	/** Builder panel when the three corners are complete. */
	allFormed: 'Le tre enunciazioni sono formate. Verificale, o scegline una per cambiarla.',
	feedbackHeading: 'Risultato',
	solutionShown: 'Viene mostrata la soluzione.',
	/** Guillemets around a quoted enunciation. */
	quotes: { open: '«', close: '»' },
	/** One line of the solution, naming the relation. */
	solutionItem: (target: Species, given: Species) =>
		`${target} è la ${relationOf(target, given)} di ${given}.`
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
