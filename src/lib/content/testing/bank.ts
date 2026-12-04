/**
 * The rules of the term banks that hold in every language: what the logic
 * layer and the components need of a bank, whatever its grammar. A language
 * registers them in its tests and keeps its own rules (genders, clean forms,
 * the exact size of its bank) beside them:
 *
 *  - `describePairs`: the pairs of the square and the grammar that writes them;
 *  - `describeTriples`: the triples of the syllogism and the settings they give;
 *  - `describeBankWording`: no form of the triples in the fixed wording of the
 *    tools, which needs the messages of the language (the whole bundle).
 *
 * The logic layer knows only `id`, `materia`, `sg`, `pl` and `extensions`, so
 * the rules read nothing else.
 */

import { describe, expect, it } from 'vitest';
import {
	CASE_KEYS,
	drawSetting,
	exerciseFor,
	generateResolution,
	groupOf,
	settingsFor,
	type PairGroup
} from '../../logic/exercises/resolucion';
import { triplesFor } from '../../logic/exercises/reduccion';
import { mulberry32 } from '../../logic/exercises/random';
import { SPECIES } from '../../logic/proposition';
import { PAIRS, pairById, premisesOf, resolvePair } from '../../logic/resolution';
import { MATERIAS } from '../../logic/square';
import { MOODS, syllogismOf, TERMS } from '../../logic/syllogism';
import {
	consistent,
	holds,
	suits,
	understated,
	type Noun,
	type TermTriple
} from '../../logic/triples';
import type { TermPair } from '../../logic/render';
import type { Content, SquareGrammar } from '../types';
import { asWord, everyReduccionText, resolucionTexts, stringsIn } from './texts';

export interface TripleOptions {
	/** Whether a form may have capitals (English: «Greeks»). Spanish and Italian: false. */
	capitals: boolean;
}

/** The forms of a noun; one where the plural is the singular («fish»). */
const formsOf = (n: Noun) => [...new Set([n.sg, n.pl])];
const nounsOf = (t: TermTriple) => TERMS.map((id) => t.terms[id]);

/** «animal-marino-ballena-pez»: the singulars S-M-P, kebab case, no accents. */
const idOf = (t: TermTriple) =>
	nounsOf(t)
		.map((n) => n.sg)
		.join(' ')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/ /g, '-');

/** The ids of the nineteen pairs that conclude, from the vowels of the moods. */
const CONCLUDING = new Set(MOODS.map((m) => `${m.vowels[0]}${m.vowels[1]}-${m.figure}`));

const KEBAB = /^[a-z]+(-[a-z]+)*$/;

export function describePairs(terminos: readonly TermPair[], grammar: SquareGrammar): void {
	describe('the pairs of the square', () => {
		it('has unique ids in lowercase kebab-case without accents', () => {
			const ids = terminos.map((pair) => pair.id);
			expect(new Set(ids).size).toBe(ids.length);
			for (const id of ids) expect(id).toMatch(KEBAB);
		});

		it('has at least eight pairs of each materia', () => {
			for (const materia of MATERIAS) {
				expect(
					terminos.filter((pair) => pair.materia === materia).length,
					materia
				).toBeGreaterThanOrEqual(8);
			}
		});

		it('writes the four species of every pair as four slots joined by single spaces', () => {
			for (const pair of [null, ...terminos]) {
				for (const species of SPECIES) {
					const at = `${pair?.id ?? 'S-P'} ${species}`;
					const sentence = grammar.sentence(species, pair);
					expect(sentence, at).not.toBe('');
					expect(sentence, at).toBe(sentence.trim());
					expect(sentence, at).not.toMatch(/\s{2,}/);
					const slots = grammar.partsOf(species, pair);
					const written = [slots.quantifier, slots.subject, slots.copula, slots.predicate];
					for (const slot of written) expect(slot, at).toBeTruthy();
					expect(sentence, at).toBe(written.join(' '));
				}
			}
		});
	});
}

export function describeTriples(ternas: readonly TermTriple[], options: TripleOptions): void {
	describe('the triples of the syllogism', () => {
		it('has ids that spell the singulars S-M-P, unique', () => {
			for (const t of ternas) {
				expect(t.id).toBe(idOf(t));
				expect(t.id).toMatch(KEBAB);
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
					if (!options.capitals) expect(form, t.id).toBe(form.toLowerCase());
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

		it('gives each noun one value throughout', () => {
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
	});

	describe('the settings of the pairs with the bank', () => {
		it.each(CASE_KEYS)('%s has at least four settings, all true and not understated', (id) => {
			const pair = pairById(id);
			const settings = settingsFor(pair, ternas);
			expect(settings.length, id).toBeGreaterThanOrEqual(4);
			const { major, minor } = premisesOf(pair);
			const stated = [major, minor, ...[resolvePair(pair).conclusion].filter((c) => c !== null)];
			for (const { triple } of settings) {
				expect(consistent(triple.extensions), `${id} ${triple.id}`).toBe(true);
				for (const p of stated) {
					expect(holds(p, triple), `${id} ${triple.id} holds`).toBe(true);
					expect(understated(p, triple), `${id} ${triple.id} understated`).toBe(false);
				}
			}
		});

		it('drawSetting avoids the previous source when another exists', () => {
			const rng = mulberry32(7);
			for (const pair of PAIRS) {
				const sources = [...new Set(settingsFor(pair, ternas).map((s) => s.source))];
				if (sources.length < 2) continue;
				const previous = sources[0];
				for (let i = 0; i < 20; i++) {
					expect(drawSetting(pair, ternas, rng, previous).source, pair.id).not.toBe(previous);
				}
			}
		});

		describe('generateResolution', () => {
			const run = (seed: number, n: number, previousOn = true) => {
				const rng = mulberry32(seed);
				const out = [];
				let previous: { pair?: string; source?: string } | undefined;
				for (let i = 0; i < n; i++) {
					const exercise = generateResolution({
						rng,
						bank: ternas,
						previous: previousOn ? previous : undefined
					});
					out.push(exercise);
					previous = { pair: exercise.pair.id, source: exercise.source };
				}
				return out;
			};

			it('gives the same sequence for the same seed', () => {
				const a = run(42, 50);
				const b = run(42, 50);
				expect(a.map((e) => [e.pair.id, e.source, e.triple.id])).toEqual(
					b.map((e) => [e.pair.id, e.source, e.triple.id])
				);
				const c = run(43, 50);
				expect(c.map((e) => e.pair.id)).not.toEqual(a.map((e) => e.pair.id));
			});

			it('over 4000 draws: the share that concludes, every group and pair, no repeat', () => {
				const draws = run(2024, 4000);
				const concluding = draws.filter((e) => CONCLUDING.has(e.pair.id)).length;
				expect(concluding / draws.length).toBeGreaterThan(0.51);
				expect(concluding / draws.length).toBeLessThan(0.59);
				const groups = new Set<PairGroup>(draws.map((e) => groupOf(e.pair)));
				expect([...groups].sort()).toEqual([
					'concludes',
					'extremes',
					'middle',
					'negatives',
					'particulars'
				]);
				expect(new Set(draws.map((e) => e.pair.id)).size).toBe(64);
				for (let i = 1; i < draws.length; i++) {
					expect(draws[i].pair.id, `draw ${i}`).not.toBe(draws[i - 1].pair.id);
				}
			});

			it('never draws a pair of weight 0 while others of its group have weight', () => {
				const rng = mulberry32(5);
				for (let i = 0; i < 4000; i++) {
					const exercise = generateResolution({
						rng,
						bank: ternas,
						weights: { 'AA-1': 0, 'IA-1': 0 }
					});
					expect(['AA-1', 'IA-1']).not.toContain(exercise.pair.id);
				}
			});

			it('builds the exercise from the resolution and the settings of its pair', () => {
				for (const exercise of run(9, 200, false)) {
					expect(exercise.resolution).toEqual(resolvePair(exercise.pair));
					expect(settingsFor(exercise.pair, ternas)).toContainEqual({
						triple: exercise.triple,
						source: exercise.source
					});
				}
			});

			it('exerciseFor keeps the setting as it is', () => {
				const pair = pairById('AA-1');
				const [setting] = settingsFor(pair, ternas);
				const exercise = exerciseFor(pair, setting);
				expect(exercise.triple).toBe(setting.triple);
				expect(exercise.source).toBe(setting.source);
			});
		});
	});
}

/** Fails if a form of the bank occurs as a word in one of the texts. */
function expectNoForm(ternas: readonly TermTriple[], texts: readonly string[]): void {
	const forms = new Set(ternas.flatMap(nounsOf).flatMap(formsOf));
	for (const form of forms) {
		const pattern = asWord(form);
		const hit = texts.find((text) => pattern.test(text));
		expect(hit, `«${form}» in: ${hit}`).toBeUndefined();
	}
}

/**
 * The interface finds the terms of an exercise in a message by their forms,
 * so no form of the bank may occur in the fixed wording of the reduction.
 * `nonsense` is a triple of nonsense nouns in the language's own noun type,
 * so that what is left of a message is its fixed wording.
 */
export function describeReduccionWording(content: Content, nonsense: TermTriple): void {
	it('keeps every form of the bank out of the fixed wording of the reduction', () => {
		const texts = everyReduccionText(content, nonsense);
		expect(texts.length).toBeGreaterThan(1000);
		expectNoForm(content.ternas, texts);
	});
}

/** The same for the resolution, read with S, M and P, and for its part of the shell. */
export function describeResolucionWording(content: Content): void {
	it('keeps every form of the bank out of the fixed wording of the resolution', () => {
		const { resolucion, shell } = content;
		const texts = [
			...PAIRS.flatMap((pair) => resolucionTexts(content, pair, null).map((r) => r.text)),
			...PAIRS.flatMap((pair) =>
				resolucion
					.questionsFor(resolvePair(pair), null)
					.flatMap((q) => q.options.map((o) => o.label))
			),
			...stringsIn(resolucion).map(([, text]) => text),
			...stringsIn(shell.resolucion).map(([, text]) => text),
			...stringsIn(shell.resolucionModes).map(([, text]) => text)
		];
		expect(texts.length).toBeGreaterThan(3000);
		expectNoForm(content.ternas, texts);
	});
}

/** The two scans of the fixed wording, for a whole bundle. */
export function describeBankWording(content: Content, nonsense: TermTriple): void {
	describe('the fixed wording and the triples', () => {
		describeReduccionWording(content, nonsense);
		describeResolucionWording(content);
	});
}
