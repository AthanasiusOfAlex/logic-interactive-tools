import { describe, expect, it } from 'vitest';
import { exerciseFor, settingsFor } from '../../logic/exercises/resolucion';
import { SPECIES } from '../../logic/proposition';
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
import { TERMS, categorical, type Categorical } from '../../logic/syllogism';
import { holds, type Noun, type TermTriple } from '../../logic/triples';
import { es, resolucionModes } from './shell';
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

/** Every string reachable in a value, with its path, skipping functions. */
function stringsIn(value: unknown, path = ''): [string, string][] {
	if (typeof value === 'string') return [[path, value]];
	if (Array.isArray(value)) return value.flatMap((item, i) => stringsIn(item, `${path}[${i}]`));
	if (value !== null && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, item]) => stringsIn(item, `${path}.${key}`));
	}
	return [];
}

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, `${where}: double space`).not.toMatch(/\s{2,}/);
	expect(text, where).not.toMatch(/undefined|null|NaN|\[object/);
	expect(text, `${where}: space before punctuation`).not.toMatch(/\s[.,;:!?)»]/);
	expect(text, `${where}: doubled punctuation`).not.toMatch(/[.,;:][.,;:]/);
	expect(text, `${where}: distribuido`).not.toMatch(/distribuid/i);
	expect(text, `${where}: menor ilícito`).not.toMatch(/menor ilícito/i);
	// Guillemets open and close in turn, never nested.
	let open = false;
	for (const char of text) {
		if (char === '«') {
			expect(open, `${where}: nested guillemets`).toBe(false);
			open = true;
		} else if (char === '»') {
			expect(open, `${where}: unopened guillemet`).toBe(true);
			open = false;
		}
	}
	expect(open, `${where}: unclosed guillemet`).toBe(false);
	// The terms stand alone as words: never glued to a letter or a hyphen before them.
	expect(text, `${where}: glued term`).not.toMatch(/[\p{L}\-–][SMP](?!\p{L})/u);
}

/** A message: clean, with a capital (or «, ¿, ¡) first and final punctuation last. */
function expectSentence(text: string, where: string) {
	expectClean(text, where);
	expect(text, `${where}: capital initial`).toMatch(/^[«¿¡\p{Lu}]/u);
	expect(text, `${where}: final punctuation`).toMatch(/[.?!]$/);
}

/** Every conclusion a student can build, and «none» with each reason. */
const ANSWERS: readonly Answer[] = [
	...SPECIES.flatMap((species) =>
		TERMS.flatMap((subject) =>
			TERMS.filter((predicate) => predicate !== subject).map((predicate): Answer => ({
				kind: 'conclusion',
				proposition: categorical(species, subject, predicate)
			}))
		)
	),
	...CONDITIONS.map((reason): Answer => ({ kind: 'none', reason }))
];

const describeAnswer = (answer: Answer, lexicon: Lexicon) =>
	answer.kind === 'none' ? `none (${answer.reason})` : quoted(answer.proposition, lexicon);

interface Rendered {
	where: string;
	text: string;
}

/** Every message of the tool for a pair, with a lexicon. */
function render(pair: PremisePair, lexicon: Lexicon): Rendered[] {
	const r = resolvePair(pair);
	const tag = `${pair.id} ${lexicon?.id ?? 'S-M-P'}`;
	const out: Rendered[] = [];
	for (const q of questionsFor(r, lexicon)) {
		out.push({ where: `${tag} ${q.id} text`, text: q.text });
		out.push({ where: `${tag} ${q.id} right`, text: q.right });
		for (const option of q.options) {
			if (option.id !== q.answer) {
				out.push({ where: `${tag} ${q.id} wrong ${option.id}`, text: q.wrong(option.id) });
			}
		}
	}
	out.push({ where: `${tag} closing`, text: guidedClosing(r, lexicon) });
	for (const id of CONDITIONS) {
		out.push({ where: `${tag} condition ${id}`, text: conditionDetail(id, r, lexicon) });
	}
	hintTexts(r, lexicon).forEach((text, i) => out.push({ where: `${tag} hint ${i}`, text }));
	solutionSteps(r, lexicon).forEach((text, i) => out.push({ where: `${tag} solution ${i}`, text }));
	for (const answer of ANSWERS) {
		const verdict = diagnose(answer, r);
		out.push({
			where: `${tag} verdict ${verdict.kind} for ${describeAnswer(answer, lexicon)}`,
			text: verdictText(verdict, answer, r, lexicon)
		});
	}
	return out;
}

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

const opening = (p: Categorical, lexicon: Lexicon) => `«${parts(p, lexicon).quantifier}…»`;

const questionOf = (r: Resolution, lexicon: Lexicon, id: string) => {
	const q = questionsFor(r, lexicon).find((question) => question.id === id);
	if (q === undefined) throw new Error(`No question ${id}`);
	return q;
};

describe('the static strings', () => {
	it('are clean, and the sentences are sentences', () => {
		for (const [path, text] of stringsIn(resolucion)) expectClean(text, path);
		const { algoritmo, guiada, resolver } = resolucion;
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
			...algoritmo.tips.items,
			es.resolucion.intro,
			...resolucionModes.map((m) => m.description)
		];
		for (const text of sentences) expectSentence(text, text);
		for (const n of [1, 2, 3, 4]) expectClean(resolucion.shared.stepEyebrow(n), `eyebrow ${n}`);
		expect(resolucion.shared.stepEyebrow(2)).toBe('Paso 2 de 4');
		for (const [path, text] of stringsIn(marks)) expectClean(text, path);
	});

	it('gives the consultation page four steps, four ways of taking a term and the guard', () => {
		const { algoritmo } = resolucion;
		expect(algoritmo.steps).toHaveLength(4);
		expect(algoritmo.taking.rows).toHaveLength(4);
		expect(algoritmo.tips.items.join(' ')).toMatch(/Camestres, Camenes y Baroco/);
		for (const id of CONDITIONS) {
			expect(algoritmo.conditions.explanation[id], id).toMatch(/\(ley \d\)/);
		}
		expect(resolucionModes.map((m) => m.route)).toEqual([
			'resolucion/guiada',
			'resolucion/resolver',
			'resolucion/algoritmo'
		]);
	});
});

describe('the messages of the sixty-four pairs', () => {
	it.each(PAIRS.map((pair) => pair.id))('%s reads cleanly, abstract and concrete', (id) => {
		const pair = pairById(id);
		const lexicons = lexiconsFor(pair);
		expect(lexicons.length, id).toBeGreaterThanOrEqual(2);
		for (const lexicon of [null, ...lexicons]) {
			for (const { where, text } of render(pair, lexicon)) expectSentence(text, where);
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
		expect(texts.some((t) => t.includes('que además es falso'))).toBe(true);
		expect(texts.some((t) => t.includes('aunque sea verdad'))).toBe(true);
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

	it('calls an equivalent answer the simple converse, and a weaker one the converse por accidente', () => {
		const weakerOf = { A: 'I', E: 'O' } as const;
		for (const pair of PAIRS) {
			const r = resolvePair(pair);
			const { conclusion } = r;
			if (conclusion === null) continue;
			for (const answer of ANSWERS) {
				const verdict: Verdict = diagnose(answer, r);
				if (verdict.kind !== 'extremes-reversed' || answer.kind !== 'conclusion') continue;
				const given = answer.proposition;
				const swapped =
					given.subject === conclusion.predicate && given.predicate === conclusion.subject;
				if (verdict.follows === 'equivalent') {
					expect(swapped && given.species === conclusion.species, pair.id).toBe(true);
				}
				if (verdict.follows === 'weaker') {
					const species = conclusion.species === 'A' || conclusion.species === 'E';
					expect(swapped && species, pair.id).toBe(true);
					if (conclusion.species === 'A' || conclusion.species === 'E') {
						expect(given.species, pair.id).toBe(weakerOf[conclusion.species]);
					}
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
				expect(last?.right, pair.id).toMatch(/No hay conclusión\.$/);
			} else {
				expect(
					questionsFor(r, null).find((q) => /Hay conclusión\.$/.test(q.right)),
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
			expect(steps[0]).toMatch(/^Los términos\. /);
			expect(steps[1]).toMatch(/^¿Hay conclusión\? /);
			if (r.conclusion !== null && r.mood !== null) {
				expect(steps[2]).toMatch(/^La cualidad\. /);
				expect(steps[3]).toMatch(/^La cantidad\. /);
				expect(steps[3]).toContain(quoted(r.conclusion));
				expect(steps[3]).toMatch(new RegExp(`Es ${r.mood.name}, de la \\p{L}+ figura\\.$`, 'u'));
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
				expect(text).toContain('predicado');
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
				expect(text).toContain('sin ampliarlo');
				expect(text).toContain('La mayor es afirmativa, pero');
				expect(text).not.toMatch(/ilícito/);
			}
		}
	);

	it('says in Darapti why a universal conclusion would amplify the minor term', () => {
		const pair = pairById('AA-3');
		const r = resolvePair(pair);
		for (const lexicon of [null, ...lexiconsFor(pair)]) {
			const answer: Answer = { kind: 'conclusion', proposition: categorical('A', 'S', 'P') };
			const verdict = diagnose(answer, r);
			expect(verdict.kind).toBe('minor-amplified');
			const text = verdictText(verdict, answer, r, lexicon);
			expect(text).toContain('predicado');
			expect(text).toContain(opening(r.minor, lexicon));
			expect(text).toContain('ampliaría el término menor (ley 2)');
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
				for (const { where, text } of render(pair, lexicon)) {
					expect(text, where).not.toMatch(/no se sigue (nada|ninguna)|ni siquiera|estériles/i);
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
	/** What may stand in guillemets with S, M and P: propositions, openings and the copula. */
	const ABSTRACT_QUOTE =
		/^(?:(?:Todo|Ningún|Algún)(?: [SMP](?: no)? es [SMP]| [SMP]…|…)?|no(?: es)?|(?:Todo|Ningún)… no es)$/;

	it('quotes only propositions over S, M and P, their openings and the copula', () => {
		const texts = [
			...PAIRS.flatMap((pair) => render(pair, null).map((r) => r.text)),
			...stringsIn(resolucion).map(([, text]) => text)
		];
		for (const text of texts) {
			for (const [, inside] of text.matchAll(/«([^»]*)»/g)) {
				expect(inside, text).toMatch(ABSTRACT_QUOTE);
			}
		}
	});

	it('writes no lone capital S, M or P on the consultation page but for a term', () => {
		// Each lone capital among S, M, P must be a term: never an abbreviation.
		for (const [path, text] of stringsIn(resolucion.algoritmo)) {
			expect(text, path).not.toMatch(/(?<!\p{L})[SMP]\./u);
		}
	});
});

// ----- the scan of ternas.test.ts, for this tool ------------------------------------------

const asWord = (form: string) =>
	new RegExp(`(?<!\\p{L})${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'iu');

describe('the fixed wording and the bank', () => {
	it('has no form of the bank in its fixed wording', () => {
		const texts = [
			...PAIRS.flatMap((pair) => render(pair, null).map((r) => r.text)),
			...PAIRS.flatMap((pair) =>
				questionsFor(resolvePair(pair), null).flatMap((q) => q.options.map((o) => o.label))
			),
			...stringsIn(resolucion).map(([, text]) => text),
			...stringsIn(es.resolucion).map(([, text]) => text),
			...stringsIn(resolucionModes).map(([, text]) => text)
		];
		expect(texts.length).toBeGreaterThan(3000);
		const nouns = ternas.flatMap((t) => TERMS.map((id) => t.terms[id]));
		const forms = new Set(nouns.flatMap((n: Noun) => [n.sg, n.pl]));
		for (const form of forms) {
			const pattern = asWord(form);
			const hit = texts.find((text) => pattern.test(text));
			expect(hit, `«${form}» in: ${hit}`).toBeUndefined();
		}
	});
});

// ----- for review: `npx vitest run src/lib/content/resolucion.test.ts --silent=false` -----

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
			...stringsIn(es.resolucion).map(([path, text]) => `es.resolucion${path}: ${text}`),
			...stringsIn(resolucionModes).map(([path, text]) => `resolucionModes${path}: ${text}`)
		];
		log('Static strings', lines);
		expect(lines.length).toBeGreaterThan(0);
	});

	it('prints every message of every pair, with nouns and with S, M and P', () => {
		for (const pair of PAIRS) {
			const [lexicon] = lexiconsFor(pair);
			log(`${pair.id} with ${lexicon.id}`, reviewOf(pair, lexicon));
			log(`${pair.id} with S, M and P`, reviewOf(pair, null));
		}
		expect(PAIRS.length).toBe(64);
	});
});
