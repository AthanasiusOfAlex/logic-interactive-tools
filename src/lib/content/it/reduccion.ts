/**
 * Italian text of the reduction tool, from the Spanish original
 * (es/reduccion.ts): the labels of the board, and the instructions and
 * feedback of its three modes.
 *
 * The terms S, M and P stand alone as words in every string, so that the UI
 * can set them in italics and in their colours. Quoted propositions are in
 * guillemets, and every one of them is written by ./silogismo.
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M and P, or a triple of nouns from the
 * bank (ternas.ts). No article, adjective or participle of the fixed wording
 * agrees with an inserted noun, and no elision depends on one: a participle
 * that follows a term agrees with «il termine «…»» (`termTaken`). The UI
 * finds the nouns in a message by their forms, so no form of the bank occurs
 * in the fixed wording (reduccion.test.ts).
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

/** The roles after «di», which Italian joins to the article: «la contraddittoria della minore». */
const ofThe = {
	major: 'della maggiore',
	minor: 'della minore',
	conclusion: 'della conclusione'
} as const satisfies Record<Target, string>;

/** The place of the middle in each figure (notes 4.3 §2). */
const middlePlaces = {
	1: 'sub-prae',
	2: 'prae-prae',
	3: 'sub-sub',
	4: 'prae-sub'
} as const satisfies Record<Figure, string>;

/** Where the middle stands, as it completes «il medio è ___». */
const middleWhere = {
	1: 'soggetto nella maggiore e predicato nella minore',
	2: 'predicato in entrambe le premesse',
	3: 'soggetto in entrambe le premesse',
	4: 'predicato nella maggiore e soggetto nella minore'
} as const satisfies Record<Figure, string>;

/** The kind of a conversion, as in «Convertire la maggiore (semplice)». */
const conversionKinds = {
	simple: 'semplice',
	accidental: 'per accidens'
} as const satisfies Record<ConversionKind, string>;

/** The kind as an adverb, inside a sentence: «si converte semplicemente». */
const conversionAdverbs = {
	simple: 'semplicemente',
	accidental: 'per accidens'
} as const satisfies Record<ConversionKind, string>;

/** Spelled-out counts, for the notes of the terms switch (digits beyond). */
const countWords = [
	'zero',
	'uno',
	'due',
	'tre',
	'quattro',
	'cinque',
	'sei',
	'sette',
	'otto',
	'nove',
	'dieci',
	'undici',
	'dodici',
	'tredici',
	'quattordici',
	'quindici',
	'sedici',
	'diciassette',
	'diciotto',
	'diciannove'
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
				? `Non hai ancora fatto nessuno dei ${spelled(total)} modi con S, M e P.`
				: `Hai fatto ${spelled(done)} dei ${spelled(total)} modi con S, M e P.`;
		return `${progress} Quando li avrai fatti tutti e ${spelled(total)}, gli esercizi useranno termini concreti.`;
	},
	/** Under the switch, once every mood has been done with S, M and P. */
	reached: (total: number) =>
		`Hai già fatto tutti e ${spelled(total)} i modi con S, M e P: ora gli esercizi usano termini concreti.`
};

const shared = {
	/** «2ª figura». */
	figure: figureLabel,
	/** Headings of the figures in «I modi». */
	figureNames,
	middlePlaces,
	roles,
	rolesFull,
	the,
	terms,
	termsSwitch,
	conversionKinds,
	original: 'Sillogismo originale',
	working: 'La tua riduzione',
	/** The empty conclusion row of the working copy. */
	noConclusion: 'ancora senza conclusione',
	/** The row under the conclusion drawn, once it has been converted. */
	reconverted: 'Conclusione riconvertita',
	goal: 'Meta: prima figura',
	/** Text alternative of the small sketch of sub-prae next to the goal. */
	goalSketch: 'Il medio, soggetto nella maggiore e predicato nella minore: sub-prae.',
	/** Accessible name of the arrow from the conclusion drawn to the reconverted one. */
	reconversionArrow: (kind: ConversionKind) => `Conversione ${conversionKinds[kind]}`,
	/** Screen-reader text of a row of the working copy: «Minore: Nessun S è M, selezionata». */
	rowLabel: (
		role: Target | 'reconverted',
		p: Categorical | null,
		selected = false,
		lexicon: Lexicon = null
	) => {
		const name = role === 'reconverted' ? 'Conclusione riconvertita' : rolesFull[role];
		const text = p === null ? `${name}: ancora vuota` : `${name}: ${sentence(p, lexicon)}`;
		return selected ? `${text}, selezionata` : text;
	},
	/** Screen-reader text of the term legend: «S, termine minore», «gatto, termine minore». */
	termLabel,
	/** The visible legend of a term: «S termine minore», «gatto · termine minore». */
	legendEntry,
	next: 'Modo successivo',
	restart: 'Ricomincia'
};

// ----- C. riduzione diretta -----------------------------------------------------------

/** «converti semplicemente la maggiore», «riconverti per accidens la conclusione». */
function convertImperative(target: Target, kind: ConversionKind): string {
	const verb = target === 'conclusion' ? 'riconverti' : 'converti';
	return `${verb} ${conversionAdverbs[kind]} ${the[target]}`;
}

/** The converse that a refused conversion would give, with the quantity kept. */
function swapped(p: Categorical): Categorical {
	return { species: p.species, subject: p.predicate, predicate: p.subject };
}

/**
 * Why a species does not admit a conversion (notes 3.6 §4). `kind` is the
 * conversion that was asked for. With nouns, the term taken universally is
 * «il termine «mammifero»», so that «preso» agrees with it.
 */
const conversionRefusals = {
	'a-not-simple': (p: Categorical, _kind?: ConversionKind, lexicon: Lexicon = null) =>
		`La A non si converte semplicemente: ${quoted(swapped(p), lexicon)} prenderebbe ${termTaken(p.predicate, lexicon)} universalmente, mentre in ${quoted(p, lexicon)} è preso solo particolarmente.`,
	'i-not-accidental': () =>
		"La I non si converte per accidens: questa conversione abbassa un'universale a particolare, e la I è già particolare.",
	'o-not-convertible': (p: Categorical, kind: ConversionKind, lexicon: Lexicon = null) =>
		kind === 'simple'
			? `La O non si converte, né semplicemente né per accidens: ${quoted(swapped(p), lexicon)} prenderebbe ${termTaken(p.subject, lexicon)} universalmente, mentre in ${quoted(p, lexicon)} è preso solo particolarmente.`
			: "La O non si converte, né semplicemente né per accidens: la conversione per accidens abbassa un'universale a particolare, e la O è già particolare."
} as const satisfies Record<
	ConversionRefusal,
	(p: Categorical, kind: ConversionKind, lexicon?: Lexicon) => string
>;

/** The special laws of the first figure (notes 4.3 §2), as they complete «dove ___». */
const firstFigureLaws = {
	'major-particular': 'la maggiore non può essere particolare',
	'minor-negative': 'la minore non può essere negativa'
} as const satisfies Record<FirstFigureFault, string>;

const directa = {
	title: 'Riduzione diretta',
	instructions:
		'Porta il sillogismo a un modo della prima figura con gli stessi termini: converti e trasponi le premesse finché il medio non è sub-prae. La riduzione termina quando arrivi alla conclusione originale.',

	panel: {
		/** Panel heading with nothing selected. */
		convertHeading: 'Convertire',
		/** Panel heading with a proposition selected: «Convertire la maggiore». */
		convert: (t: Target) => `Convertire ${the[t]}`,
		/** Shown with nothing selected. */
		prompt: 'Seleziona una proposizione per convertirla.',
		simple: 'Semplicemente',
		accidental: 'Per accidens',
		premises: 'Le premesse',
		transpose: 'Trasporre',
		conclude: 'È già in prima figura',
		check: 'Verifica la riduzione',
		next: shared.next
	},

	steps: {
		heading: 'Passi',
		none: 'Non hai ancora fatto nessun passo.',
		undo: 'Annulla',
		restart: shared.restart,
		/** «Convertire la maggiore (semplice)», «Riconvertire la conclusione (semplice)». */
		convert: (t: Target, k: ConversionKind) =>
			`${t === 'conclusion' ? 'Riconvertire' : 'Convertire'} ${the[t]} (${conversionKinds[k]})`,
		transpose: 'Trasporre le premesse',
		/** «Prima figura: Celarent». */
		conclude: (mood: MoodId) => `Prima figura: ${moodById(mood).name}`,
		/** The same before the mood is known. */
		firstFigure: 'Prima figura'
	},

	help: {
		hint: 'Suggerimento',
		solution: 'Vedi la soluzione',
		letters: 'Le lettere del nome'
	},

	/** The list from which the student picks the mood to reduce. */
	picker: {
		toggle: 'Scegli un altro modo',
		/** Name of the group of moods, for assistive technology. */
		label: 'Modi che si riducono direttamente'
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
				? `La conclusione ${quoted(from, lexicon)} si riconverte ${conversionAdverbs[k]} in ${quoted(to, lexicon)}.`
				: `${t === 'major' ? 'La maggiore' : 'La minore'}, ${quoted(from, lexicon)}, si converte ${conversionAdverbs[k]} in ${quoted(to, lexicon)}.`,
		/** E per accidens: legitimate, but it only weakens (notes 3.6, «conversioni degenerate»). */
		degenerate: (from: Categorical, to: Categorical, lexicon: Lexicon = null) =>
			`${quoted(from, lexicon)} si converte per accidens in ${quoted(to, lexicon)}. Questa conversione esiste, ma non è utile: indebolisce soltanto la proposizione.`,
		/** Deliberately silent about the conclusion: the student must notice that it will need reconverting. */
		transposed:
			'Premesse trasposte: quella che era la minore fa ora da maggiore, e la maggiore da minore.',
		/**
		 * A transposition of premises that are alike (the same species, the middle
		 * in the same place: Darapti), away from the order of the original
		 * conclusion. It is the longer road: it says so, without saying which the
		 * shorter one is.
		 */
		transposedAlike:
			"Premesse trasposte: quella che era la minore fa ora da maggiore, e la maggiore da minore. In un modo come questo, con le due premesse della stessa specie e il medio nello stesso posto, l'ordine delle premesse non conta per la validità. Da qui la riduzione è ancora possibile, ma c'è una via più breve, senza trasporre.",
		/** The first-figure claim holds. */
		concluded: (mood: MoodId, conclusion: Categorical, lexicon: Lexicon = null) =>
			`È così: il medio è sub-prae e le premesse formano un ${moodById(mood).name}, che conclude ${quoted(conclusion, lexicon)}.`,
		refusals: {
			conversion: conversionRefusals,
			'premises-settled':
				'La conclusione è già tratta: le premesse non si modificano più. Per cambiarle, annulla i passi necessari.',
			'no-conclusion':
				"Non c'è ancora una conclusione da convertire: la conclusione si trae quando le premesse formano un modo della prima figura."
		},
		/** The first-figure claim fails: the middle is not sub-prae. The one message that names the figure. */
		misplaced: (f: Exclude<Figure, 1>) =>
			`Il medio non è ancora sub-prae: è ${middleWhere[f]}, quindi le premesse sono nella ${ordinals[f]} figura (${middlePlaces[f]}).`,
		/** The first-figure claim fails: sub-prae, but not one of the four perfect moods. */
		notLegitimate: (faults: readonly FirstFigureFault[]) => {
			const lead =
				'Il medio è sub-prae, ma le premesse non formano un modo legittimo della prima figura';
			const major = faults.includes('major-particular');
			const minor = faults.includes('minor-negative');
			if (major && minor)
				return `${lead}, dove la maggiore non può essere particolare, né la minore negativa.`;
			if (major) return `${lead}, dove ${firstFigureLaws['major-particular']}.`;
			if (minor) return `${lead}, dove ${firstFigureLaws['minor-negative']}.`;
			return `${lead}.`;
		},
		/** Said at once after a legitimate operation that leaves the original conclusion out of reach. */
		deadEnd: (degenerate: boolean) =>
			degenerate
				? "La E si converte per accidens, ma questa conversione non è utile: indebolisce la proposizione, e da qui non si arriva più alla conclusione originale. Annulla l'ultimo passo."
				: "Il passo è legittimo, ma da qui non si può più arrivare alla conclusione originale. Annulla l'ultimo passo.",
		completion: {
			'no-conclusion':
				'La riduzione non è ancora terminata: le premesse non hanno ancora dato nessuna conclusione.',
			/** «Resta da riconvertire la conclusione»; which conversion is left to the hint. */
			'needs-reconversion': (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`Resta da riconvertire la conclusione: ${quoted(now, lexicon)} non è ancora la conclusione originale, ${quoted(goal, lexicon)}.`,
			unreachable: (now: Categorical, goal: Categorical, lexicon: Lexicon = null) =>
				`Da ${quoted(now, lexicon)} non si può più arrivare alla conclusione originale, ${quoted(goal, lexicon)}. Annulla qualche passo o ricomincia.`
		},
		/** The reduction is finished. */
		complete: (mood: MoodId, perfect: MoodId) =>
			`Riduzione completa: ${moodById(mood).name} si riduce a ${moodById(perfect).name}, con gli stessi termini.`,
		/**
		 * After a valid reduction that is not the traditional one (only Darapti and
		 * Bamalip allow it); the page then lists the traditional steps.
		 */
		traditional: (mood: MoodId, perfect: MoodId) =>
			`La tua riduzione è valida, anche se non è quella tradizionale. La tradizionale riduce ${moodById(mood).name} a ${moodById(perfect).name} con questi passi:`,
		/** After «Vedi la soluzione». */
		solutionShown: 'Si mostra la soluzione: ripercorrine i passi.'
	},

	/** The hint for each kind of next operation (`hint` in reduction.ts). */
	hints: {
		convert: (t: Target, k: ConversionKind) => `Suggerimento: ${convertImperative(t, k)}.`,
		transpose: 'Suggerimento: trasponi le premesse.',
		conclude: 'Suggerimento: le premesse sono già nella prima figura.',
		check: 'Suggerimento: hai già la conclusione originale. Verifica la riduzione.',
		deadEnd:
			'Suggerimento: da qui non si può più arrivare alla conclusione originale. Annulla qualche passo o ricomincia.'
	},

	/** The letters of the name (notes 4.3 §4 and the box of 4.5 §2). */
	letters: {
		heading: 'Le lettere del nome',
		optional:
			'Le lettere del nome sono un aiuto facoltativo: indicano come ridurre il modo, ma lo si può ridurre anche senza di esse.',
		/** Screen-reader text of the spelled name. */
		spelled: (mood: MoodId) => `Le lettere di ${moodById(mood).name}`,
		/** What each letter says, as a line of the list next to the letter. */
		lines: {
			perfectSelf: "l'iniziale di un modo perfetto: non c'è nulla da ridurre",
			perfect: (mood: MoodId) => `il modo perfetto a cui si riduce: ${moodById(mood).name}`,
			species: (of: Target, species: Species) =>
				`${the[of]}: ${species}, ${cuadro.species[species].name}`,
			convert: (target: Target, kind: ConversionKind) =>
				`${target === 'conclusion' ? 'riconvertire' : 'convertire'} ${conversionAdverbs[kind]} ${the[target]}`,
			transpose: 'trasporre le premesse (mutare)',
			absurdum: 'è possibile solo la riduzione ad absurdum'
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

// ----- D. riduzione ad absurdum -------------------------------------------------------

/**
 * Why a proposition over the terms of the conclusion, other than its
 * contradictory, does not suppose the conclusion false. Uses the vocabulary of
 * the square (notes 3.5).
 */
function notTheSupposition(chosen: Categorical, conclusion: Categorical, lexicon: Lexicon): string {
	if (chosen.species === conclusion.species) {
		return `${quoted(chosen, lexicon)} è la conclusione stessa. Supporla falsa è prendere la sua contraddittoria.`;
	}
	const relation = relationBetween(chosen.species, conclusion.species);
	const name = cuadro.relationOf(chosen.species, conclusion.species);
	const lead = `${quoted(chosen, lexicon)} è la ${name} della conclusione`;
	const take = 'Bisogna prendere la contraddittoria della conclusione.';
	switch (relation) {
		case 'contradictory':
			throw new Error('The contradictory is the right answer');
		case 'contrary':
			return `${lead}: possono essere false tutte e due insieme, quindi supporla dice più che negare la conclusione. ${take}`;
		case 'subcontrary':
			return `${lead}: possono essere vere tutte e due insieme, quindi supporla non nega la conclusione. ${take}`;
		case 'subalternation':
			return subalternRole(chosen.species) === 'subalternant'
				? `${lead}: se fosse vera, lo sarebbe anche la conclusione. ${take}`
				: `${lead}: possono essere vere tutte e due insieme, quindi supporla non nega la conclusione. ${take}`;
		default: {
			const unreachable: never = relation;
			return unreachable;
		}
	}
}

const absurdum = {
	title: 'Riduzione ad absurdum',
	instructions:
		'Baroco e Bocardo si riducono solo ad absurdum. Supponi falsa la conclusione e mostra che, con le premesse concesse, ciò porta a una contraddizione.',

	/** The four steps, as named in the stepper. */
	stepNames: [
		'Negare la conclusione',
		'La premessa che si confuta',
		'Formare il Barbara',
		'La contraddizione'
	] as const,
	/** «Passo 2». */
	step: (n: number) => `Passo ${n}`,
	/** Screen-reader text of the stepper: «Passo 2 di 4: La premessa che si confuta». */
	stepOf: (n: number, total: number, name: string) => `Passo ${n} di ${total}: ${name}`,
	/** Screen-reader state of a step already done. */
	stepDone: 'fatto',

	/** Tags of the rows. */
	tags: {
		granted: 'concessa',
		refuted: 'si confuta',
		supposedFalse: 'si suppone falsa',
		grantedPremise: 'premessa concessa',
		supposition: 'contraddittoria della conclusione'
	},
	newSyllogism: 'Nuovo sillogismo',
	contradicts: 'contraddice',
	/** Labels of the two premises as answers. */
	premises: { major: 'La maggiore', minor: 'La minore' } satisfies Record<Premise, string>,

	/** Step 1: the contradictory of the conclusion, among the four species over its terms. */
	negate: {
		prompt: (conclusion: Categorical, lexicon: Lexicon = null) =>
			`Supponi che la conclusione ${quoted(conclusion, lexicon)} sia falsa. Quale proposizione devi allora prendere come vera?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Corretto: ${quoted(a.supposition, lexicon)} è la contraddittoria della conclusione. Se la conclusione è falsa, la sua contraddittoria è vera.`,
		wrong: (chosen: Categorical, a: Absurdum, lexicon: Lexicon = null) =>
			notTheSupposition(chosen, a.original.conclusion, lexicon)
	},

	/** Step 2: the premise that will be refuted. */
	refute: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.supposition, lexicon)} si combinerà con una delle premesse, che si conserva, per confutare l'altra. Quale premessa si confuta?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Corretto: si confuta ${the[a.refuted]}, la premessa in O. La sua contraddittoria, ${quoted(contradictoryOf(a.original[a.refuted]), lexicon)}, è una A, e sarà la conclusione del Barbara.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) => {
			const contradictory = contradictoryOf(a.original[chosen]);
			return `La contraddittoria ${ofThe[chosen]}, ${quoted(contradictory, lexicon)}, è una ${contradictory.species}, e in un Barbara tutto è in A. Si confuta la premessa in O.`;
		}
	},

	/** Step 3: the premise kept and the supposition as major and minor of the Barbara. */
	place: {
		prompt:
			'Forma il Barbara con la premessa concessa e la contraddittoria della conclusione. Quale delle due fa da maggiore?',
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Corretto: ${quoted(a.syllogism.major, lexicon)} fa da maggiore e ${quoted(a.syllogism.minor, lexicon)} da minore. Il medio, ${termName(a.middle, lexicon)}, resta sub-prae.`,
		/** The truco of notes 4.5 §5: the roles are read off the conclusion to be reached. */
		wrong: (a: Absurdum, lexicon: Lexicon = null) =>
			`Così il medio, ${termName(a.middle, lexicon)}, non resta sub-prae. Il Barbara deve concludere ${quoted(a.syllogism.conclusion, lexicon)}: il suo predicato, ${termName(a.syllogism.conclusion.predicate, lexicon)}, è il termine maggiore, e fa da maggiore la premessa che lo contiene.`
	},

	/** Step 4: the premise the conclusion of the Barbara contradicts. */
	contradiction: {
		prompt: (a: Absurdum, lexicon: Lexicon = null) =>
			`Il Barbara conclude ${quoted(a.syllogism.conclusion, lexicon)}. Quale premessa concessa contraddice?`,
		right: (a: Absurdum, lexicon: Lexicon = null) =>
			`Corretto: ${quoted(a.syllogism.conclusion, lexicon)} è la contraddittoria ${ofThe[a.refuted]}, ${quoted(a.original[a.refuted], lexicon)}.`,
		wrong: (chosen: Premise, a: Absurdum, lexicon: Lexicon = null) =>
			`${quoted(a.syllogism.conclusion, lexicon)} non contraddice ${the[chosen]}, ${quoted(a.original[chosen], lexicon)}: non hanno gli stessi termini. Due contraddittorie hanno gli stessi termini e differiscono insieme per qualità e per quantità.`
	},

	/** The closing, under the two propositions that clash. */
	absurd: 'Assurdo',
	closing: (a: Absurdum, lexicon: Lexicon = null) =>
		`Assurdo: ${the[a.refuted]} era stata concessa come vera, e il Barbara conclude la sua contraddittoria. Dunque la conclusione ${quoted(a.original.conclusion, lexicon)} non poteva essere falsa.`,
	/** Why these two moods have no direct reduction (notes 4.5 §4). */
	noDirect: (mood: Mood, a: Absurdum) =>
		`${mood.name} non si riduce direttamente: ${the[a.refuted]} è in O, e la O non si converte, quindi il medio non può essere portato sub-prae.`,
	complete: (mood: MoodId) =>
		`Riduzione completa: la validità di ${moodById(mood).name} risulta provata ad absurdum, mediante un Barbara.`,
	next: shared.next,
	restart: shared.restart
};

// ----- E. i modi ----------------------------------------------------------------------

const modos = {
	title: 'I modi',
	intro:
		'I diciannove modi legittimi, per figura, con la riduzione di ogni modo imperfetto. È una tabella di consultazione: non si chiede di memorizzare i nomi, ma di saper ridurre.',
	/** One line under each figure heading (referencia-19-modos.md). */
	schemes: {
		1: 'Il medio è soggetto nella maggiore e predicato nella minore. Sono i modi perfetti.',
		2: 'Il medio è predicato in entrambe le premesse. La conclusione è sempre negativa.',
		3: 'Il medio è soggetto in entrambe le premesse. La conclusione è sempre particolare.',
		4: 'Il medio è predicato nella maggiore e soggetto nella minore: è la prima figura invertita.'
	} satisfies Record<Figure, string>,
	/** Heading of a figure: «Seconda figura (prae-prae)». */
	figureHeading: (f: Figure) => `${shared.figureNames[f]} (${middlePlaces[f]})`,
	/** Accessible name of the list of the moods. */
	listLabel: 'I diciannove modi',
	/** Next to the name of a mood: «vocali A-E-E». */
	vowels: (mood: Mood) => `vocali ${mood.vowels.join('-')}`,
	perfect: 'Modo perfetto',
	perfectNote: "È un modo perfetto: non c'è nulla da ridurre.",
	/** Heading of the steps of a direct reduction. */
	reductionHeading: 'Riduzione',
	/** Before the steps of a direct reduction (reuse `directa.steps` for each step). */
	reducesTo: (mood: MoodId, perfect: MoodId) =>
		`${moodById(mood).name} si riduce a ${moodById(perfect).name}.`,
	/** Over the first-figure syllogism a direct reduction arrives at. */
	reduced: 'Sillogismo ridotto',
	absurdumOnly: 'Solo ad absurdum',
	/** Baroco and Bocardo, in one sentence. */
	absurdumSummary: (a: Absurdum, lexicon: Lexicon = null) =>
		`Si suppone falsa la conclusione: ${quoted(a.supposition, lexicon)}. Con ${the[a.kept]} forma un Barbara che conclude ${quoted(a.syllogism.conclusion, lexicon)}, la contraddittoria ${ofThe[a.refuted]}.`,
	/** The consonants (notes 4.5 §2, box). */
	consonants: {
		heading: 'Le consonanti',
		optional: directa.letters.optional,
		initial: "L'iniziale (B, C, D, F) indica il modo perfetto a cui si riduce.",
		s: 's: convertire semplicemente la proposizione della vocale precedente.',
		p: 'p: convertirla per accidens.',
		m: 'm: trasporre le premesse (mutare).',
		c: "c, fuori dall'iniziale: è possibile solo la riduzione ad absurdum."
	},
	/** Said to a screen reader when a mood is chosen: what the page now shows of it. */
	announce: (mood: Mood, traditional: Traditional): string => {
		switch (traditional.kind) {
			case 'perfect':
				return `${mood.name}: modo perfetto.`;
			case 'direct':
				return `${mood.name} si riduce a ${moodById(traditional.reduction.perfect).name}.`;
			case 'absurdum':
				return `${mood.name}: solo ad absurdum.`;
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
