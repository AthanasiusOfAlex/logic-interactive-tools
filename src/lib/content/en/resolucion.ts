/**
 * English text of the tool for solving syllogisms (course notes 4.4, with the
 * laws of 4.2 and the figures of 4.3): the labels of the card and of the
 * conditions, the questions of the guided mode, the comments on an answer of
 * the free mode, the hints, the solution and the texts of the reference page.
 * Written from the Spanish (es/resolucion.ts), case by case.
 *
 * English says *distributed* / *undistributed* where the Spanish says
 * «tomado universalmente / particularmente», and where the Spanish says that
 * an extreme «se amplía» it says what happens: the term would be distributed
 * in the conclusion though it is not distributed in its premise (the illicit
 * process: the illicit major, the illicit minor).
 *
 * Every function that writes a proposition or a term takes a `lexicon`: null
 * for the abstract S, M, and P (the reference page), or the triple of nouns of
 * an exercise, keyed by the roles of its premises. With nouns a term
 * mentioned alone is the singular noun in quotation marks («the term
 * “plant”»). With null nothing is said about the truth of a proposition. The
 * UI finds the terms in a message by their forms, so no form of the bank
 * occurs in the fixed wording.
 *
 * The functions map every outcome of the engine (src/lib/logic/resolution.ts)
 * to its message; their switches end in a `never` check, so a new outcome
 * cannot be added without a message.
 */

import { qualityOf, quantityOf, type Quality, type Species } from '../../logic/proposition';
import {
	takenAs,
	type Answer,
	type ConditionId,
	type Resolution,
	type Taken,
	type Verdict
} from '../../logic/resolution';
import {
	categorical,
	placeOf,
	type Categorical,
	type Figure,
	type TermId
} from '../../logic/syllogism';
import { holds } from '../../logic/triples';
import type { Question, ResolucionText } from '../types';
import { parts, quoted, termName, termTaken, words, type Lexicon } from './silogismo';

// ----- small words ---------------------------------------------------------------------

/**
 * The one name for a minor term distributed in the conclusion and not in its
 * premise: the illicit minor, as the glossary names it. It completes «the
 * conclusion ___» and is said only where the minor term is undistributed.
 */
const amplifiesMinor =
	'would distribute the minor term, which is undistributed in its premise, and that is the illicit minor (law 2)';

const distributed = {
	universal: 'distributed',
	particular: 'undistributed'
} as const satisfies Record<Taken, string>;

const quantityWords = {
	universal: 'universal',
	particular: 'particular'
} as const satisfies Record<Taken, string>;

const figureWords = {
	1: 'first',
	2: 'second',
	3: 'third',
	4: 'fourth'
} as const satisfies Record<Figure, string>;

type Which = 'major' | 'minor';

const WHICH: readonly Which[] = ['major', 'minor'];

/** The premises inside a sentence, and at its start. */
const the = { major: 'the major', minor: 'the minor' } as const satisfies Record<Which, string>;
const The = { major: 'The major', minor: 'The minor' } as const satisfies Record<Which, string>;

/** A quality with its article, which English must choose: «an affirmative», «a negative». */
const aQuality = {
	affirmative: 'an affirmative',
	negative: 'a negative'
} as const satisfies Record<Quality, string>;

/** A clause made a sentence: capital initial and full stop. */
const sentenceOf = (clause: string): string =>
	`${clause.charAt(0).toLocaleUpperCase('en')}${clause.slice(1)}.`;

// ----- how a term stands in a premise ---------------------------------------------------

/** «the subject of a universal», «the predicate of an affirmative»… (notes 4.2 §3). */
function standing(p: Categorical, term: TermId): string {
	if (placeOf(p, term) === 'subject') {
		return quantityOf(p.species) === 'universal'
			? 'the subject of a universal'
			: 'the subject of a particular';
	}
	return `the predicate of ${aQuality[qualityOf(p.species)]}`;
}

/** “All…”, “Some…”: the quantifier a premise opens with. */
function opening(p: Categorical, lexicon: Lexicon): string {
	return `“${parts(p, lexicon).quantifier}…”`;
}

/** «In the major, “mammal” is the subject of a universal: it is distributed.» */
function takenIn(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	return `In ${the[which]}, ${termName(term, lexicon)} is ${standing(p, term)}: it is ${distributed[takenAs(p, term)]}.`;
}

/**
 * Why a term is distributed or not in a premise, by what the premise says:
 * its quantifier for the subject, its quality for the predicate, with the
 * warning that an “All” does not reach the predicate.
 */
function explainTaken(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	const name = termName(term, lexicon);
	if (placeOf(p, term) === 'subject') {
		return `${The[which]} begins with ${opening(p, lexicon)}: its subject, ${name}, is ${distributed[takenAs(p, term)]}.`;
	}
	if (p.species === 'A') {
		return `Although ${the[which]} says ${opening(p, lexicon)}, ${name} is its predicate, and the predicate of an affirmative is undistributed.`;
	}
	const quality = aQuality[qualityOf(p.species)];
	return `In ${the[which]}, ${name} is the predicate of ${quality}, and the predicate of ${quality} is ${distributed[takenAs(p, term)]}.`;
}

/** How a negative premise shows it: «begins with “No…”», «says “are not”». */
function negativeMark(p: Categorical, lexicon: Lexicon): string {
	return p.species === 'E'
		? `begins with ${opening(p, lexicon)}`
		: `says “${parts(p, lexicon).copula}”`;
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
 * Camenes, Baroco, and AO-4): P is distributed in the major, though the major
 * is affirmative and a premise negative.
 */
const subjectOfUniversalAffirmative = (r: Resolution): boolean =>
	r.conditions.extremes.place === 'subject' && r.major.species === 'A';

// ----- the conditions --------------------------------------------------------------------

function negativesClause(r: Resolution): string {
	const negatives = negativesOf(r);
	switch (negatives.length) {
		case 0:
			return 'both premises are affirmative';
		case 1:
			return `only one premise is negative, ${the[negatives[0]]}`;
		default:
			return 'both premises are negative, and from two negative premises nothing follows (law 5)';
	}
}

function particularsClause(r: Resolution): string {
	const particulars = particularsOf(r);
	switch (particulars.length) {
		case 0:
			return 'both premises are universal';
		case 1:
			return `only one premise is particular, ${the[particulars[0]]}`;
		default:
			return 'both premises are particular, and from two particular premises nothing follows (law 8)';
	}
}

/** Where the middle term stands in the two premises, and whether it mediates (law 4). */
function middleText(r: Resolution, lexicon: Lexicon): string {
	const c = r.conditions.middle;
	const name = termName(r.middle, lexicon);
	const inMajor = standing(r.major, r.middle);
	const inMinor = standing(r.minor, r.middle);
	const both =
		inMajor === inMinor
			? `${inMajor} in both premises`
			: `${inMajor} in the major and ${inMinor} in the minor`;
	if (!c.met) {
		return `The middle term, ${name}, is ${both}: it is undistributed both times, and it does not mediate (law 4).`;
	}
	if (c.inMajor === 'universal' && c.inMinor === 'universal') {
		return `The middle term, ${name}, is ${both}: it is distributed both times, and it mediates (law 4).`;
	}
	const which: Which = c.inMajor === 'universal' ? 'major' : 'minor';
	return `The middle term, ${name}, is ${standing(r[which], r.middle)} in ${the[which]}: it is distributed, and once is enough for it to mediate (law 4).`;
}

/** Why the major term is not distributed in the conclusion without being distributed in its premise. */
function extremesMet(r: Resolution, lexicon: Lexicon): string {
	if (!r.conditions.extremes.needed) {
		return r.conclusion !== null
			? 'With no negative premise, the conclusion is affirmative and does not distribute its predicate: there is nothing to check.'
			: 'With no negative premise, a conclusion would be affirmative and would not distribute its predicate: there is nothing to check.';
	}
	const P = termName(r.majorTerm, lexicon);
	const may =
		r.conclusion !== null
			? 'The conclusion, which is negative, may distribute it as well, since the major does (law 2).'
			: 'The conclusion would be negative and could distribute it as well, since the major does (law 2).';
	if (subjectOfUniversalAffirmative(r)) {
		return `The major is affirmative, but ${P} is its subject, not its predicate: as the subject of a universal, it is distributed. ${may}`;
	}
	return `In the major, ${P} is ${standing(r.major, r.majorTerm)}: it is distributed. ${may}`;
}

/** Where to see, in the major, that P is undistributed. */
function majorWhere(r: Resolution, lexicon: Lexicon): string {
	const P = termName(r.majorTerm, lexicon);
	const trap = r.conditions.extremes.trap;
	switch (trap) {
		case 'particular-subject':
			return `the major begins with ${opening(r.major, lexicon)}: its subject, ${P}, is undistributed`;
		case 'predicate-of-particular':
			return `in the major ${P} is the predicate of an affirmative: it is undistributed`;
		case 'predicate-of-universal':
			return `in the major, although it says ${opening(r.major, lexicon)}, ${P} is the predicate of an affirmative: it is undistributed`;
		case null:
			throw new Error('The major term is not amplified');
		default: {
			const unreachable: never = trap;
			return unreachable;
		}
	}
}

/** The illicit major (law 2), in full. */
function extremesFault(r: Resolution, lexicon: Lexicon): string {
	const lead =
		r.conditions.negatives.count === 2 ? 'With two negative premises' : 'With one negative premise';
	return `${lead}, the conclusion would be negative and would distribute ${termTaken(r.majorTerm, lexicon)}. But ${majorWhere(r, lexicon)}. The major term would be distributed in the conclusion without being distributed in its premise: that is the illicit major (law 2).`;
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

/** Why a condition fails, as the end of «no conclusion follows, because ___». */
function shortFault(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'from two negative premises nothing follows (law 5)';
		case 'particulars':
			return 'from two particular premises nothing follows (law 8)';
		case 'middle':
			return `the middle term, ${termName(r.middle, lexicon)}, is distributed in neither premise (law 4)`;
		case 'extremes':
			return `the major term, ${termName(r.majorTerm, lexicon)}, would be distributed in the conclusion without being distributed in its premise: that is the illicit major (law 2)`;
		default: {
			const unreachable: never = id;
			return unreachable;
		}
	}
}

/**
 * The line under a settled condition. Where there is a conclusion, the fourth
 * adds how the illicit minor is avoided, which is the other half of the law.
 */
export function conditionDetail(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	const text = conditionText(id, r, lexicon);
	return id === 'extremes' && r.conclusion !== null
		? `${text} The illicit minor is avoided simply by following step 4.`
		: text;
}

// ----- what is said where there is no conclusion -------------------------------------------

function moodLine(r: Resolution): string {
	return r.mood === null ? '' : `It is ${r.mood.name}, in the ${figureWords[r.figure]} figure.`;
}

/** The eight pairs that conclude with the premises transposed (notes 4.4, «Nota al margen»). */
function reversedNote(r: Resolution, lexicon: Lexicon): string {
	if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
	return `With the premises in the other order, however, they do conclude: ${quoted(r.reversed.conclusion, lexicon)} (it is ${r.reversed.mood.name}). The order of the premises does not matter for validity, but by convention it decides which term is the subject of the conclusion: the extreme of the minor.`;
}

/** The conclusion that tempts, by the facts of the nouns (notes 4.4 §4). */
function temptingNote(r: Resolution, lexicon: NonNullable<Lexicon>): string {
	const q = quoted(r.tempting, lexicon);
	return holds(r.tempting, lexicon)
		? `Not even ${q}, though it is true, follows from these premises.`
		: `It would be a mistake to conclude ${q}, which is, moreover, false.`;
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
	universal: { short: 'dist.', full: 'distributed', universal: true },
	particular: { short: 'undist.', full: 'undistributed', universal: false }
} as const satisfies Record<Taken, { short: string; full: string; universal: boolean }>;

const counts = { '0': 'None', '1': 'One', '2': 'Both' } as const satisfies Record<
	'0' | '1' | '2',
	string
>;

const where = {
	major: 'In the major',
	minor: 'In the minor',
	both: 'In both',
	none: 'In neither'
} as const satisfies Record<'major' | 'minor' | 'both' | 'none', string>;

const taken = {
	universal: 'Distributed',
	particular: 'Undistributed'
} as const satisfies Record<Taken, string>;

const quality = {
	affirmative: 'Affirmative',
	negative: 'Negative'
} as const satisfies Record<Quality, string>;

const noConclusionLabel = 'No conclusion follows';

const shared: ResolucionText['shared'] = {
	steps: ['The terms', 'Is there a conclusion?', 'The quality', 'The quantity'] as const,
	/** «Step 2 of 4». */
	stepEyebrow: (n: number) => `Step ${n} of 4`,
	card: {
		premises: 'Premises',
		syllogism: 'Syllogism',
		pending: 'The conclusion, if any',
		none: noConclusionLabel,
		marksKey: 'dist. = distributed · undist. = undistributed'
	},
	conditions: {
		heading: 'The four conditions',
		labels: {
			negatives: 'At most one negative premise',
			particulars: 'At most one particular premise',
			middle: 'The middle term distributed at least once',
			extremes: 'No term distributed in the conclusion unless it is distributed in its premise'
		} satisfies Record<ConditionId, string>,
		/** The reasons offered after “No conclusion follows”, with the traditional names of the glossary. */
		faults: {
			negatives: 'Both premises are negative',
			particulars: 'Both premises are particular',
			middle: 'The middle term is undistributed (undistributed middle)',
			extremes: 'A term is distributed in the conclusion but not in its premise (illicit process)'
		} satisfies Record<ConditionId, string>,
		met: 'met',
		failed: 'fails',
		pending: 'to be checked'
	},
	next: 'Next syllogism',
	restart: 'Start over'
};

const guiada: ResolucionText['guiada'] = {
	title: 'Guided solving',
	lead: 'Given two premises, find the conclusion step by step: the terms, the conditions, the quality, and the quantity. The first premise is the major; the second, the minor.',
	counts,
	where,
	taken,
	quality
};

const resolver: ResolucionText['resolver'] = {
	title: 'Solve',
	lead: 'Given two premises, build the conclusion that follows from them, or recognize that there is none. The first premise is the major; the second, the minor.',
	builder: {
		heading: 'Your conclusion',
		quantifier: 'Quantifier',
		subject: 'Subject',
		copula: 'Copula',
		predicate: 'Predicate',
		quantifiers: {
			todo: words.A.quantifier,
			ningun: words.E.quantifier,
			algun: words.I.quantifier
		},
		copulas: { affirmative: words.A.copula, negative: words.O.copula },
		blank: '…',
		none: noConclusionLabel,
		back: 'There is a conclusion',
		why: 'Which condition fails?',
		check: 'Check',
		nonCanonical: `“${words.A.quantifier}… ${words.O.copula}” and “${words.E.quantifier}… ${words.O.copula}” are none of the four species. Change the quantifier or the copula.`,
		idle: 'Build the conclusion, or say that there is none; then check.',
		solutionShown: 'The solution is shown: go over its steps.',
		solutionHeading: 'The solution, step by step'
	}
};

// ----- the reference page ------------------------------------------------------------------

/** A proposition over S, M, and P, quoted, for the static texts of the reference page. */
const q = (species: Species, subject: TermId, predicate: TermId): string =>
	quoted(categorical(species, subject, predicate));

/** A quantifier alone, quoted: “All”, “No”, “Some”. */
const says = (species: Species): string => `“${words[species].quantifier}”`;

const algoritmo: ResolucionText['algoritmo'] = {
	title: 'The algorithm',
	lead: 'To solve a syllogism is to find the conclusion that follows from two given premises, or to recognize that none follows. You do not need to know the moods: the general rules of the syllogism are enough, applied in four steps.',
	stepsHeading: 'The four steps',
	steps: [
		{
			title: 'The terms',
			body: 'The middle term, M, is the one found in both premises, and it does not enter the conclusion. By convention the first premise is the major: its extreme is the major term, P, which will be the predicate of the conclusion. The second is the minor: its extreme is the minor term, S, which will be the subject.'
		},
		{
			title: 'Is there a conclusion?',
			body: 'Before writing the conclusion, check that the premises conclude. All four conditions must be met; if a single one fails, no conclusion follows.'
		},
		{
			title: 'The quality',
			body: 'If either premise is negative, the conclusion is negative, because it always follows the weaker part (law 7). If both are affirmative, the conclusion is affirmative (law 6).'
		},
		{
			title: 'The quantity',
			body: `The conclusion has the quantity that matches the distribution of S in the minor: it is universal if S is distributed there, and particular if S is undistributed. Reading the quantifier of the minor is not enough: in the third and fourth figures S is its predicate, and the distribution of a predicate depends on the quality. In ${q('A', 'M', 'S')}, S is undistributed, though the premise says ${says('A')}.`
		}
	],
	conditions: {
		heading: 'The four conditions',
		explanation: {
			negatives: `From two negative premises nothing follows (law 5). The negative premises are those that begin with ${says('E')} or have “not” in the copula.`,
			particulars: `From two particular premises nothing follows (law 8). The particular premises are those that begin with ${says('I')}.`,
			middle:
				'The middle term must be distributed at least once (law 4). If it is undistributed both times, it does not mediate. No rule excludes more syllogisms than this one.',
			extremes:
				'No term may be distributed in the conclusion unless it is distributed in its premise (law 2). To distribute the minor term in the conclusion when it is undistributed in its premise is the illicit minor, and it is avoided simply by following step 4. The danger lies with the major term, and only when a premise is negative: that is the illicit major.'
		} satisfies Record<ConditionId, string>
	},
	taking: {
		heading: 'When a term is distributed',
		intro:
			'The distribution of the subject follows the quantity of the proposition; that of the predicate, its quality: the predicate is distributed in negatives and undistributed in affirmatives.',
		/** The headers of the table: each row reads «The term is… / It is…». */
		columns: { place: 'The term is', example: 'Examples', taken: 'It is' },
		rows: [
			{
				place: 'The subject of a universal',
				example: `${q('A', 'S', 'M')}, ${q('E', 'S', 'M')}`,
				taken: 'Distributed'
			},
			{
				place: 'The subject of a particular',
				example: `${q('I', 'S', 'M')}, ${q('O', 'S', 'M')}`,
				taken: 'Undistributed'
			},
			{
				place: 'The predicate of an affirmative',
				example: `${q('A', 'M', 'S')}, ${q('I', 'M', 'S')}`,
				taken: 'Undistributed'
			},
			{
				place: 'The predicate of a negative',
				example: `${q('E', 'M', 'S')}, ${q('O', 'M', 'S')}`,
				taken: 'Distributed'
			}
		]
	},
	tips: {
		heading: 'What to watch',
		items: [
			`The illicit minor, which is to distribute the minor term in the conclusion when it is undistributed in its premise, is avoided simply by following step 4, which gives the conclusion the quantity that matches the distribution of S in the minor. The one thing to watch is S as the predicate of a universal affirmative: in ${q('A', 'M', 'S')} it is undistributed, though the premise says ${says('A')}. That is why Darapti, Felapton, Bamalip, and Fesapo conclude in a particular from two universals.`,
			'The illicit major can only arise when a premise is negative: the conclusion is then negative, P is its predicate, and the predicate of a negative is distributed. If both premises are affirmative, there is nothing to check.',
			`Look at whether P is distributed in the major. It is plain to see when P is the subject of a particular, because the quantifier says so: “${words.I.quantifier} P…”. It can also be seen when P is the predicate of a particular affirmative, ${q('I', 'M', 'P')}. The best-disguised case is a universal affirmative major with P as its predicate, ${q('A', 'M', 'P')}, together with a negative minor: the major says ${says('A')}, and yet P is undistributed.`,
			`An affirmative major with a negative minor is not enough to rule out a conclusion. If P is the subject of a universal major, ${q('A', 'P', 'M')}, it is distributed, and no term is distributed in the conclusion without being distributed in its premise: that is how Camestres, Camenes, and Baroco conclude.`
		]
	},
	explorer: {
		heading: 'The sixty-four pairs of premises',
		intro:
			'Choose the species of each premise and the figure. Of the sixty-four pairs, nineteen conclude: they are the nineteen moods. The others have no conclusion with S as subject, although eight of them do conclude with the premises in the other order.',
		major: 'Major',
		minor: 'Minor',
		figure: 'Figure',
		species: {
			A: 'A · universal affirmative',
			E: 'E · universal negative',
			I: 'I · particular affirmative',
			O: 'O · particular negative'
		} satisfies Record<Species, string>,
		concludes: 'There is a conclusion',
		sterile: noConclusionLabel
	}
};

export const resolucion: ResolucionText = {
	shared,
	guiada,
	resolver,
	algoritmo
};

// ----- the guided mode ----------------------------------------------------------------------

const countOptions = (['0', '1', '2'] as const).map((id) => ({ id, label: counts[id] }));
const takenOptions = (['universal', 'particular'] as const).map((id) => ({
	id,
	label: taken[id]
}));

/** The options of a term: the noun (or the letter), in alphabetical order. */
function termOptions(ids: readonly TermId[], lexicon: Lexicon) {
	return ids
		.map((id) => ({ id, label: lexicon === null ? id : lexicon.terms[id].sg }))
		.sort((a, b) => a.label.localeCompare(b.label, 'en'));
}

function isTerm(id: string): id is TermId {
	return id === 'S' || id === 'M' || id === 'P';
}

/** A sentence that settles the run: whether a conclusion follows. */
const noConclusion = `${noConclusionLabel}.`;
const aConclusion = 'There is a conclusion.';

function middleQuestion(r: Resolution, lexicon: Lexicon): Question {
	const M = termName(r.middle, lexicon);
	return {
		id: 'middle',
		step: 0,
		text: 'Which is the middle term?',
		options: termOptions(['S', 'M', 'P'], lexicon),
		answer: r.middle,
		right: `Yes: ${M} is in both premises. It is the middle term, and it will not enter the conclusion (law 3).`,
		wrong: (chosen) => {
			const only = isTerm(chosen) && placeOf(r.major, chosen) !== null ? the.major : the.minor;
			const name = isTerm(chosen) ? termName(chosen, lexicon) : 'that term';
			return `No: ${name} is only in ${only}. The middle term is the one that occurs in both premises.`;
		}
	};
}

function subjectQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const P = termName(r.majorTerm, lexicon);
	const rule =
		'by convention the extreme of the major is the predicate of the conclusion. The subject is the extreme of the minor.';
	return {
		id: 'subject',
		step: 0,
		text: 'Of the other two terms, which will be the subject of the conclusion?',
		options: termOptions([r.minorTerm, r.majorTerm], lexicon),
		answer: r.minorTerm,
		right: `Yes: ${S} is the extreme of the minor, the second premise. It is the minor term, and it will be the subject of the conclusion. The extreme of the major, ${P}, is the major term: it will be the predicate.`,
		wrong: () =>
			r.conditions.extremes.place === 'subject'
				? `No: ${P} is the subject of the major, but it will not be the subject of the conclusion. It is the extreme of the major, the first premise, and ${rule}`
				: `No: ${P} is the extreme of the major, the first premise, and ${rule}`
	};
}

function negativesWrong(r: Resolution, lexicon: Lexicon): string {
	const negatives = negativesOf(r);
	switch (negatives.length) {
		case 0:
			return `No. Both premises are affirmative: neither begins with ${says('E')} nor has “not” in its copula.`;
		case 1: {
			const [which] = negatives;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Only one premise is negative: ${the[which]}, which ${negativeMark(r[which], lexicon)}. ${The[other]} is affirmative.`;
		}
		default: {
			const major = negativeMark(r.major, lexicon);
			const minor = negativeMark(r.minor, lexicon);
			if (major !== minor) {
				return `No. Both premises are negative: the major ${major}, and the minor ${minor}.`;
			}
			return r.major.species === 'E'
				? `No. Both premises are negative: both begin with ${opening(r.major, lexicon)}.`
				: `No. Both premises are negative: both say “${parts(r.major, lexicon).copula}”.`;
		}
	}
}

function particularsWrong(r: Resolution, lexicon: Lexicon): string {
	const particulars = particularsOf(r);
	const major = opening(r.major, lexicon);
	const minor = opening(r.minor, lexicon);
	const openings =
		major === minor
			? `both begin with ${major}`
			: `the major begins with ${major}, and the minor with ${minor}`;
	switch (particulars.length) {
		case 0:
			return `No. Both premises are universal: ${openings}.`;
		case 1: {
			const [which] = particulars;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Only one premise is particular: ${the[which]}, which begins with ${opening(r[which], lexicon)}. ${The[other]}, which begins with ${opening(r[other], lexicon)}, is universal.`;
		}
		default:
			return `No. Both premises are particular: ${openings}.`;
	}
}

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
			? 'Once is enough for it to mediate (law 4).'
			: `Once is enough for it to mediate (law 4). The fourth condition need not be checked: with no negative premise, the conclusion is affirmative and does not distribute its predicate. ${aConclusion}`
		: `Undistributed both times, it does not mediate (law 4). ${noConclusion}`;
	return {
		id: 'middleTaken',
		step: 1,
		text: `In which premise is the middle term, ${termName(r.middle, lexicon)}, distributed?`,
		options: (['major', 'minor', 'both', 'none'] as const).map((id) => ({
			id,
			label: where[id]
		})),
		answer,
		right: `Yes. ${takenIn('major', r.middle, r, lexicon)} ${takenIn('minor', r.middle, r, lexicon)} ${tail}`,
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
	const amplified = `The conclusion would be negative and would distribute it, although the major does not: that is the illicit major (law 2). ${noConclusion}`;
	const allowed = `The conclusion may distribute it as well, since the major does (law 2). ${aConclusion}`;
	let right: string;
	switch (e.trap) {
		case null:
			right = subjectOfUniversalAffirmative(r)
				? `Yes: although the major is affirmative, ${P} is its subject, not its predicate, and as the subject of a universal it is distributed. ${allowed}`
				: `Yes. ${takenIn('major', r.majorTerm, r, lexicon)} ${allowed}`;
			break;
		case 'predicate-of-universal':
			right = `Yes, and this is the most deceptive case: although the major says ${open}, ${P} is its predicate, and the predicate of an affirmative is undistributed. ${amplified}`;
			break;
		case 'predicate-of-particular':
			right = `Yes: in the major, ${P} is the predicate of an affirmative, and the predicate of an affirmative is undistributed. ${amplified}`;
			break;
		case 'particular-subject':
			right = `Yes: the major begins with ${open}, and its subject, ${P}, is undistributed. ${amplified}`;
			break;
		default: {
			const unreachable: never = e.trap;
			right = unreachable;
		}
	}
	return {
		id: 'extremes',
		step: 1,
		text: `There is a negative premise: the conclusion would be negative and would distribute its predicate, ${P}. Is ${P} distributed or undistributed in the major?`,
		options: takenOptions,
		answer: e.inPremise,
		right,
		wrong: () => {
			if (e.trap === 'predicate-of-universal') {
				return `No. The major says ${open}, but that quantifier measures its subject: ${P} is its predicate, and the predicate of an affirmative is undistributed.`;
			}
			if (subjectOfUniversalAffirmative(r)) {
				return `No. The major is affirmative, but ${P} is its subject, not its predicate: as the subject of a universal, it is distributed.`;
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
		text: 'Will the conclusion be affirmative or negative?',
		options: (['affirmative', 'negative'] as const).map((id) => ({ id, label: quality[id] })),
		answer: r.quality,
		right:
			which !== null
				? `Yes: ${the[which]} is negative, and the conclusion always follows the weaker part (law 7).`
				: 'Yes: both premises are affirmative, and so the conclusion cannot be negative (law 6).',
		wrong: () =>
			which !== null
				? `No. ${The[which]} is negative: it ${negativeMark(r[which], lexicon)}. The conclusion always follows the weaker part, and it will be negative (law 7).`
				: 'No. Both premises are affirmative: the conclusion cannot be negative (law 6).'
	};
}

function quantityQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const { taken: how, disguised } = r.quantity;
	const twoUniversals = r.conditions.particulars.count === 0;
	return {
		id: 'quantity',
		step: 3,
		text: `The quantity of the conclusion follows the distribution of its subject, ${S}, in the minor. Is ${S} distributed or undistributed there?`,
		options: takenOptions,
		answer: how,
		right: disguised
			? `Yes: although the minor says ${opening(r.minor, lexicon)}, ${S} is its predicate, and the predicate of an affirmative is undistributed. The conclusion can only be particular${twoUniversals ? ', even though both premises are universal' : ''}.`
			: `Yes. ${takenIn('minor', r.minorTerm, r, lexicon)} The conclusion will be ${quantityWords[how]}.`,
		wrong: () =>
			joined(
				'No.',
				explainTaken('minor', r.minorTerm, r, lexicon),
				how === 'particular' ? `As a universal, the conclusion ${amplifiesMinor}.` : null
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
		text: 'How many premises are negative?',
		options: countOptions,
		answer: String(c.negatives.count),
		right: `Yes: ${negativesClause(r)}.${closing('negatives')}`,
		wrong: () => negativesWrong(r, lexicon)
	});
	if (!c.negatives.met) return questions;

	questions.push({
		id: 'particulars',
		step: 1,
		text: 'How many premises are particular?',
		options: countOptions,
		answer: String(c.particulars.count),
		right: `Yes: ${particularsClause(r)}.${closing('particulars')}`,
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
		return `Conclusion: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
	}
	if (r.reversed !== null) {
		return `${noConclusionLabel} with ${termName(r.minorTerm, lexicon)} as its subject. ${reversedNote(r, lexicon)}`;
	}
	return joined(`${noConclusionLabel}: the premises are sterile.`, sterileNote(r, lexicon));
}

// ----- the free mode ------------------------------------------------------------------------

/** «by convention the subject of the conclusion is the extreme of the minor, S, and its predicate that of the major, P». */
function convention(r: Resolution, lexicon: Lexicon): string {
	return `by convention the subject of the conclusion is the extreme of the minor, ${termName(r.minorTerm, lexicon)}, and its predicate is that of the major, ${termName(r.majorTerm, lexicon)}`;
}

function extremesReversedText(
	follows: Extract<Verdict, { kind: 'extremes-reversed' }>['follows'],
	r: Resolution,
	lexicon: Lexicon
): string {
	const rule = convention(r, lexicon);
	switch (follows) {
		case 'no':
			return `Step 1. The extremes are the wrong way round: ${rule}. Besides, as you have built it, it does not follow from the premises.`;
		case 'equivalent':
			return `Step 1. What you say does follow: it is the conclusion converted simply, and it is equivalent to it. But it has the extremes the wrong way round: ${rule}.`;
		case 'weaker':
			return `Step 1. What you say does follow: it is the conclusion converted per accidens, and it says less than the conclusion. But it has the extremes the wrong way round: ${rule}.`;
		case 'stronger':
			return `Step 1. What you say does follow, and it says even more than the conclusion asked for: these are the premises of Barbara in the other order. But it has the extremes the wrong way round: ${rule}. With ${termName(r.minorTerm, lexicon)} as subject, less is concluded.`;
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
				return `Correct: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
			}
			const reason = answer.kind === 'none' ? answer.reason : r.failed[0];
			return joined(
				`Correct: no conclusion follows, because ${shortFault(reason, r, lexicon)}.`,
				sterileNote(r, lexicon)
			);
		}
		case 'middle-in-conclusion':
			return `Step 1. The middle term, ${termName(r.middle, lexicon)}, is in both premises and does not enter the conclusion (law 3): the conclusion joins the other two terms.`;
		case 'extremes-reversed':
			return extremesReversedText(verdict.follows, r, lexicon);
		case 'wrong-quality': {
			if (r.quality === 'affirmative') {
				return 'Step 3. Both premises are affirmative: the conclusion cannot be negative (law 6).';
			}
			const which = theNegative(r);
			return `Step 3. ${The[which]} is negative, and the conclusion always follows the weaker part: it must be negative (law 7).`;
		}
		case 'weakened':
			return `Step 4. What you say does follow, but the premises give more: it is the subaltern of the conclusion. ${explainTaken('minor', r.minorTerm, r, lexicon)} The conclusion is universal.`;
		case 'minor-amplified':
			return `Step 4. ${explainTaken('minor', r.minorTerm, r, lexicon)} The conclusion can only be particular: as a universal it ${amplifiesMinor}.`;
		case 'missed-conclusion':
			return `Step 2. There is a conclusion: that condition is met. ${conditionText(verdict.reason, r, lexicon)} The other three are met as well.`;
		case 'sterile': {
			const [first] = verdict.failed;
			if (first === undefined) throw new Error('A sterile verdict names a condition');
			const backwards = answer.kind === 'conclusion' && answer.proposition.subject !== r.minorTerm;
			return `Step 2. That conclusion does not follow${backwards ? ', and besides, it has the extremes the wrong way round' : ''}. ${conditionText(first, r, lexicon)}`;
		}
		case 'reversed-follows': {
			if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
			return `Step 1. What you say does follow: with the premises in the other order, it is ${r.reversed.mood.name}. But by convention the subject of the conclusion is the extreme of the minor, ${S}, and with that subject no conclusion follows, because ${shortFault('extremes', r, lexicon)}.`;
		}
		case 'wrong-reason':
			return `Step 2. ${noConclusionLabel}, but not because of that condition, which is met. ${conditionText(verdict.reason, r, lexicon)} Look among the others.`;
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
				? `${the[theNegative(r)]} is negative (law 7)`
				: 'both premises are affirmative (law 6)';
		const pointed = joined(
			`The conclusion will be ${r.quality === 'negative' ? 'negative' : 'affirmative'}, because ${why}. For the quantity, look at whether its subject, ${S}, is distributed in the minor.`,
			r.quantity.disguised
				? `Careful: although the minor says ${opening(r.minor, lexicon)}, ${S} is its predicate.`
				: null
		);
		return [
			'These premises have a conclusion. First settle its subject and its predicate; then the quality; and for the quantity, look at whether the subject is distributed in its premise.',
			pointed
		];
	}
	const light =
		'Here no conclusion follows: at least one of the four conditions fails. Go over them in order.';
	const [first] = r.failed;
	if (first === undefined) throw new Error('Premises with no conclusion break a condition');
	return [light, failedHint(first, r, lexicon)];
}

function failedHint(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'Look at the quality of the two premises: how many are negative?';
		case 'particulars':
			return 'Look at the quantity of the two premises: how many are particular?';
		case 'middle':
			return `Look at whether the middle term, ${termName(r.middle, lexicon)}, is distributed in each premise: is it distributed even once?`;
		case 'extremes': {
			const P = termName(r.majorTerm, lexicon);
			const lead = `There is a negative premise, so the conclusion would be negative and would distribute its predicate, ${P}. Look at whether ${P} is distributed in the major`;
			const trap = r.conditions.extremes.trap;
			switch (trap) {
				case 'particular-subject':
					return `${lead}: notice its quantifier.`;
				case 'predicate-of-particular':
					return `${lead}: is it its subject or its predicate?`;
				case 'predicate-of-universal':
					return `${lead}, and do not trust the quantifier: it measures the subject.`;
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
		`The terms. The middle term is ${termName(r.middle, lexicon)}, which is in both premises. The major term is ${termName(r.majorTerm, lexicon)}, the extreme of the major: it will be the predicate of the conclusion. The minor term is ${S}, the extreme of the minor: it will be its subject.`
	];
	if (r.conclusion === null) {
		const [first] = r.failed;
		if (first === undefined) throw new Error('Premises with no conclusion break a condition');
		steps.push(
			r.reversed !== null
				? `Is there a conclusion? With ${S} as subject, no. ${conditionText(first, r, lexicon)} ${reversedNote(r, lexicon)}`
				: joined(
						`Is there a conclusion? No: the premises are sterile. ${conditionText(first, r, lexicon)}`,
						sterileNote(r, lexicon)
					)
		);
		return steps;
	}
	steps.push(
		`Is there a conclusion? Yes: there are neither two negative premises nor two particular ones. ${conditionText('middle', r, lexicon)} ${conditionText('extremes', r, lexicon)}`
	);
	steps.push(
		r.quality === 'negative'
			? `The quality. ${The[theNegative(r)]} is negative: the conclusion is negative (law 7).`
			: 'The quality. Both premises are affirmative: the conclusion is affirmative (law 6).'
	);
	steps.push(
		`The quantity. ${explainTaken('minor', r.minorTerm, r, lexicon)} The conclusion is ${quantityWords[r.quantity.taken]}: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`
	);
	return steps;
}
