import { describe, expect, it } from 'vitest';
import { exerciseFor, settingsFor } from '../../logic/exercises/resolucion';
import {
	CONDITIONS,
	PAIRS,
	diagnose,
	pairById,
	resolvePair,
	type Answer,
	type PremisePair,
	type Resolution,
	type Verdict
} from '../../logic/resolution';
import { categorical, type Categorical } from '../../logic/syllogism';
import { holds, type TermTriple } from '../../logic/triples';
import { describeResolucionWording } from '../testing/bank';
import { ANSWERS, resolucionTexts, stringsIn } from '../testing/texts';
import { english as bundle } from './index';
import {
	conditionDetail,
	guidedClosing,
	hintTexts,
	marks,
	questionsFor,
	resolucion,
	solutionSteps,
	verdictText
} from './resolucion';
import { parts, quoted, type Lexicon } from './silogismo';
import { ternas } from './ternas';

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, `${where}: double space`).not.toMatch(/\s{2,}/);
	expect(text, where).not.toMatch(/undefined|null|NaN|\[object/);
	expect(text, `${where}: space before punctuation`).not.toMatch(/\s[.,;:!?)”]/);
	expect(text, `${where}: doubled punctuation`).not.toMatch(/[.,;:][.,;:]/);
	// English says distributed where the Spanish says «tomado universalmente».
	expect(text, `${where}: taken universally`).not.toMatch(/taken (universally|particularly)/i);
	expect(text, `${where}: straight or Spanish quotation marks`).not.toMatch(/["«»]/);
	// Quotation marks open and close in turn, never nested.
	let open = false;
	for (const char of text) {
		if (char === '“') {
			expect(open, `${where}: nested quotation marks`).toBe(false);
			open = true;
		} else if (char === '”') {
			expect(open, `${where}: unopened quotation mark`).toBe(true);
			open = false;
		}
	}
	expect(open, `${where}: unclosed quotation mark`).toBe(false);
	// The terms stand alone as words: never glued to a letter or a hyphen before them,
	// and never with a suffix after them («S's»).
	expect(text, `${where}: glued term`).not.toMatch(/[\p{L}\-–][SMP](?!\p{L})/u);
	expect(text, `${where}: term with a suffix`).not.toMatch(/(?<!\p{L})[SMP]['’]/u);
}

/** A message: clean, with a capital (or “) first and final punctuation last. */
function expectSentence(text: string, where: string) {
	expectClean(text, where);
	expect(text, `${where}: capital initial`).toMatch(/^[“\p{Lu}]/u);
	expect(text, `${where}: final punctuation`).toMatch(/[.?!]$/);
}

const describeAnswer = (answer: Answer, lexicon: Lexicon) =>
	answer.kind === 'none' ? `none (${answer.reason})` : quoted(answer.proposition, lexicon);

/**
 * The settings a pair is rendered with: one where the conclusion that tempts
 * is true and one where it is false, when the bank has them, and at least two.
 */
function lexiconsFor(pair: PremisePair): TermTriple[] {
	const r = resolvePair(pair);
	const settings = settingsFor(pair, ternas);
	const chosen = [
		settings.find((s) => holds(r.tempting, s.triple)),
		settings.find((s) => !holds(r.tempting, s.triple)),
		settings[0],
		settings[1]
	].filter((s) => s !== undefined);
	const unique = [...new Set(chosen)];
	return unique.slice(0, Math.max(2, unique.length)).map((s) => exerciseFor(pair, s).triple);
}

const REVERSED = ['AE-1', 'IE-1', 'IE-2', 'OA-2', 'AE-3', 'AO-3', 'IE-3', 'IE-4'];

const opening = (p: Categorical, lexicon: Lexicon) => `“${parts(p, lexicon).quantifier}…”`;

const questionOf = (r: Resolution, lexicon: Lexicon, id: string) => {
	const q = questionsFor(r, lexicon).find((question) => question.id === id);
	if (q === undefined) throw new Error(`No question ${id}`);
	return q;
};

const AMPLIFIES_MINOR =
	'would distribute the minor term, which is undistributed in its premise, and that is the illicit minor (law 2)';
const MINOR_AVOIDED = 'The illicit minor is avoided simply by following step 4.';

describe('the static strings', () => {
	it('are clean, and the sentences are sentences', () => {
		for (const [path, text] of stringsIn(resolucion)) expectClean(text, path);
		const { algoritmo, guiada, resolver } = resolucion;
		// The shell's sentences of this tool are another file's, and are not asserted here.
		const sentences = [
			guiada.lead,
			resolver.lead,
			resolver.builder.nonCanonical,
			resolver.builder.idle,
			resolver.builder.solutionShown,
			algoritmo.lead,
			algoritmo.taking.intro,
			algoritmo.explorer.intro,
			...algoritmo.steps.map((s) => s.body),
			...Object.values(algoritmo.conditions.explanation),
			...algoritmo.tips.items
		];
		for (const text of sentences) expectSentence(text, text);
		for (const n of [1, 2, 3, 4]) expectClean(resolucion.shared.stepEyebrow(n), `eyebrow ${n}`);
		expect(resolucion.shared.stepEyebrow(2)).toBe('Step 2 of 4');
		for (const [path, text] of stringsIn(marks)) expectClean(text, path);
	});

	it('gives the reference page four steps, four ways a term stands and the guard', () => {
		const { algoritmo } = resolucion;
		expect(algoritmo.steps).toHaveLength(4);
		expect(algoritmo.taking.rows).toHaveLength(4);
		expect(algoritmo.tips.items.join(' ')).toMatch(/Camestres, Camenes, and Baroco/);
		for (const id of CONDITIONS) {
			expect(algoritmo.conditions.explanation[id], id).toMatch(/\(law \d\)/);
		}
		expect(bundle.shell.resolucionModes.map((m) => m.route)).toEqual([
			'resolucion/guiada',
			'resolucion/resolver',
			'resolucion/algoritmo'
		]);
	});

	it('uses the words of the glossary', () => {
		const { shared } = resolucion;
		expect(shared.conditions.labels.extremes).toBe(
			'No term distributed in the conclusion unless it is distributed in its premise'
		);
		expect(shared.card.none).toBe('No conclusion follows');
		expect([shared.conditions.met, shared.conditions.failed, shared.conditions.pending]).toEqual([
			'met',
			'fails',
			'to be checked'
		]);
		expect([marks.universal.short, marks.particular.short]).toEqual(['dist.', 'undist.']);
	});
});

describe('the messages of the sixty-four pairs', () => {
	it.each(PAIRS.map((pair) => pair.id))('%s reads cleanly, abstract and concrete', (id) => {
		const pair = pairById(id);
		const lexicons = lexiconsFor(pair);
		expect(lexicons.length, id).toBeGreaterThanOrEqual(2);
		for (const lexicon of [null, ...lexicons]) {
			for (const { where, text } of resolucionTexts(bundle, pair, lexicon))
				expectSentence(text, where);
			for (const q of questionsFor(resolvePair(pair), lexicon)) {
				for (const option of q.options) expectClean(option.label, `${id} ${q.id} option`);
				expect(
					q.options.map((o) => o.id),
					`${id} ${q.id}`
				).toContain(q.answer);
			}
		}
	});

	it('says of a sterile conclusion, somewhere, that it is false and that, though true, it does not follow', () => {
		const texts = PAIRS.flatMap((pair) =>
			lexiconsFor(pair).map((lexicon) => guidedClosing(resolvePair(pair), lexicon))
		);
		expect(texts.some((t) => t.includes('which is, moreover, false'))).toBe(true);
		expect(texts.some((t) => t.includes('though it is true'))).toBe(true);
	});

	it('reaches every verdict of the engine', () => {
		const kinds = new Set<string>();
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			for (const answer of ANSWERS) {
				const verdict = diagnose(answer, r);
				kinds.add(verdict.kind);
				if (verdict.kind === 'extremes-reversed') kinds.add(`follows:${verdict.follows}`);
			}
		}
		expect([...kinds].sort()).toEqual(
			[
				'correct',
				'middle-in-conclusion',
				'extremes-reversed',
				'wrong-quality',
				'weakened',
				'minor-amplified',
				'missed-conclusion',
				'sterile',
				'reversed-follows',
				'wrong-reason',
				'follows:no',
				'follows:equivalent',
				'follows:weaker',
				'follows:stronger'
			].sort()
		);
	});

	it('calls an equivalent answer the simple converse, and a weaker one the converse per accidens', () => {
		const weakerOf = { A: 'I', E: 'O' } as const;
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			const { conclusion } = r;
			if (conclusion === null) continue;
			for (const answer of ANSWERS) {
				const verdict: Verdict = diagnose(answer, r);
				if (verdict.kind !== 'extremes-reversed' || answer.kind !== 'conclusion') continue;
				const given = answer.proposition;
				const text = verdictText(verdict, answer, r, null);
				const swapped =
					given.subject === conclusion.predicate && given.predicate === conclusion.subject;
				if (verdict.follows === 'equivalent') {
					expect(swapped && given.species === conclusion.species, pair.id).toBe(true);
					expect(text).toContain('converted simply');
				}
				if (verdict.follows === 'weaker') {
					const species = conclusion.species === 'A' || conclusion.species === 'E';
					expect(swapped && species, pair.id).toBe(true);
					if (conclusion.species === 'A' || conclusion.species === 'E') {
						expect(given.species, pair.id).toBe(weakerOf[conclusion.species]);
					}
					expect(text).toContain('converted per accidens');
				}
				if (verdict.follows === 'stronger') expect(r.mood?.name).toBe('Bamalip');
			}
		}
	});

	it('asks the questions in order, and stops at the first condition that fails', () => {
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			const ids = questionsFor(r, null).map((q) => q.id);
			const expected = ['middle', 'subject', 'negatives'];
			const c = r.conditions;
			if (c.negatives.met) expected.push('particulars');
			if (c.negatives.met && c.particulars.met) expected.push('middleTaken');
			if (c.negatives.met && c.particulars.met && c.middle.met) {
				if (c.extremes.needed) expected.push('extremes');
				if (c.extremes.met) expected.push('quality', 'quantity');
			}
			expect(ids, pair.id).toEqual(expected);
			const steps = questionsFor(r, null).map((q) => q.step);
			expect([...steps].sort(), pair.id).toEqual(steps);
			const last = questionsFor(r, null).at(-1);
			if (r.conclusion === null) {
				expect(last?.right, pair.id).toMatch(/No conclusion follows\.$/);
			} else {
				expect(
					questionsFor(r, null).find((q) => /There is a conclusion\.$/.test(q.right)),
					pair.id
				).toBeDefined();
			}
		}
	});

	it('gives four solution steps where there is a conclusion and two where there is none', () => {
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			const steps = solutionSteps(r, null);
			expect(steps.length, pair.id).toBe(r.conclusion === null ? 2 : 4);
			expect(steps[0]).toMatch(/^The terms\. /);
			expect(steps[1]).toMatch(/^Is there a conclusion\? /);
			if (r.conclusion !== null && r.mood !== null) {
				expect(steps[2]).toMatch(/^The quality\. /);
				expect(steps[3]).toMatch(/^The quantity\. /);
				expect(steps[3]).toContain(quoted(r.conclusion));
				expect(steps[3]).toMatch(
					new RegExp(`It is ${r.mood.name}, in the \\p{L}+ figure\\.$`, 'u')
				);
			}
		}
	});
});

describe('the rule on the extremes', () => {
	it('shows in AE-1 the opening of the major and that P is its predicate', () => {
		const pair = pairById('AE-1');
		const r = resolvePair(pair);
		for (const lexicon of [null, ...lexiconsFor(pair)]) {
			const q = questionOf(r, lexicon, 'extremes');
			for (const text of [q.right, q.wrong('universal'), conditionDetail('extremes', r, lexicon)]) {
				expect(text).toContain(opening(r.major, lexicon));
				expect(text).toContain('predicate');
			}
		}
	});

	it('shows in IE-2 the quantifier of the major', () => {
		const pair = pairById('IE-2');
		const r = resolvePair(pair);
		for (const lexicon of [null, ...lexiconsFor(pair)]) {
			const q = questionOf(r, lexicon, 'extremes');
			for (const text of [q.right, q.wrong('universal'), conditionDetail('extremes', r, lexicon)]) {
				expect(text).toContain(opening(r.major, lexicon));
			}
		}
	});

	it.each(['AE-2', 'AE-4', 'AO-2'])(
		'%s concludes, and the condition is met though the major is affirmative',
		(id) => {
			const pair = pairById(id);
			const r = resolvePair(pair);
			expect(r.conclusion).not.toBeNull();
			for (const lexicon of [null, ...lexiconsFor(pair)]) {
				const text = conditionDetail('extremes', r, lexicon);
				expect(text).toContain('may distribute it as well, since the major does');
				expect(text).toContain('The major is affirmative, but');
				expect(text).not.toMatch(/illicit major/);
				expect(text).toContain(MINOR_AVOIDED);
			}
		}
	);

	it('says in Darapti why a universal conclusion would commit the illicit minor', () => {
		const pair = pairById('AA-3');
		const r = resolvePair(pair);
		for (const lexicon of [null, ...lexiconsFor(pair)]) {
			const answer: Answer = { kind: 'conclusion', proposition: categorical('A', 'S', 'P') };
			const verdict = diagnose(answer, r);
			expect(verdict.kind).toBe('minor-amplified');
			const text = verdictText(verdict, answer, r, lexicon);
			expect(text).toContain('predicate');
			expect(text).toContain(opening(r.minor, lexicon));
			expect(text).toContain(AMPLIFIES_MINOR);
		}
	});

	it('names the illicit minor on the reference page, and says each time how it is avoided', () => {
		const named = stringsIn(resolucion).filter(([, text]) => /illicit minor/.test(text));
		expect(named.map(([path]) => path)).toHaveLength(2);
		for (const [path, text] of named) {
			expect(text, path).toContain('is avoided simply by following step 4');
		}
	});

	it('names the illicit minor in the messages only where the minor term is undistributed', () => {
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			for (const { where, text } of resolucionTexts(bundle, pair, null)) {
				if (!/illicit minor/.test(text)) continue;
				const avoided = text.includes(MINOR_AVOIDED);
				const amplified = text.includes(AMPLIFIES_MINOR);
				expect(avoided || amplified, where).toBe(true);
				if (amplified) expect(r.quantity.taken, where).toBe('particular');
			}
		}
	});
});

describe('the eight pairs that conclude in the other order', () => {
	it('are the eight of the digest', () => {
		expect(PAIRS.filter((pair) => resolvePair(pair).reversed !== null).map((p) => p.id)).toEqual(
			REVERSED
		);
	});

	it.each(REVERSED)(
		'%s is never said to give nothing, and its closing names what it gives',
		(id) => {
			const pair = pairById(id);
			const r = resolvePair(pair);
			if (r.reversed === null) throw new Error('not reversed');
			for (const lexicon of [null, ...lexiconsFor(pair)]) {
				for (const { where, text } of resolucionTexts(bundle, pair, lexicon)) {
					expect(text, where).not.toMatch(/nothing follows|none follows|not even|sterile/i);
				}
				const closing = guidedClosing(r, lexicon);
				expect(closing).toContain(quoted(r.reversed.conclusion, lexicon));
				expect(closing).toContain(r.reversed.mood.name);
				const correct = verdictText(
					{ kind: 'correct' },
					{ kind: 'none', reason: 'extremes' },
					r,
					lexicon
				);
				expect(correct).toContain(quoted(r.reversed.conclusion, lexicon));
			}
		}
	);
});

describe('the abstract wording', () => {
	/** What may stand in quotation marks with S, M, and P: propositions, openings and the copula. */
	const ABSTRACT_QUOTE =
		/^(?:(?:All|No|Some)(?: [SMP] are(?: not)? [SMP]| [SMP]…|…)?|are(?: not)?|not|(?:All|No)… are not)$/;

	const abstractTexts = () => [
		...PAIRS.flatMap((pair) => resolucionTexts(bundle, pair, null).map((r) => r.text)),
		...stringsIn(resolucion).map(([, text]) => text)
	];

	it('quotes only propositions over S, M, and P, their openings and the copula', () => {
		for (const text of abstractTexts()) {
			for (const [, inside] of text.matchAll(/“([^”]*)”/g)) {
				expect(inside, text).toMatch(ABSTRACT_QUOTE);
			}
		}
	});

	it('writes no lone capital S, M or P on the reference page but for a term', () => {
		// Each lone capital among S, M, P must be a term: never an abbreviation.
		for (const [path, text] of stringsIn(resolucion.algoritmo)) {
			expect(text, path).not.toMatch(/(?<!\p{L})[SMP]\./u);
		}
	});

	it('never lets the article “A” or the pronoun “I” be read as a species', () => {
		// What the reference page shows: its own strings and the messages over S, M, and P.
		const texts = [
			...PAIRS.flatMap((pair) => resolucionTexts(bundle, pair, null).map((r) => r.text)),
			...stringsIn(resolucion.algoritmo).map(([, text]) => text)
		];
		for (const text of texts) {
			expect(text, text).not.toMatch(/(?<!\p{L})[AI] (?!·)\p{Ll}/u);
		}
	});
});

describe('the fixed wording and the triples', () => {
	describeResolucionWording(bundle);
});

// ----- for review: `npx vitest run src/lib/content/en/resolucion.test.ts --silent=false` -----

const log = (title: string, lines: string[]) =>
	console.log(`\n=== ${title} ===\n${lines.map((l) => `  ${l}`).join('\n')}\n`);

/** Every message of a pair, grouped for a reader. */
function reviewOf(pair: PremisePair, lexicon: Lexicon): string[] {
	const r = resolvePair(pair);
	const lines = [`${quoted(r.major, lexicon)} · ${quoted(r.minor, lexicon)}`, ''];
	for (const q of questionsFor(r, lexicon)) {
		lines.push(`[${q.id}] ${q.text}`);
		lines.push(`  right (${q.answer}): ${q.right}`);
		for (const option of q.options) {
			if (option.id !== q.answer) lines.push(`  wrong (${option.id}): ${q.wrong(option.id)}`);
		}
	}
	lines.push('', `closing: ${guidedClosing(r, lexicon)}`, '');
	for (const id of CONDITIONS) lines.push(`condition ${id}: ${conditionDetail(id, r, lexicon)}`);
	lines.push('');
	hintTexts(r, lexicon).forEach((text, i) => lines.push(`hint ${i + 1}: ${text}`));
	lines.push('');
	solutionSteps(r, lexicon).forEach((text) => lines.push(`solution: ${text}`));
	lines.push('');
	const seen = new Set<string>();
	for (const answer of ANSWERS) {
		const verdict = diagnose(answer, r);
		const text = verdictText(verdict, answer, r, lexicon);
		const key = `${verdict.kind} ${text}`;
		if (seen.has(key)) continue;
		seen.add(key);
		lines.push(`verdict ${verdict.kind} for ${describeAnswer(answer, lexicon)}: ${text}`);
	}
	return lines;
}

describe('for review', () => {
	it('prints the static strings', () => {
		const lines = [
			...stringsIn(resolucion).map(([path, text]) => `resolucion${path}: ${text}`),
			...stringsIn(marks).map(([path, text]) => `marks${path}: ${text}`),
			...stringsIn(bundle.shell.resolucion).map(
				([path, text]) => `shell.resolucion${path}: ${text}`
			),
			...stringsIn(bundle.shell.resolucionModes).map(
				([path, text]) => `resolucionModes${path}: ${text}`
			)
		];
		log('Static strings', lines);
		expect(lines.length).toBeGreaterThan(0);
	});

	it('prints every message of every pair, with nouns and with S, M, and P', () => {
		for (const pair of PAIRS) {
			const [lexicon] = lexiconsFor(pair);
			log(`${pair.id} with ${lexicon.id}`, reviewOf(pair, lexicon));
			log(`${pair.id} with S, M, and P`, reviewOf(pair, null));
		}
		expect(PAIRS.length).toBe(64);
	});
});
