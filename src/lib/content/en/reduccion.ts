/**
 * English text of the reduction tool (course notes 4.5, with 3.6, 4.3 and
 * referencia-19-modos.md), from the Spanish original (../es/reduccion.ts):
 * the labels of the board, and the instructions and feedback of its three
 * modes.
 *
 * The terms S, M, and P stand alone as words in every string, so that the UI
 * can set them in italics and in their colours; no other lone capital S, M or
 * P occurs. The species letters A, E, I, O are names of propositions («an A»,
 * «the O»), so no string uses the article «A» or the pronoun «I» where it
 * could be read as one. Quoted propositions are in curly quotation marks and
 * come from ./silogismo, plural throughout («All S are P»).
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M, and P, or a triple of nouns from the
 * bank (ternas.ts). A term mentioned alone is the singular noun in quotation
 * marks, and a term that is distributed is «the term “mammal”» (`termTaken`).
 * The UI finds the nouns in a message by their forms, so no form of the bank
 * occurs in the fixed wording (reduccion.test.ts).
 *
 * Where the Spanish says «tomado universalmente», the English says
 * *distributed* (GLOSSARY.md). The Latin *per accidens* stands where the
 * Spanish says «por accidente»; the strings carry no markup.
 *
 * The messages that map every outcome of the engine of the direct reduction
 * (src/lib/logic/reduction.ts) to its text are made, below `directa`, by the
 * shared functions of ../shared/reduccion-messages.ts from the phrases here.
 */

import type { ConversionKind, ConversionRefusal } from '../../logic/conversion';
import type { Absurdum } from '../../logic/absurdum';
import type { Species } from '../../logic/proposition';
import type { FirstFigureFault, Premise, Target, Traditional } from '../../logic/reduction';
import { relationBetween, subalternRole } from '../../logic/square';
import {
	contradictoryOf,
	moodById,
	type Categorical,
	type Figure,
	type Mood,
	type MoodId
} from '../../logic/syllogism';
import { reduccionMessages } from '../shared/reduccion-messages';
import type { ReduccionText } from '../types';
import { cuadro } from './cuadro';
import {
	figureLabel,
	figureNames,
	legendEntry,
	ordinals,
	quoted,
	roles,
	rolesFull,
	sentence,
	the,
	termLabel,
	termName,
	termTaken,
	terms,
	words,
	type Lexicon
} from './silogismo';

/** The place of the middle term in each figure (notes 4.3 §2). */
const middlePlaces = {
	1: 'sub-prae',
	2: 'prae-prae',
	3: 'sub-sub',
	4: 'prae-sub'
} as const satisfies Record<Figure, string>;

/** Where the middle term stands, as it completes «the middle term is ___». */
const middleWhere = {
	1: 'the subject in the major and the predicate in the minor',
	2: 'the predicate in both premises',
	3: 'the subject in both premises',
	4: 'the predicate in the major and the subject in the minor'
} as const satisfies Record<Figure, string>;

/** The kind of a conversion, as in «Convert the major (simple)». */
const conversionKinds = {
	simple: 'simple',
	accidental: 'per accidens'
} as const satisfies Record<ConversionKind, string>;

/** The kind as an adverb, inside a sentence: «is converted simply». */
const conversionAdverbs = {
	simple: 'simply',
	accidental: 'per accidens'
} as const satisfies Record<ConversionKind, string>;

/** The conversion named alone, for the arrow of the reconverted conclusion. */
const conversionNames = {
	simple: 'Simple conversion',
	accidental: 'Conversion per accidens'
} as const satisfies Record<ConversionKind, string>;

/** Spelled-out counts, for the notes of the terms switch (digits beyond). */
const countWords = [
	'zero',
	'one',
	'two',
	'three',
	'four',
	'five',
	'six',
	'seven',
	'eight',
	'nine',
	'ten',
	'eleven',
	'twelve',
	'thirteen',
	'fourteen',
	'fifteen',
	'sixteen',
	'seventeen',
	'eighteen',
	'nineteen'
];

const spelled = (n: number): string => countWords[n] ?? String(n);

/** «all thirteen», but «both» of two, where the Spanish says «los dos». */
const allOf = (total: number): string => (total === 2 ? 'both' : `all ${spelled(total)}`);

/** The switch between abstract and concrete terms, with the same words as in the square. */
const termsSwitch: ReduccionText['shared']['termsSwitch'] = {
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
				? `You have not yet done ${total === 2 ? 'either' : 'any'} of the ${spelled(total)} moods with S, M, and P.`
				: `You have done ${spelled(done)} of the ${spelled(total)} moods with S, M, and P.`;
		return `${progress} When you have done ${allOf(total)}, the exercises will come with concrete terms.`;
	},
	/** Under the switch, once every mood has been done with S, M, and P. */
	reached: (total: number) =>
		`You have done ${allOf(total)} moods with S, M, and P: from now on the exercises come with concrete terms.`
};

const shared: ReduccionText['shared'] = {
	/** «2nd figure». */
	figure: figureLabel,
	/** Headings of the figures in «The moods». */
	figureNames,
	middlePlaces,
	roles,
	rolesFull,
	the,
	terms,
	termsSwitch,
	conversionKinds,
	original: 'Original syllogism',
	working: 'Your reduction',
	/** The empty conclusion row of the working copy. */
	noConclusion: 'no conclusion yet',
	/** The row under the conclusion drawn, once it has been converted. */
	reconverted: 'Reconverted conclusion',
	goal: 'Goal: first figure',
	/** Text alternative of the small sketch of sub-prae next to the goal. */
	goalSketch: 'The middle term, subject in the major and predicate in the minor: sub-prae.',
	/** Accessible name of the arrow from the conclusion drawn to the reconverted one. */
	reconversionArrow: (kind: ConversionKind) => conversionNames[kind],
	/** Screen-reader text of a row of the working copy: «Minor: No S are M, selected». */
	rowLabel: (
		role: Target | 'reconverted',
		p: Categorical | null,
		selected = false,
		lexicon: Lexicon = null
	) => {
		const name = role === 'reconverted' ? 'Reconverted conclusion' : rolesFull[role];
		const text = p === null ? `${name}: still empty` : `${name}: ${sentence(p, lexicon)}`;
		return selected ? `${text}, selected` : text;
	},
	/** Screen-reader text of the term legend: «S, minor term», «whale, minor term». */
	termLabel,
	/** The visible legend of a term: «S minor term», «whale · minor term». */
	legendEntry,
	next: 'Next mood',
	restart: 'Start over'
};

// ----- C. direct reduction ------------------------------------------------------------

/** «convert the major simply», «reconvert the conclusion per accidens». */
function convertImperative(target: Target, kind: ConversionKind): string {
	const verb = target === 'conclusion' ? 'reconvert' : 'convert';
	return `${verb} ${the[target]} ${conversionAdverbs[kind]}`;
}

/** The converse that a refused conversion would give, with the quantity kept. */
function swapped(p: Categorical): Categorical {
	return { species: p.species, subject: p.predicate, predicate: p.subject };
}

/**
 * Why a species does not admit a conversion (notes 3.6 §4). `kind` is the
 * conversion that was asked for. With nouns, the term distributed is «the
 * term “mammal”», so that what is said is plainly said of the term.
 */
const conversionRefusals = {
	'a-not-simple': (p: Categorical, _kind?: ConversionKind, lexicon: Lexicon = null) =>
		`The A does not convert simply: ${quoted(swapped(p), lexicon)} would distribute ${termTaken(p.predicate, lexicon)}, which is undistributed in ${quoted(p, lexicon)}.`,
	'i-not-accidental': () =>
		'The I does not convert per accidens: that conversion lowers a universal to a particular, and the I is already particular.',
	'o-not-convertible': (p: Categorical, kind: ConversionKind, lexicon: Lexicon = null) =>
		kind === 'simple'
			? `The O does not convert, either simply or per accidens: ${quoted(swapped(p), lexicon)} would distribute ${termTaken(p.subject, lexicon)}, which is undistributed in ${quoted(p, lexicon)}.`
			: 'The O does not convert, either simply or per accidens: conversion per accidens lowers a universal to a particular, and the O is already particular.'
} as const satisfies Record<
	ConversionRefusal,
	(p: Categorical, kind: ConversionKind, lexicon?: Lexicon) => string
>;

/** The special laws of the first figure (notes 4.3 §2), as they complete «where ___». */
const firstFigureLaws = {
	'major-particular': 'the major cannot be particular',
	'minor-negative': 'the minor cannot be negative'
} as const satisfies Record<FirstFigureFault, string>;

/** «Premises transposed: …», alone or as the start of the note on the longer road. */
const transposed =
	'Premises transposed: the one that was the minor now acts as the major, and the major as the minor.';

const directa: ReduccionText['directa'] = {
	title: 'Direct reduction',
	instructions:
		'Bring the syllogism to a mood of the first figure with the same terms: convert and transpose the premises until the middle term is sub-prae. The reduction is finished when you reach the original conclusion.',

	panel: {
		/** Panel heading with nothing selected. */
		convertHeading: 'Convert',
		/** Panel heading with a proposition selected: «Convert the major». */
		convert: (t: Target) => `Convert ${the[t]}`,
		/** Shown with nothing selected. */
		prompt: 'Select a proposition to convert it.',
		simple: 'Simply',
		accidental: 'Per accidens',
		premises: 'The premises',
		transpose: 'Transpose',
		conclude: 'Already in the first figure',
		check: 'Check the reduction',
		next: shared.next
	},

	steps: {
		heading: 'Steps',
		none: 'You have not taken any step yet.',
		undo: 'Undo',
		restart: shared.restart,
		/** «Convert the major (simple)», «Reconvert the conclusion (simple)». */
		convert: (t: Target, k: ConversionKind) =>
			`${t === 'conclusion' ? 'Reconvert' : 'Convert'} ${the[t]} (${conversionKinds[k]})`,
		transpose: 'Transpose the premises',
		/** «First figure: Celarent». */
		conclude: (mood: MoodId) => `First figure: ${moodById(mood).name}`,
		/** The same before the mood is known. */
		firstFigure: 'First figure'
	},

	help: {
		hint: 'Hint',
		solution: 'Show the solution',
		letters: 'The letters of the name'
	},

	/** The list from which the student picks the mood to reduce. */
	picker: {
		toggle: 'Choose another mood',
		/** Name of the group of moods, for assistive technology. */
		label: 'Moods that are reduced directly'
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
				? `The conclusion ${quoted(from, lexicon)} is reconverted ${conversionAdverbs[k]} into ${quoted(to, lexicon)}.`
				: `${t === 'major' ? 'The major' : 'The minor'}, ${quoted(from, lexicon)}, is converted ${conversionAdverbs[k]} into ${quoted(to, lexicon)}.`,
		/** E per accidens: legitimate, but it only weakens (notes 3.6, «conversiones degeneradas»). */
		degenerate: (from: Categorical, to: Categorical, lexicon: Lexicon = null) =>
			`${quoted(from, lexicon)} is converted per accidens into ${quoted(to, lexicon)}. That conversion exists, but it is not useful: it only weakens the proposition.`,
		/** Deliberately silent about the conclusion: the student must notice that it will need reconverting. */
		transposed,
		/**
		 * A transposition of premises that are alike (the same species, the middle
		 * term in the same place: Darapti), away from the order of the original
		 * conclusion. It is the longer road: it says so, without saying which the
		 * shorter one is.
		 */
		transposedAlike: `${transposed} In a mood like this one, with both premises of the same species and the middle term in the same place, the order of the premises does not matter for validity. From here the reduction is still possible, but there is a shorter way, without transposing.`,
		/** The first-figure claim holds. */
		concluded: (mood: MoodId, conclusion: Categorical, lexicon: Lexicon = null) =>
			`Indeed: the middle term is sub-prae and the premises form a ${moodById(mood).name}, which concludes ${quoted(conclusion, lexicon)}.`,
		refusals: {
			conversion: conversionRefusals,
			'premises-settled':
				'The conclusion has already been drawn: the premises are not changed any further. To change them, undo the steps needed.',
			'no-conclusion':
				'There is no conclusion to convert yet: the conclusion is drawn when the premises form a mood of the first figure.'
		},
		/** The first-figure claim fails: the middle term is not sub-prae. The one message that names the figure. */
		misplaced: (f: Exclude<Figure, 1>) =>
			`The middle term is not sub-prae yet: it is ${middleWhere[f]}, so the premises are in the ${ordinals[f]} figure (${middlePlaces[f]}).`,
		/** The first-figure claim fails: sub-prae, but not one of the four perfect moods. */
		notLegitimate: (faults: readonly FirstFigureFault[]) => {
			const lead =
				'The middle term is sub-prae, but the premises do not form a legitimate mood of the first figure';
			const major = faults.includes('major-particular');
			const minor = faults.includes('minor-negative');
			if (major && minor)
				return `${lead}, where the major cannot be particular, nor the minor negative.`;
			if (major) return `${lead}, where ${firstFigureLaws['major-particular']}.`;
			if (minor) return `${lead}, where ${firstFigureLaws['minor-negative']}.`;
			return `${lead}.`;
		},
		/** Said at once after a legitimate operation that leaves the original conclusion out of reach. */
		deadEnd: (degenerate: boolean) =>
			degenerate
				? 'The E does convert per accidens, but that conversion is not useful: it weakens the proposition, and from here the original conclusion can no longer be reached. Undo the last step.'
				: 'The step is legitimate, but from here the original conclusion can no longer be reached. Undo the last step.',
		completion: {
			'no-conclusion':
				'The reduction is not finished yet: the premises have not yet given any conclusion.',
			/** «The conclusion still has to be reconverted»; which conversion is left to the hint. */
			'needs-reconversion': (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`The conclusion still has to be reconverted: ${quoted(now, lexicon)} is not yet the original conclusion, ${quoted(goal, lexicon)}.`,
			unreachable: (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`From ${quoted(now, lexicon)} the original conclusion, ${quoted(goal, lexicon)}, can no longer be reached. Undo steps or start over.`
		},
		/** The reduction is finished. */
		complete: (mood: MoodId, perfect: MoodId) =>
			`Reduction complete: ${moodById(mood).name} is reduced to ${moodById(perfect).name}, with the same terms.`,
		/**
		 * After a valid reduction that is not the traditional one (only Darapti and
		 * Bamalip allow it); the page then lists the traditional steps.
		 */
		traditional: (mood: MoodId, perfect: MoodId) =>
			`Your reduction is valid, though it is not the traditional one. The traditional one reduces ${moodById(mood).name} to ${moodById(perfect).name} with these steps:`,
		/** After «Show the solution». */
		solutionShown: 'The solution is shown: go over its steps.'
	},

	/** The hint for each kind of next operation (`hint` in reduction.ts). */
	hints: {
		convert: (t: Target, k: ConversionKind) => `Hint: ${convertImperative(t, k)}.`,
		transpose: 'Hint: transpose the premises.',
		conclude: 'Hint: the premises are already in the first figure.',
		check: 'Hint: you already have the original conclusion. Check the reduction.',
		deadEnd:
			'Hint: from here the original conclusion can no longer be reached. Undo steps or start over.'
	},

	/** The letters of the name (notes 4.3 §4 and the box of 4.5 §2). */
	letters: {
		heading: 'The letters of the name',
		optional:
			'The letters of the name are an optional aid: they show how to reduce the mood, but it can be reduced without them.',
		/** Screen-reader text of the spelled name. */
		spelled: (mood: MoodId) => `The letters of ${moodById(mood).name}`,
		/** What each letter says, as a line of the list next to the letter. */
		lines: {
			perfectSelf: 'the initial of a perfect mood: there is nothing to reduce',
			perfect: (mood: MoodId) => `the perfect mood it is reduced to: ${moodById(mood).name}`,
			species: (of: Target, species: Species) =>
				`${the[of]}: ${species}, ${cuadro.species[species].name}`,
			convert: convertImperative,
			transpose: 'transpose the premises (mutare)',
			absurdum: 'only reduction ad absurdum is possible'
		}
	}
};

export const { letterText, stepLabel, refusalText, operationFeedback, completionText, hintText } =
	reduccionMessages({
		steps: directa.steps,
		feedback: directa.feedback,
		hints: directa.hints,
		letters: directa.letters.lines
	});

// ----- D. reduction ad absurdum -------------------------------------------------------

/**
 * Why a proposition over the terms of the conclusion, other than its
 * contradictory, does not suppose the conclusion false. Uses the vocabulary of
 * the square (notes 3.5).
 */
function notTheSupposition(chosen: Categorical, conclusion: Categorical, lexicon: Lexicon): string {
	if (chosen.species === conclusion.species) {
		return `${quoted(chosen, lexicon)} is the conclusion itself. To suppose it false is to take its contradictory.`;
	}
	const relation = relationBetween(chosen.species, conclusion.species);
	const name = cuadro.relationOf(chosen.species, conclusion.species);
	const lead = `${quoted(chosen, lexicon)} is the ${name} of the conclusion`;
	const take = 'You have to take the contradictory of the conclusion.';
	switch (relation) {
		case 'contradictory':
			throw new Error('The contradictory is the right answer');
		case 'contrary':
			return `${lead}: both can be false at once, so to suppose it says more than to deny the conclusion. ${take}`;
		case 'subcontrary':
			return `${lead}: both can be true at once, so to suppose it does not deny the conclusion. ${take}`;
		case 'subalternation':
			return subalternRole(chosen.species) === 'subalternant'
				? `${lead}: if it were true, the conclusion would be true as well. ${take}`
				: `${lead}: both can be true at once, so to suppose it does not deny the conclusion. ${take}`;
		default: {
			const unreachable: never = relation;
			return unreachable;
		}
	}
}

const absurdum: ReduccionText['absurdum'] = {
	title: 'Reduction ad absurdum',
	instructions:
		'Baroco and Bocardo can only be reduced ad absurdum. Suppose the conclusion false and show that, with the premises granted, this leads to a contradiction.',

	/** The four steps, as named in the stepper. */
	stepNames: [
		'Deny the conclusion',
		'The premise to refute',
		'Form the Barbara',
		'The contradiction'
	] as const,
	/** «Step 2». */
	step: (n: number) => `Step ${n}`,
	/** Screen-reader text of the stepper: «Step 2 of 4: The premise to refute». */
	stepOf: (n: number, total: number, name: string) => `Step ${n} of ${total}: ${name}`,
	/** Screen-reader state of a step already done. */
	stepDone: 'done',

	/** Tags of the rows. */
	tags: {
		granted: 'granted',
		refuted: 'refuted',
		supposedFalse: 'supposed false',
		grantedPremise: 'granted premise',
		supposition: 'contradictory of the conclusion'
	},
	newSyllogism: 'New syllogism',
	contradicts: 'contradicts',
	/** Labels of the two premises as answers. */
	premises: { major: 'The major', minor: 'The minor' } satisfies Record<Premise, string>,

	/** Step 1: the contradictory of the conclusion, among the four species over its terms. */
	negate: {
		prompt: (conclusion: Categorical, lexicon: Lexicon = null) =>
			`Suppose that the conclusion ${quoted(conclusion, lexicon)} is false. Which proposition must you then take as true?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correct: ${quoted(a.supposition, lexicon)} is the contradictory of the conclusion. If the conclusion is false, its contradictory is true.`,
		wrong: (chosen: Categorical, a: Absurdum, lexicon: Lexicon = null) =>
			notTheSupposition(chosen, a.original.conclusion, lexicon)
	},

	/** Step 2: the premise that will be refuted. */
	refute: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.supposition, lexicon)} will be combined with one of the premises, which is kept, to refute the other. Which premise is refuted?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correct: you refute ${the[a.refuted]}, the O premise. Its contradictory, ${quoted(contradictoryOf(a.original[a.refuted]), lexicon)}, is an A, and it will be the conclusion of the Barbara.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) => {
			const contradictory = contradictoryOf(a.original[chosen]);
			return `The contradictory of ${the[chosen]}, ${quoted(contradictory, lexicon)}, is an ${contradictory.species}, and in a Barbara every proposition is an A. It is the O premise that is refuted.`;
		}
	},

	/** Step 3: the premise kept and the supposition as major and minor of the Barbara. */
	place: {
		prompt:
			'Form the Barbara with the granted premise and the contradictory of the conclusion. Which of the two acts as the major?',
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correct: ${quoted(a.syllogism.major, lexicon)} acts as the major and ${quoted(a.syllogism.minor, lexicon)} as the minor. The middle term, ${termName(a.middle, lexicon)}, is sub-prae.`,
		/** The truco of notes 4.5 §5: the roles are read off the conclusion to be reached. */
		wrong: (a: Absurdum, lexicon: Lexicon = null) =>
			`That way the middle term, ${termName(a.middle, lexicon)}, is not sub-prae. The Barbara has to conclude ${quoted(a.syllogism.conclusion, lexicon)}: its predicate, ${termName(a.syllogism.conclusion.predicate, lexicon)}, is the major term, and the premise that contains it acts as the major.`
	},

	/** Step 4: the premise the conclusion of the Barbara contradicts. */
	contradiction: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`The Barbara concludes ${quoted(a.syllogism.conclusion, lexicon)}. Which granted premise does it contradict?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Correct: ${quoted(a.syllogism.conclusion, lexicon)} is the contradictory of ${the[a.refuted]}, ${quoted(a.original[a.refuted], lexicon)}.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.syllogism.conclusion, lexicon)} does not contradict ${the[chosen]}, ${quoted(a.original[chosen], lexicon)}: they do not have the same terms. Two contradictories have the same terms and differ both in quality and in quantity.`
	},

	/** The closing, under the two propositions that clash. */
	absurd: 'Absurd',
	closing: (a: Absurdum, lexicon: Lexicon = null) =>
		`Absurd: ${the[a.refuted]} had been granted as true, and the Barbara concludes its contradictory. So the conclusion ${quoted(a.original.conclusion, lexicon)} could not be false.`,
	/** Why these two moods have no direct reduction (notes 4.5 §4). */
	noDirect: (mood: Mood, a: Absurdum) =>
		`${mood.name} cannot be reduced directly: ${the[a.refuted]} is an O, and the O does not convert, so the middle term cannot be brought to sub-prae.`,
	complete: (mood: MoodId) =>
		`Reduction complete: the validity of ${moodById(mood).name} is proved ad absurdum, by means of a Barbara.`,
	next: shared.next,
	restart: shared.restart
};

// ----- E. the moods -----------------------------------------------------------------

const modos: ReduccionText['modos'] = {
	title: 'The moods',
	intro:
		'The nineteen legitimate moods, by figure, with the reduction of each imperfect mood. It is a reference table: you are not asked to memorize the names, but to know how to reduce.',
	/** One line under each figure heading (referencia-19-modos.md). */
	schemes: {
		1: 'The middle term is the subject in the major and the predicate in the minor. These are the perfect moods.',
		2: 'The middle term is the predicate in both premises. The conclusion is always negative.',
		3: 'The middle term is the subject in both premises. The conclusion is always particular.',
		4: 'The middle term is the predicate in the major and the subject in the minor: it is the first figure inverted.'
	} satisfies Record<Figure, string>,
	/** Heading of a figure: «Second figure (prae-prae)». */
	figureHeading: (f: Figure) => `${shared.figureNames[f]} (${middlePlaces[f]})`,
	/** Accessible name of the list of the moods. */
	listLabel: 'The nineteen moods',
	/** Next to the name of a mood: «vowels A-E-E». */
	vowels: (mood: Mood) => `vowels ${mood.vowels.join('-')}`,
	perfect: 'Perfect mood',
	perfectNote: 'It is a perfect mood: there is nothing to reduce.',
	/** Heading of the steps of a direct reduction. */
	reductionHeading: 'Reduction',
	/** Before the steps of a direct reduction (reuse `directa.steps` for each step). */
	reducesTo: (mood: MoodId, perfect: MoodId) =>
		`${moodById(mood).name} is reduced to ${moodById(perfect).name}.`,
	/** Over the first-figure syllogism a direct reduction arrives at. */
	reduced: 'Reduced syllogism',
	absurdumOnly: 'Only ad absurdum',
	/** Baroco and Bocardo, in one sentence. */
	absurdumSummary: (a: Absurdum, lexicon: Lexicon = null) =>
		`The conclusion is supposed false: ${quoted(a.supposition, lexicon)}. With ${the[a.kept]} it forms a Barbara that concludes ${quoted(a.syllogism.conclusion, lexicon)}, the contradictory of ${the[a.refuted]}.`,
	/** The consonants (notes 4.5 §2, box). */
	consonants: {
		heading: 'The consonants',
		optional: directa.letters.optional,
		initial: 'The initial (B, C, D, F) marks the perfect mood to which the mood is reduced.',
		s: 's: convert the proposition of the preceding vowel simply.',
		p: 'p: convert it per accidens.',
		m: 'm: transpose the premises (mutare).',
		c: 'c, other than the initial: only reduction ad absurdum is possible.'
	},
	/** Said to a screen reader when a mood is chosen: what the page now shows of it. */
	announce: (mood: Mood, traditional: Traditional): string => {
		switch (traditional.kind) {
			case 'perfect':
				return `${mood.name}: perfect mood.`;
			case 'direct':
				return `${mood.name} is reduced to ${moodById(traditional.reduction.perfect).name}.`;
			case 'absurdum':
				return `${mood.name}: only ad absurdum.`;
			default: {
				const unreachable: never = traditional;
				return unreachable;
			}
		}
	}
};

export const reduccion: ReduccionText = {
	words,
	shared,
	directa,
	absurdum,
	modos
};
