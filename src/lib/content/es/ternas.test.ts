import { describe, expect, it } from 'vitest';
import { absurdumOf } from '../../logic/absurdum';
import { CONVERSION_KINDS } from '../../logic/conversion';
import { triplesFor } from '../../logic/exercises/reduccion';
import { SPECIES } from '../../logic/proposition';
import {
	applyOperation,
	checkComplete,
	decodeName,
	hint,
	isComplete,
	operationsOf,
	startBoard,
	traditionalReduction,
	type Board,
	type Operation
} from '../../logic/reduction';
import { categorical, FIGURES, MOODS, syllogismOf, TERMS, type Mood } from '../../logic/syllogism';
import { consistent, suits, type Noun } from '../../logic/triples';
import type { SpanishTriple } from './grammar';
import {
	completionText,
	hintText,
	letterText,
	operationFeedback,
	quoted,
	reduccion,
	stepLabel,
	type Lexicon
} from './reduccion';
import { ternas } from './ternas';

const { shared, directa, absurdum, modos } = reduccion;

const formsOf = (n: Noun) => [n.sg, n.pl];
const nounsOf = (t: SpanishTriple) => TERMS.map((id) => t.terms[id]);

/** «animal-marino-ballena-pez»: the singulars S-M-P, kebab case, no accents. */
const idOf = (t: SpanishTriple) =>
	nounsOf(t)
		.map((n) => n.sg)
		.join(' ')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/ /g, '-');

/** A form as a whole word or phrase, case-insensitively. */
const asWord = (form: string) =>
	new RegExp(`(?<!\\p{L})${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'iu');

/** Every string reachable in a value, skipping functions. */
function stringsIn(value: unknown): string[] {
	if (typeof value === 'string') return [value];
	if (Array.isArray(value)) return value.flatMap(stringsIn);
	if (value !== null && typeof value === 'object') return Object.values(value).flatMap(stringsIn);
	return [];
}

const ALL_OPERATIONS: readonly Operation[] = [
	...(['major', 'minor', 'conclusion'] as const).flatMap((target) =>
		CONVERSION_KINDS.map((kind): Operation => ({ type: 'convert', target, kind }))
	),
	{ type: 'transpose' },
	{ type: 'conclude' }
];

/**
 * Every text of the tool for a mood, written with a lexicon: the board, its
 * operations and checks along the traditional reduction, the four steps ad
 * absurdum, and the rows, legend, letters and summary of the mood.
 */
function textsOf(mood: Mood, lexicon: Lexicon): string[] {
	const out: string[] = [];
	const syllogism = syllogismOf(mood);
	const goal = syllogism.conclusion;
	for (const role of ['major', 'minor', 'conclusion'] as const) {
		out.push(shared.rowLabel(role, syllogism[role], true, lexicon));
		out.push(shared.rowLabel('reconverted', syllogism[role], false, lexicon));
	}
	for (const { meaning } of decodeName(mood)) {
		if (meaning !== null) out.push(letterText(meaning, mood));
	}
	const traditional = traditionalReduction(mood);
	out.push(modos.announce(mood, traditional));
	if (traditional.kind === 'direct') {
		const { reduction } = traditional;
		out.push(modos.reducesTo(mood.id, reduction.perfect));
		out.push(directa.feedback.traditional(mood.id, reduction.perfect));
		let board: Board = startBoard(syllogism);
		const boards = [board];
		for (const operation of operationsOf(reduction)) {
			out.push(stepLabel(operation, reduction.perfect));
			const result = applyOperation(board, operation);
			if (!result.ok) throw new Error('refused');
			board = result.board;
			boards.push(board);
		}
		for (const b of boards) {
			out.push(hintText(hint(b, goal), isComplete(b, goal)));
			out.push(completionText(checkComplete(b, goal), mood, b, goal, lexicon));
			for (const operation of ALL_OPERATIONS) {
				const result = applyOperation(b, operation);
				out.push(operationFeedback(b, operation, result, goal, lexicon).text);
				if (result.ok) {
					const after = result.board;
					out.push(hintText(hint(after, goal), isComplete(after, goal)));
					if (after.conclusion !== null) {
						out.push(completionText(checkComplete(after, goal), mood, after, goal, lexicon));
					}
				}
			}
		}
	}
	const a = absurdumOf(syllogism);
	if (traditional.kind === 'absurdum' && a !== null) {
		const c = a.original.conclusion;
		out.push(absurdum.negate.prompt(c, lexicon), absurdum.negate.right(a, lexicon));
		for (const species of SPECIES) {
			if (species !== a.supposition.species) {
				out.push(absurdum.negate.wrong(categorical(species, c.subject, c.predicate), a, lexicon));
			}
		}
		out.push(
			absurdum.refute.prompt(a, lexicon),
			absurdum.refute.right(a, lexicon),
			absurdum.refute.wrong(a.kept, a, lexicon),
			absurdum.place.right(a, lexicon),
			absurdum.place.wrong(a, lexicon),
			absurdum.contradiction.prompt(a, lexicon),
			absurdum.contradiction.right(a, lexicon),
			absurdum.contradiction.wrong(a.kept, a, lexicon),
			absurdum.closing(a, lexicon),
			absurdum.noDirect(mood, a),
			absurdum.complete(mood.id),
			modos.absurdumSummary(a, lexicon)
		);
	}
	return out;
}

/** Every text of the tool, fixed or rendered, with a lexicon. */
function everyText(lexicon: Lexicon): string[] {
	const out = stringsIn(reduccion);
	for (const t of TERMS) {
		out.push(shared.termLabel(t, lexicon));
		const { term, role } = shared.legendEntry(t, lexicon);
		out.push(term, role);
	}
	for (const f of FIGURES) out.push(shared.figure(f), modos.figureHeading(f));
	for (const kind of CONVERSION_KINDS) out.push(shared.reconversionArrow(kind));
	for (const total of [13, 2]) {
		for (let done = 0; done < total; done++) out.push(shared.termsSwitch.pending(done, total));
		out.push(shared.termsSwitch.reached(total));
	}
	out.push(
		directa.feedback.notLegitimate(['major-particular', 'minor-negative']),
		directa.feedback.deadEnd(true),
		directa.feedback.deadEnd(false)
	);
	for (const f of [2, 3, 4] as const) out.push(directa.feedback.misplaced(f));
	for (const mood of MOODS) out.push(...textsOf(mood, lexicon));
	return out;
}

/** Nonsense nouns, so that what is left of a message is its fixed wording. */
const NONSENSE: SpanishTriple = {
	id: 'nonsense',
	terms: {
		S: { sg: 'zesq', pl: 'zesqs', gender: 'f' },
		M: { sg: 'zemq', pl: 'zemqs', gender: 'm' },
		P: { sg: 'zepq', pl: 'zepqs', gender: 'm' }
	},
	extensions: { SM: 'within', MP: 'within', SP: 'within' }
};

const FORBIDDEN = ['ave', 'águila', 'alma', 'arma', 'agua', 'área', 'aula', 'hacha', 'arpa', 'asa'];

describe('ternas', () => {
	it('has ids that spell the singulars S-M-P, unique', () => {
		for (const t of ternas) {
			expect(t.id).toBe(idOf(t));
			expect(t.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
		}
		const ids = ternas.map((t) => t.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('has extensions that three terms can really have', () => {
		for (const t of ternas) expect(consistent(t.extensions), t.id).toBe(true);
	});

	it('has short, clean, distinct forms', () => {
		for (const t of ternas) {
			const forms = nounsOf(t).flatMap(formsOf);
			expect(new Set(forms).size, t.id).toBe(forms.length);
			for (const form of forms) {
				expect(form, t.id).toBe(form.trim());
				expect(form, t.id).toBe(form.toLowerCase());
				expect(form, t.id).not.toMatch(/\s{2,}/);
				expect(form.split(' ').length, form).toBeLessThanOrEqual(2);
				expect(form.length, form).toBeLessThanOrEqual(18);
			}
			// The UI finds the terms in a message by their forms: none may hide another.
			for (const form of forms) {
				for (const other of forms) {
					if (other !== form) expect(other, `${form} in ${other}`).not.toMatch(asWord(form));
				}
			}
		}
	});

	it('has no feminine noun with a stressed initial a', () => {
		for (const t of ternas) {
			for (const n of nounsOf(t)) expect(FORBIDDEN, t.id).not.toContain(n.sg);
		}
	});

	it('gives each noun one gender and one plural throughout', () => {
		const seen = new Map<string, Noun>();
		for (const n of ternas.flatMap(nounsOf)) {
			const before = seen.get(n.sg);
			if (before) expect(n, n.sg).toEqual(before);
			seen.set(n.sg, n);
		}
	});

	it('has at least four triples for every mood, and every triple suits a mood', () => {
		for (const mood of MOODS) {
			expect(triplesFor(mood, ternas).length, mood.name).toBeGreaterThanOrEqual(4);
		}
		for (const t of ternas) {
			expect(
				MOODS.some((m) => suits(syllogismOf(m), t)),
				t.id
			).toBe(true);
		}
	});

	it('uses no noun in more than three triples', () => {
		const count = new Map<string, number>();
		for (const n of ternas.flatMap(nounsOf)) count.set(n.sg, (count.get(n.sg) ?? 0) + 1);
		for (const [sg, n] of count) expect(n, sg).toBeLessThanOrEqual(3);
	});

	it('keeps every form out of the fixed wording of the tool', () => {
		const texts = everyText(NONSENSE);
		expect(texts.length).toBeGreaterThan(1000);
		const forms = new Set(ternas.flatMap(nounsOf).flatMap(formsOf));
		for (const form of forms) {
			const pattern = asWord(form);
			const hit = texts.find((text) => pattern.test(text));
			expect(hit, `«${form}» in: ${hit}`).toBeUndefined();
		}
	});
});

// ----- for review: `npx vitest run src/lib/content/ternas.test.ts --silent=false` -----

describe('for review', () => {
	it('prints the bank and a syllogism of every mood with every triple', () => {
		const lines = ternas.map((t) => {
			const nouns = nounsOf(t)
				.map((n) => `${n.sg} (${n.gender})`)
				.join(', ');
			const { SM, MP, SP } = t.extensions;
			const moods = MOODS.filter((m) => suits(syllogismOf(m), t)).map((m) => m.name);
			return `${t.id} | ${nouns} | ${SM}/${MP}/${SP} | ${moods.join(', ')}`;
		});
		console.log(`\n=== The bank (${ternas.length}) ===\n${lines.join('\n')}\n`);
		const animals = ternas.filter((t) =>
			nounsOf(t).some((n) =>
				/animal|mamífero|vertebrado|insecto|reptil|pez|herbívoro|carnívoro|pájaro|molusco/.test(
					n.sg
				)
			)
		);
		console.log(`Triples about animals: ${animals.length} of ${ternas.length}`);
		for (const mood of MOODS) {
			const s = syllogismOf(mood);
			const suited = triplesFor(mood, ternas);
			console.log(
				`\n=== ${mood.name} (${suited.length}) ===\n${suited
					.map(
						(t) => `${quoted(s.major, t)}; ${quoted(s.minor, t)}; luego ${quoted(s.conclusion, t)}.`
					)
					.join('\n')}`
			);
		}
		expect(lines.length).toBe(ternas.length);
	});
});
