/**
 * Italian text of the resolution tool (course notes 4.4, with the laws of 4.2
 * and the figures of 4.3), written from the Spanish (es/resolucion.ts): the
 * labels of the card and of the conditions, the questions of the guided mode,
 * the comments on an answer of the free mode, the hints, the solution and the
 * texts of the consultation page.
 *
 * Every function that writes a proposition or a term takes a `lexicon`: null
 * for the abstract S, M and P (the consultation page), or the triple of nouns
 * of an exercise, keyed by the roles of its premises. With nouns a term
 * mentioned alone is the singular noun in guillemets. No article, adjective or
 * participle agrees with it: where a participle follows a term as its subject,
 * the term is «il termine «…»» (`termTaken`), or it stands in apposition to a
 * masculine head («il medio, «…»,», «il suo soggetto, «…»,»), so that «preso»
 * is right whatever the gender of the noun. What a premise begins with or
 * says is quoted from `parts()`, since the Italian quantifier changes with the
 * noun («Nessun», «Nessuno», «Nessuna»; «Tutti i», «Tutti gli», «Tutte le»).
 * The UI finds the terms in a message by their forms, so no form of the bank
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
import { placeOf, type Categorical, type Figure, type TermId } from '../../logic/syllogism';
import { holds } from '../../logic/triples';
import type { Question, ResolucionText } from '../types';
import { parts, quoted, termName, termTaken, type Lexicon } from './silogismo';

// ----- small words ---------------------------------------------------------------------

/** The one name for an amplified minor term: the «minore illecito» (decided on 2026-12-04). */
const amplifiesMinor = 'amplierebbe il termine minore, e questo è il minore illecito (legge 2)';

const adverbs = {
	universal: 'universalmente',
	particular: 'particolarmente'
} as const satisfies Record<Taken, string>;

const quantityWords = {
	universal: 'universale',
	particular: 'particolare'
} as const satisfies Record<Taken, string>;

const figureWords = {
	1: 'prima',
	2: 'seconda',
	3: 'terza',
	4: 'quarta'
} as const satisfies Record<Figure, string>;

type Which = 'major' | 'minor';

const WHICH: readonly Which[] = ['major', 'minor'];

/** The premises inside a sentence, at its start, and as a place («nella maggiore»). */
const the = { major: 'la maggiore', minor: 'la minore' } as const satisfies Record<Which, string>;
const The = { major: 'La maggiore', minor: 'La minore' } as const satisfies Record<Which, string>;
const inThe = { major: 'nella maggiore', minor: 'nella minore' } as const satisfies Record<
	Which,
	string
>;
const InThe = { major: 'Nella maggiore', minor: 'Nella minore' } as const satisfies Record<
	Which,
	string
>;

/** A clause made a sentence: capital initial and full stop. */
const sentenceOf = (clause: string): string =>
	`${clause.charAt(0).toLocaleUpperCase('it')}${clause.slice(1)}.`;

// ----- how a term stands in a premise ---------------------------------------------------

/** «soggetto di un'universale», «predicato di un'affermativa»… (notes 4.2 §3). */
function standing(p: Categorical, term: TermId): string {
	if (placeOf(p, term) === 'subject') {
		return quantityOf(p.species) === 'universal'
			? "soggetto di un'universale"
			: 'soggetto di una particolare';
	}
	return qualityOf(p.species) === 'affirmative'
		? "predicato di un'affermativa"
		: 'predicato di una negativa';
}

/** ««Tutti i…»», ««Alcune…»»: the quantifier a premise opens with. */
function opening(p: Categorical, lexicon: Lexicon): string {
	return `«${parts(p, lexicon).quantifier}…»`;
}

/** «Nella maggiore, il termine «mammifero» è soggetto di un'universale: è preso universalmente.» */
function takenIn(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	return `${InThe[which]}, ${termTaken(term, lexicon)} è ${standing(p, term)}: è preso ${adverbs[takenAs(p, term)]}.`;
}

/**
 * Why a term is taken as it is in a premise, by what the premise says: its
 * quantifier for the subject, its quality for the predicate, with the warning
 * that a «Tutti» does not reach the predicate.
 */
function explainTaken(which: Which, term: TermId, r: Resolution, lexicon: Lexicon): string {
	const p = r[which];
	const name = termName(term, lexicon);
	if (placeOf(p, term) === 'subject') {
		return `${The[which]} comincia con ${opening(p, lexicon)}: il suo soggetto, ${name}, è preso ${adverbs[takenAs(p, term)]}.`;
	}
	if (p.species === 'A') {
		return `Benché ${the[which]} dica ${opening(p, lexicon)}, ${name} è il suo predicato, e il predicato di un'affermativa si prende particolarmente.`;
	}
	const kind = qualityOf(p.species) === 'negative' ? 'una negativa' : "un'affermativa";
	return `${InThe[which]}, ${name} è predicato di ${kind}, e il predicato di ${kind} si prende ${adverbs[takenAs(p, term)]}.`;
}

/** How a negative premise shows it: «comincia con «Nessun…»», «dice «non sono»». */
function negativeMark(p: Categorical, lexicon: Lexicon): string {
	return p.species === 'E'
		? `comincia con ${opening(p, lexicon)}`
		: `dice «${parts(p, lexicon).copula}»`;
}

/**
 * The quantifiers of a universal negative, for a message that says no premise
 * begins with one: with S, M and P only «Nessun»; with nouns the form changes
 * with the noun, so the three are named.
 */
const negativeQuantifiers = (lexicon: Lexicon): string =>
	lexicon === null ? '«Nessun»' : '«Nessun», «Nessuno» o «Nessuna»';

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
			return 'le due premesse sono affermative';
		case 1:
			return `solo una premessa è negativa, ${the[negatives[0]]}`;
		default:
			return 'le due premesse sono negative, e da due premesse negative nulla segue (legge 5)';
	}
}

function particularsClause(r: Resolution): string {
	const particulars = particularsOf(r);
	switch (particulars.length) {
		case 0:
			return 'le due premesse sono universali';
		case 1:
			return `solo una premessa è particolare, ${the[particulars[0]]}`;
		default:
			return 'le due premesse sono particolari, e da due premesse particolari nulla segue (legge 8)';
	}
}

/** How the middle stands in the two premises, and whether it mediates (legge 4). */
function middleText(r: Resolution, lexicon: Lexicon): string {
	const c = r.conditions.middle;
	const name = termName(r.middle, lexicon);
	const inMajor = standing(r.major, r.middle);
	const inMinor = standing(r.minor, r.middle);
	const both =
		inMajor === inMinor
			? `${inMajor} in entrambe le premesse`
			: `${inMajor} nella maggiore e ${inMinor} nella minore`;
	if (!c.met) {
		return `Il medio, ${name}, è ${both}: è preso particolarmente entrambe le volte, e non media (legge 4).`;
	}
	if (c.inMajor === 'universal' && c.inMinor === 'universal') {
		return `Il medio, ${name}, è ${both}: è preso universalmente entrambe le volte, e media (legge 4).`;
	}
	const which: Which = c.inMajor === 'universal' ? 'major' : 'minor';
	return `Il medio, ${name}, è ${standing(r[which], r.middle)} ${inThe[which]}: è preso universalmente, e basta una volta perché medi (legge 4).`;
}

/** Why nothing is amplified. */
function extremesMet(r: Resolution, lexicon: Lexicon): string {
	if (!r.conditions.extremes.needed) {
		return r.conclusion !== null
			? "Senza premesse negative, la conclusione è affermativa e non prende universalmente il suo predicato: non c'è nulla da verificare."
			: "Senza premesse negative, una conclusione sarebbe affermativa e non prenderebbe universalmente il suo predicato: non c'è nulla da verificare.";
	}
	const P = termTaken(r.majorTerm, lexicon);
	const may =
		r.conclusion !== null
			? 'La conclusione, negativa, può prenderlo così senza ampliarlo (legge 2).'
			: 'Una conclusione negativa potrebbe prenderlo così senza ampliarlo (legge 2).';
	if (subjectOfUniversalAffirmative(r)) {
		return `La maggiore è affermativa, ma ${P} è il suo soggetto, non il suo predicato: come soggetto di un'universale, è preso universalmente. ${may}`;
	}
	return `Nella maggiore, ${P} è ${standing(r.major, r.majorTerm)}: è preso universalmente. ${may}`;
}

/** Where to see, in the major, that P is taken particularly. */
function majorWhere(r: Resolution, lexicon: Lexicon): string {
	const trap = r.conditions.extremes.trap;
	switch (trap) {
		case 'particular-subject':
			return `la maggiore comincia con ${opening(r.major, lexicon)}: il suo soggetto, ${termName(r.majorTerm, lexicon)}, è preso particolarmente`;
		case 'predicate-of-particular':
			return `nella maggiore ${termTaken(r.majorTerm, lexicon)} è predicato di un'affermativa: è preso particolarmente`;
		case 'predicate-of-universal':
			return `nella maggiore, che pure dice ${opening(r.major, lexicon)}, ${termTaken(r.majorTerm, lexicon)} è predicato di un'affermativa: è preso particolarmente`;
		case null:
			throw new Error('The major term is not amplified');
		default: {
			const unreachable: never = trap;
			return unreachable;
		}
	}
}

/** The illicit major (legge 2), in full. */
function extremesFault(r: Resolution, lexicon: Lexicon): string {
	const lead =
		r.conditions.negatives.count === 2 ? 'Con due premesse negative' : 'Con una premessa negativa';
	return `${lead}, la conclusione sarebbe negativa e prenderebbe ${termTaken(r.majorTerm, lexicon)} universalmente. Ma ${majorWhere(r, lexicon)}. Il termine maggiore si amplierebbe: è il maggiore illecito (legge 2).`;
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

/** Why a condition fails, as the end of «non c'è conclusione, perché ___». */
function shortFault(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'da due premesse negative nulla segue (legge 5)';
		case 'particulars':
			return 'da due premesse particolari nulla segue (legge 8)';
		case 'middle':
			return `il medio, ${termName(r.middle, lexicon)}, non è mai preso universalmente (legge 4)`;
		case 'extremes':
			return `il termine maggiore, ${termName(r.majorTerm, lexicon)}, si amplierebbe: è il maggiore illecito (legge 2)`;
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
		? `${text} Il minore illecito si evita semplicemente seguendo il passo 4.`
		: text;
}

// ----- what is said where there is no conclusion -------------------------------------------

function moodLine(r: Resolution): string {
	return r.mood === null ? '' : `È ${r.mood.name}, della ${figureWords[r.figure]} figura.`;
}

/** The eight pairs that conclude with the premises transposed (notes 4.4, «Nota al margen»). */
function reversedNote(r: Resolution, lexicon: Lexicon): string {
	if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
	return `Con le premesse nell'altro ordine, invece, una conclusione c'è: ${quoted(r.reversed.conclusion, lexicon)} (è ${r.reversed.mood.name}). L'ordine delle premesse non conta per la validità, ma per convenzione decide quale sia il soggetto della conclusione: l'estremo della minore.`;
}

/** The conclusion that tempts, by the facts of the nouns (notes 4.4 §4). */
function temptingNote(r: Resolution, lexicon: NonNullable<Lexicon>): string {
	const q = quoted(r.tempting, lexicon);
	return holds(r.tempting, lexicon)
		? `Nemmeno ${q}, benché sia vera, segue da queste premesse.`
		: `Sarebbe un errore concludere ${q}, che per di più è falsa.`;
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
	universal: { short: 'univ.', full: 'preso universalmente', universal: true },
	particular: { short: 'part.', full: 'preso particolarmente', universal: false }
} as const satisfies Record<Taken, { short: string; full: string; universal: boolean }>;

const counts = { '0': 'Nessuna', '1': 'Una', '2': 'Entrambe' } as const satisfies Record<
	'0' | '1' | '2',
	string
>;

const where = {
	major: 'Nella maggiore',
	minor: 'Nella minore',
	both: 'In entrambe',
	none: 'In nessuna'
} as const satisfies Record<'major' | 'minor' | 'both' | 'none', string>;

const taken = {
	universal: 'Universalmente',
	particular: 'Particolarmente'
} as const satisfies Record<Taken, string>;

const quality = {
	affirmative: 'Affermativa',
	negative: 'Negativa'
} as const satisfies Record<Quality, string>;

const shared = {
	steps: ['I termini', "C'è conclusione?", 'La qualità', 'La quantità'] as const,
	/** «Passo 2 di 4». */
	stepEyebrow: (n: number) => `Passo ${n} di 4`,
	card: {
		premises: 'Premesse',
		syllogism: 'Sillogismo',
		pending: "La conclusione, se c'è",
		none: "Non c'è conclusione",
		marksKey: 'univ. = preso universalmente · part. = preso particolarmente'
	},
	conditions: {
		heading: 'Le quattro condizioni',
		labels: {
			negatives: 'Al massimo una premessa negativa',
			particulars: 'Al massimo una premessa particolare',
			middle: 'Il termine medio, preso universalmente almeno una volta',
			extremes: 'Nessun estremo si amplia nella conclusione'
		} satisfies Record<ConditionId, string>,
		/** The reasons offered after «Non c'è conclusione». */
		faults: {
			negatives: 'Le due premesse sono negative',
			particulars: 'Le due premesse sono particolari',
			middle: 'Il termine medio non è mai preso universalmente',
			extremes: 'Un estremo si amplia nella conclusione'
		} satisfies Record<ConditionId, string>,
		met: 'soddisfatta',
		failed: 'non soddisfatta',
		pending: 'da verificare'
	},
	next: 'Sillogismo successivo',
	restart: 'Ricomincia'
};

const guiada = {
	title: 'Risoluzione guidata',
	lead: 'Date due premesse, trova la conclusione passo per passo: i termini, le condizioni, la qualità e la quantità. La prima premessa è la maggiore; la seconda, la minore.',
	counts,
	where,
	taken,
	quality
};

const resolver = {
	title: 'Risolvere',
	lead: "Date due premesse, forma la conclusione che ne segue o riconosci che non c'è conclusione. La prima premessa è la maggiore; la seconda, la minore.",
	builder: {
		heading: 'La tua conclusione',
		quantifier: 'Quantificatore',
		subject: 'Soggetto',
		copula: 'Copula',
		predicate: 'Predicato',
		quantifiers: { todo: 'Ogni', ningun: 'Nessun', algun: 'Qualche' },
		copulas: { affirmative: 'è', negative: 'non è' },
		blank: '…',
		none: "Non c'è conclusione",
		back: "C'è conclusione",
		why: 'Quale condizione non è soddisfatta?',
		check: 'Verifica',
		nonCanonical:
			'«Ogni… non è» e «Nessun… non è» non sono nessuna delle quattro specie. Cambia il quantificatore o la copula.',
		idle: "Forma la conclusione o indica che non c'è; poi verifica.",
		solutionShown: 'Ecco la soluzione: ripercorrine i passi.',
		solutionHeading: 'La soluzione, passo per passo'
	}
};

// ----- the consultation page ---------------------------------------------------------------

const algoritmo = {
	title: "L'algoritmo",
	lead: 'Risolvere un sillogismo è trovare la conclusione che segue da due premesse date, o riconoscere che non ne segue nessuna. Non occorre conoscere i modi: bastano le regole generali del sillogismo, applicate in quattro passi.',
	stepsHeading: 'I quattro passi',
	steps: [
		{
			title: 'I termini',
			body: 'Il termine medio, M, è quello che si trova in entrambe le premesse, e non entra nella conclusione. Per convenzione, la prima premessa è la maggiore: il suo estremo è il termine maggiore, P, che sarà il predicato della conclusione. La seconda è la minore: il suo estremo è il termine minore, S, che ne sarà il soggetto.'
		},
		{
			title: "C'è conclusione?",
			body: "Prima di formulare la conclusione bisogna verificare che le premesse concludano. Devono essere soddisfatte tutte e quattro le condizioni; se una sola non lo è, non c'è conclusione."
		},
		{
			title: 'La qualità',
			body: 'Se una delle premesse è negativa, la conclusione è negativa, perché segue sempre la parte più debole (legge 7). Se entrambe sono affermative, la conclusione è affermativa (legge 6).'
		},
		{
			title: 'La quantità',
			body: 'La conclusione ha la quantità con cui S è preso nella minore: è universale se lì è preso universalmente, e particolare se vi è preso particolarmente. Non basta leggere il quantificatore della minore: nella terza e nella quarta figura S ne è il predicato, e il predicato si prende secondo la qualità. In «Ogni M è S», S è preso particolarmente, benché la premessa dica «Ogni».'
		}
	],
	conditions: {
		heading: 'Le quattro condizioni',
		explanation: {
			negatives:
				'Da due premesse negative nulla segue (legge 5). Sono negative quelle che cominciano con «Nessun» o hanno «non» nella copula.',
			particulars:
				'Da due premesse particolari nulla segue (legge 8). Sono particolari quelle che cominciano con «Qualche».',
			middle:
				'Il termine medio deve essere preso universalmente almeno una volta (legge 4). Se è preso particolarmente entrambe le volte, non media. È la regola che scarta più sillogismi.',
			extremes:
				"Nessun estremo può avere nella conclusione un'estensione maggiore che nella sua premessa (legge 2). Ampliare il termine minore è il minore illecito, e si evita semplicemente seguendo il passo 4. Il pericolo sta nel termine maggiore, e solo quando una delle premesse è negativa: è il maggiore illecito."
		} satisfies Record<ConditionId, string>
	},
	taking: {
		heading: 'Come è preso un termine',
		intro:
			'Il soggetto è preso secondo la quantità della proposizione; il predicato, secondo la sua qualità: universalmente nelle negative e particolarmente nelle affermative.',
		/** The headers of the table: each row reads «Il termine è… / È preso…». */
		columns: { place: 'Il termine è', example: 'Esempi', taken: 'È preso' },
		rows: [
			{
				place: "Soggetto di un'universale",
				example: '«Ogni S è M», «Nessun S è M»',
				taken: 'Universalmente'
			},
			{
				place: 'Soggetto di una particolare',
				example: '«Qualche S è M», «Qualche S non è M»',
				taken: 'Particolarmente'
			},
			{
				place: "Predicato di un'affermativa",
				example: '«Ogni M è S», «Qualche M è S»',
				taken: 'Particolarmente'
			},
			{
				place: 'Predicato di una negativa',
				example: '«Nessun M è S», «Qualche M non è S»',
				taken: 'Universalmente'
			}
		]
	},
	tips: {
		heading: 'A che cosa fare attenzione',
		items: [
			"Il minore illecito, che consiste nell'ampliare il termine minore, si evita semplicemente seguendo il passo 4, che dà alla conclusione la quantità con cui S è preso nella minore. L'unica cosa a cui fare attenzione è S come predicato di un'universale affermativa: in «Ogni M è S» è preso particolarmente, benché la premessa dica «Ogni». Perciò Darapti, Felapton, Bamalip e Fesapo concludono con una particolare a partire da due universali.",
			"Il maggiore illecito può presentarsi solo quando una delle premesse è negativa: la conclusione è allora negativa, P ne è il predicato, e il predicato di una negativa è preso universalmente. Se le due premesse sono affermative, non c'è nulla da verificare.",
			"Bisogna guardare come è preso P nella maggiore. Salta all'occhio quando P è soggetto di una particolare, perché lo dice il quantificatore: «Qualche P…». Si vede anche quando è predicato di una particolare affermativa, «Qualche M è P». Il caso che si camuffa meglio è quello di una maggiore universale affermativa con P come predicato, «Ogni M è P», e una minore negativa: la maggiore dice «Ogni», eppure P è preso particolarmente.",
			'Una maggiore affermativa con una minore negativa non basta perché non ci sia conclusione. Se P è il soggetto di una maggiore universale, «Ogni P è M», è preso universalmente e nulla si amplia: così concludono Camestres, Camenes e Baroco.'
		]
	},
	explorer: {
		heading: 'Le sessantaquattro coppie di premesse',
		intro:
			"Scegli la specie di ciascuna premessa e la figura. Delle sessantaquattro coppie, diciannove concludono: sono i diciannove modi. Le altre non hanno conclusione con S come soggetto, anche se otto di esse concludono con le premesse nell'altro ordine.",
		major: 'Maggiore',
		minor: 'Minore',
		figure: 'Figura',
		species: {
			A: 'A · universale affermativa',
			E: 'E · universale negativa',
			I: 'I · particolare affermativa',
			O: 'O · particolare negativa'
		} satisfies Record<Species, string>,
		concludes: "C'è conclusione",
		sterile: "Non c'è conclusione"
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
		.sort((a, b) => a.label.localeCompare(b.label, 'it'));
}

function isTerm(id: string): id is TermId {
	return id === 'S' || id === 'M' || id === 'P';
}

function middleQuestion(r: Resolution, lexicon: Lexicon): Question {
	const M = termName(r.middle, lexicon);
	return {
		id: 'middle',
		step: 0,
		text: 'Qual è il termine medio?',
		options: termOptions(['S', 'M', 'P'], lexicon),
		answer: r.middle,
		right: `Sì: ${M} si trova in entrambe le premesse. È il termine medio, e non entrerà nella conclusione (legge 3).`,
		wrong: (chosen) => {
			const only = isTerm(chosen) && placeOf(r.major, chosen) !== null ? inThe.major : inThe.minor;
			const name = isTerm(chosen) ? termName(chosen, lexicon) : 'quel termine';
			return `No: ${name} si trova solo ${only}. Il termine medio è quello che si ripete in entrambe le premesse.`;
		}
	};
}

function subjectQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const P = termName(r.majorTerm, lexicon);
	const rule =
		"per convenzione l'estremo della maggiore è il predicato della conclusione. Il soggetto è l'estremo della minore.";
	return {
		id: 'subject',
		step: 0,
		text: 'Degli altri due termini, quale sarà il soggetto della conclusione?',
		options: termOptions([r.minorTerm, r.majorTerm], lexicon),
		answer: r.minorTerm,
		right: `Sì: ${S} è l'estremo della minore, la seconda premessa. È il termine minore, e sarà il soggetto della conclusione. L'estremo della maggiore, ${P}, è il termine maggiore: sarà il predicato.`,
		wrong: () =>
			r.conditions.extremes.place === 'subject'
				? `No: ${P} è il soggetto della maggiore, ma non lo sarà della conclusione. È l'estremo della maggiore, la prima premessa, e ${rule}`
				: `No: ${P} è l'estremo della maggiore, la prima premessa, e ${rule}`
	};
}

function negativesWrong(r: Resolution, lexicon: Lexicon): string {
	const negatives = negativesOf(r);
	switch (negatives.length) {
		case 0:
			return `No. Le due premesse sono affermative: nessuna comincia con ${negativeQuantifiers(lexicon)} né ha «non» nella copula.`;
		case 1: {
			const [which] = negatives;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Solo una premessa è negativa: ${the[which]}, che ${negativeMark(r[which], lexicon)}. ${The[other]} è affermativa.`;
		}
		default: {
			const major = negativeMark(r.major, lexicon);
			const minor = negativeMark(r.minor, lexicon);
			if (major !== minor) {
				return `No. Le due premesse sono negative: la maggiore ${major}, e la minore ${minor}.`;
			}
			return r.major.species === 'E'
				? `No. Le due premesse sono negative: entrambe cominciano con ${opening(r.major, lexicon)}.`
				: `No. Le due premesse sono negative: entrambe dicono «${parts(r.major, lexicon).copula}».`;
		}
	}
}

function particularsWrong(r: Resolution, lexicon: Lexicon): string {
	const particulars = particularsOf(r);
	const major = opening(r.major, lexicon);
	const minor = opening(r.minor, lexicon);
	const openings =
		major === minor
			? `entrambe cominciano con ${major}`
			: `la maggiore comincia con ${major}, e la minore con ${minor}`;
	switch (particulars.length) {
		case 0:
			return `No. Le due premesse sono universali: ${openings}.`;
		case 1: {
			const [which] = particulars;
			const other: Which = which === 'major' ? 'minor' : 'major';
			return `No. Solo una premessa è particolare: ${the[which]}, che comincia con ${opening(r[which], lexicon)}. ${The[other]}, che comincia con ${opening(r[other], lexicon)}, è universale.`;
		}
		default:
			return `No. Le due premesse sono particolari: ${openings}.`;
	}
}

const noConclusion = "Non c'è conclusione.";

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
			? 'Basta una volta perché medi (legge 4).'
			: "Basta una volta perché medi (legge 4). Non occorre verificare la quarta condizione: senza premesse negative, la conclusione è affermativa e non prende universalmente il suo predicato. C'è conclusione."
		: `Preso particolarmente entrambe le volte, non media (legge 4). ${noConclusion}`;
	return {
		id: 'middleTaken',
		step: 1,
		text: `In quale premessa è preso universalmente il termine medio, ${termName(r.middle, lexicon)}?`,
		options: (['major', 'minor', 'both', 'none'] as const).map((id) => ({
			id,
			label: where[id]
		})),
		answer,
		right: `Sì. ${takenIn('major', r.middle, r, lexicon)} ${takenIn('minor', r.middle, r, lexicon)} ${tail}`,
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
	const asTaken = termTaken(r.majorTerm, lexicon);
	const open = opening(r.major, lexicon);
	const amplified = `Una conclusione negativa prenderebbe universalmente il termine maggiore e lo amplierebbe: è il maggiore illecito (legge 2). ${noConclusion}`;
	const allowed = "La conclusione può prenderlo così: nulla si amplia (legge 2). C'è conclusione.";
	let right: string;
	switch (e.trap) {
		case null:
			right = subjectOfUniversalAffirmative(r)
				? `Sì: benché la maggiore sia affermativa, ${asTaken} è il suo soggetto, non il suo predicato, e come soggetto di un'universale è preso universalmente. ${allowed}`
				: `Sì. ${takenIn('major', r.majorTerm, r, lexicon)} ${allowed}`;
			break;
		case 'predicate-of-universal':
			right = `Sì, ed è il caso che inganna di più: benché la maggiore dica ${open}, ${P} è il suo predicato, e il predicato di un'affermativa si prende particolarmente. ${amplified}`;
			break;
		case 'predicate-of-particular':
			right = `Sì: nella maggiore, ${P} è predicato di un'affermativa, e il predicato di un'affermativa si prende particolarmente. ${amplified}`;
			break;
		case 'particular-subject':
			right = `Sì: la maggiore comincia con ${open}, e il suo soggetto, ${P}, è preso particolarmente. ${amplified}`;
			break;
		default: {
			const unreachable: never = e.trap;
			right = unreachable;
		}
	}
	return {
		id: 'extremes',
		step: 1,
		text: `C'è una premessa negativa: la conclusione sarebbe negativa e prenderebbe universalmente il suo predicato, ${P}. Come è preso ${asTaken} nella maggiore?`,
		options: takenOptions,
		answer: e.inPremise,
		right,
		wrong: () => {
			if (e.trap === 'predicate-of-universal') {
				return `No. La maggiore dice ${open}, ma quel quantificatore misura il suo soggetto: ${P} è il suo predicato, e il predicato di un'affermativa si prende particolarmente.`;
			}
			if (subjectOfUniversalAffirmative(r)) {
				return `No. La maggiore è affermativa, ma ${asTaken} è il suo soggetto, non il suo predicato: come soggetto di un'universale, è preso universalmente.`;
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
		text: 'La conclusione sarà affermativa o negativa?',
		options: (['affirmative', 'negative'] as const).map((id) => ({ id, label: quality[id] })),
		answer: r.quality,
		right:
			which !== null
				? `Sì: ${the[which]} è negativa, e la conclusione segue sempre la parte più debole (legge 7).`
				: 'Sì: le due premesse sono affermative, e allora la conclusione non può essere negativa (legge 6).',
		wrong: () =>
			which !== null
				? `No. ${The[which]} è negativa: ${negativeMark(r[which], lexicon)}. La conclusione segue sempre la parte più debole, e sarà negativa (legge 7).`
				: 'No. Le due premesse sono affermative: la conclusione non può essere negativa (legge 6).'
	};
}

function quantityQuestion(r: Resolution, lexicon: Lexicon): Question {
	const S = termName(r.minorTerm, lexicon);
	const { taken: how, disguised } = r.quantity;
	const twoUniversals = r.conditions.particulars.count === 0;
	return {
		id: 'quantity',
		step: 3,
		text: `La conclusione avrà la quantità con cui il suo soggetto, ${S}, è preso nella minore. Come è preso?`,
		options: takenOptions,
		answer: how,
		right: disguised
			? `Sì: benché la minore dica ${opening(r.minor, lexicon)}, ${S} è il suo predicato, e il predicato di un'affermativa si prende particolarmente. La conclusione può essere solo particolare${twoUniversals ? ', anche se le due premesse sono universali' : ''}.`
			: `Sì. ${takenIn('minor', r.minorTerm, r, lexicon)} La conclusione sarà ${quantityWords[how]}.`,
		wrong: () =>
			joined(
				'No.',
				explainTaken('minor', r.minorTerm, r, lexicon),
				how === 'particular' ? `Se fosse universale, la conclusione ${amplifiesMinor}.` : null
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
		text: 'Quante premesse negative ci sono?',
		options: countOptions,
		answer: String(c.negatives.count),
		right: `Sì: ${negativesClause(r)}.${closing('negatives')}`,
		wrong: () => negativesWrong(r, lexicon)
	});
	if (!c.negatives.met) return questions;

	questions.push({
		id: 'particulars',
		step: 1,
		text: 'Quante premesse particolari ci sono?',
		options: countOptions,
		answer: String(c.particulars.count),
		right: `Sì: ${particularsClause(r)}.${closing('particulars')}`,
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
		return `Conclusione: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
	}
	if (r.reversed !== null) {
		return `Non c'è conclusione con ${termName(r.minorTerm, lexicon)} come soggetto. ${reversedNote(r, lexicon)}`;
	}
	return joined("Non c'è conclusione: le premesse sono sterili.", sterileNote(r, lexicon));
}

// ----- the free mode ------------------------------------------------------------------------

/** «per convenzione il soggetto della conclusione è l'estremo della minore, S, e il suo predicato quello della maggiore, P». */
function convention(r: Resolution, lexicon: Lexicon): string {
	return `per convenzione il soggetto della conclusione è l'estremo della minore, ${termName(r.minorTerm, lexicon)}, e il suo predicato quello della maggiore, ${termName(r.majorTerm, lexicon)}`;
}

function extremesReversedText(
	follows: Extract<Verdict, { kind: 'extremes-reversed' }>['follows'],
	r: Resolution,
	lexicon: Lexicon
): string {
	const rule = convention(r, lexicon);
	switch (follows) {
		case 'no':
			return `Passo 1. Gli estremi sono invertiti: ${rule}. Inoltre, così come l'hai formata, non segue dalle premesse.`;
		case 'equivalent':
			return `Passo 1. Ciò che dici segue dalle premesse: è la conclusione convertita semplicemente, ed equivale a essa. Ma ha gli estremi invertiti: ${rule}.`;
		case 'weaker':
			return `Passo 1. Ciò che dici segue dalle premesse: è la conclusione convertita per accidens, e dice meno di essa. Ma ha gli estremi invertiti: ${rule}.`;
		case 'stronger':
			return `Passo 1. Ciò che dici segue dalle premesse, e dice perfino più della conclusione richiesta: sono le premesse di Barbara nell'altro ordine. Ma ha gli estremi invertiti: ${rule}. Con ${termName(r.minorTerm, lexicon)} come soggetto si conclude di meno.`;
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
				return `Corretto: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`;
			}
			const reason = answer.kind === 'none' ? answer.reason : r.failed[0];
			return joined(
				`Corretto: non c'è conclusione, perché ${shortFault(reason, r, lexicon)}.`,
				sterileNote(r, lexicon)
			);
		}
		case 'middle-in-conclusion':
			return `Passo 1. Il termine medio, ${termName(r.middle, lexicon)}, si trova in entrambe le premesse e non entra nella conclusione (legge 3): la conclusione unisce gli altri due termini.`;
		case 'extremes-reversed':
			return extremesReversedText(verdict.follows, r, lexicon);
		case 'wrong-quality': {
			if (r.quality === 'affirmative') {
				return 'Passo 3. Le due premesse sono affermative: la conclusione non può essere negativa (legge 6).';
			}
			const which = theNegative(r);
			return `Passo 3. ${The[which]} è negativa, e la conclusione segue sempre la parte più debole: deve essere negativa (legge 7).`;
		}
		case 'weakened':
			return `Passo 4. Ciò che dici segue dalle premesse, ma esse danno di più: è la subalterna della conclusione. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusione è universale.`;
		case 'minor-amplified':
			return `Passo 4. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusione può essere solo particolare: se fosse universale, ${amplifiesMinor}.`;
		case 'missed-conclusion':
			return `Passo 2. Una conclusione c'è: quella condizione è soddisfatta. ${conditionText(verdict.reason, r, lexicon)} Anche le altre tre sono soddisfatte.`;
		case 'sterile': {
			const [first] = verdict.failed;
			if (first === undefined) throw new Error('A sterile verdict names a condition');
			const backwards = answer.kind === 'conclusion' && answer.proposition.subject !== r.minorTerm;
			return `Passo 2. Quella conclusione non segue dalle premesse${backwards ? ', e per di più ha gli estremi invertiti' : ''}. ${conditionText(first, r, lexicon)}`;
		}
		case 'reversed-follows': {
			if (r.reversed === null) throw new Error('The premises do not conclude in the other order');
			return `Passo 1. Ciò che dici segue dalle premesse: con le premesse nell'altro ordine, è ${r.reversed.mood.name}. Ma per convenzione il soggetto della conclusione è l'estremo della minore, ${S}, e con quel soggetto non c'è conclusione, perché ${shortFault('extremes', r, lexicon)}.`;
		}
		case 'wrong-reason':
			return `Passo 2. Non c'è conclusione, ma non per quella condizione, che è soddisfatta. ${conditionText(verdict.reason, r, lexicon)} Cerca tra le altre.`;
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
				? `${the[theNegative(r)]} è negativa (legge 7)`
				: 'le due premesse sono affermative (legge 6)';
		const pointed = joined(
			`La conclusione sarà ${r.quality === 'negative' ? 'negativa' : 'affermativa'}, perché ${why}. Per la quantità, guarda come è preso il suo soggetto, ${S}, nella minore.`,
			r.quantity.disguised
				? `Attenzione: benché la minore dica ${opening(r.minor, lexicon)}, ${S} è il suo predicato.`
				: null
		);
		return [
			'Queste premesse hanno una conclusione. Fissa prima il suo soggetto e il suo predicato; poi la qualità; e per la quantità, guarda come è preso il soggetto nella sua premessa.',
			pointed
		];
	}
	const light =
		"Qui non c'è conclusione: almeno una delle quattro condizioni non è soddisfatta. Ripercorrile in ordine.";
	const [first] = r.failed;
	if (first === undefined) throw new Error('Premises with no conclusion break a condition');
	return [light, failedHint(first, r, lexicon)];
}

function failedHint(id: ConditionId, r: Resolution, lexicon: Lexicon): string {
	switch (id) {
		case 'negatives':
			return 'Guarda la qualità delle due premesse: quante sono negative?';
		case 'particulars':
			return 'Guarda la quantità delle due premesse: quante sono particolari?';
		case 'middle':
			return `Guarda come è preso il medio, ${termName(r.middle, lexicon)}, in ciascuna premessa: è mai preso universalmente?`;
		case 'extremes': {
			const P = termName(r.majorTerm, lexicon);
			const lead = `C'è una premessa negativa, quindi la conclusione sarebbe negativa e prenderebbe il suo predicato, ${P}, universalmente. Guarda come è preso ${termTaken(r.majorTerm, lexicon)} nella maggiore`;
			const trap = r.conditions.extremes.trap;
			switch (trap) {
				case 'particular-subject':
					return `${lead}: fai attenzione al suo quantificatore.`;
				case 'predicate-of-particular':
					return `${lead}: ne è il soggetto o il predicato?`;
				case 'predicate-of-universal':
					return `${lead}, e non fidarti del quantificatore: misura il soggetto.`;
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
		`I termini. Il medio è ${termName(r.middle, lexicon)}, che si trova in entrambe le premesse. Il termine maggiore è ${termName(r.majorTerm, lexicon)}, l'estremo della maggiore: sarà il predicato della conclusione. Il termine minore è ${S}, l'estremo della minore: ne sarà il soggetto.`
	];
	if (r.conclusion === null) {
		const [first] = r.failed;
		if (first === undefined) throw new Error('Premises with no conclusion break a condition');
		steps.push(
			r.reversed !== null
				? `C'è conclusione? Con ${S} come soggetto, no. ${conditionText(first, r, lexicon)} ${reversedNote(r, lexicon)}`
				: joined(
						`C'è conclusione? No: le premesse sono sterili. ${conditionText(first, r, lexicon)}`,
						sterileNote(r, lexicon)
					)
		);
		return steps;
	}
	steps.push(
		`C'è conclusione? Sì: non ci sono due premesse negative né due particolari. ${conditionText('middle', r, lexicon)} ${conditionText('extremes', r, lexicon)}`
	);
	steps.push(
		r.quality === 'negative'
			? `La qualità. ${The[theNegative(r)]} è negativa: la conclusione è negativa (legge 7).`
			: 'La qualità. Le due premesse sono affermative: la conclusione è affermativa (legge 6).'
	);
	steps.push(
		`La quantità. ${explainTaken('minor', r.minorTerm, r, lexicon)} La conclusione è ${quantityWords[r.quantity.taken]}: ${quoted(r.conclusion, lexicon)}. ${moodLine(r)}`
	);
	return steps;
}
