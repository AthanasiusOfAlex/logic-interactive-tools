/**
 * Every other language against the Spanish, the original: the same shell
 * entries, the same ids, the same questions and outcomes, and nothing empty.
 * What differs between languages is wording only, never what the engine said.
 */

import { describe, expect, it } from 'vitest';
import { settingsFor } from '../logic/exercises/resolucion';
import { triplesFor } from '../logic/exercises/reduccion';
import { othersOf, SPECIES } from '../logic/proposition';
import {
	applyOperation,
	operationsOf,
	startBoard,
	traditionalReduction,
	type Board
} from '../logic/reduction';
import { COPULA_CHOICES, EMPTY_BUILD, QUANTIFIER_CHOICES } from '../logic/render';
import { PAIRS, resolvePair } from '../logic/resolution';
import { infer, type RuleId, type TruthValue } from '../logic/square';
import { FIGURES, MOODS, syllogismOf, TERMS, categorical } from '../logic/syllogism';
import type { Lexicon } from '../logic/triples';
import { english } from './en/index';
import { es } from './es/index';
import { italian } from './it/index';
import {
	ALL_OPERATIONS,
	reduccionMessages,
	reduccionTexts,
	resolucionTexts,
	stringsIn
} from './testing/texts';
import { pseudo } from './testing/pseudo';
import type { Content } from './types';

/** The bundles compared with the Spanish; the pseudo-language keeps the checks honest. */
const OTHERS: Readonly<Record<string, Content>> = { italian, english, pseudo: pseudo(es) };

const VALUES: readonly TruthValue[] = ['V', 'F'];

/** The strings of a bundle that are wording: its banks and its locale left out. */
const fixedStrings = (content: Content) =>
	stringsIn({ ...content, terminos: [], ternas: [], locale: '' });

const spanishText = new Map(fixedStrings(es));

function expectFilled(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
}

describe.each(Object.entries(OTHERS))('%s against the Spanish', (_name, other) => {
	it('lists the same tools and modes, in the same order', () => {
		const key = (list: readonly { id: string; route: string; available: boolean }[]) =>
			list.map(({ id, route, available }) => ({ id, route, available }));
		expect(key(other.shell.tools)).toEqual(key(es.shell.tools));
		expect(other.shell.tools.map((t) => t.numeral)).toEqual(es.shell.tools.map((t) => t.numeral));
		expect(key(other.shell.cuadroModes)).toEqual(key(es.shell.cuadroModes));
		expect(key(other.shell.reduccionModes)).toEqual(key(es.shell.reduccionModes));
		expect(key(other.shell.resolucionModes)).toEqual(key(es.shell.resolucionModes));
	});

	it('has trimmed fixed strings, empty only where the Spanish is empty', () => {
		for (const [path, text] of fixedStrings(other)) {
			expect(text, path).toBe(text.trim());
			if (text === '') expect(spanishText.get(path), `${path} is empty`).toBe('');
		}
	});

	describe('the square', () => {
		it('writes every species over S and P and over every pair of its bank', () => {
			const { grammar } = other.cuadro;
			for (const terms of [null, ...other.terminos]) {
				for (const species of SPECIES) {
					const at = `${terms?.id ?? 'S-P'} ${species}`;
					const sentence = grammar.sentence(species, terms);
					expectFilled(sentence, at);
					expect(sentence, at).not.toMatch(/\s{2,}/);
					const slots = grammar.partsOf(species, terms);
					for (const slot of [slots.quantifier, slots.subject, slots.copula, slots.predicate]) {
						expect(slot, at).toBeTruthy();
					}
				}
			}
		});

		it('gives a piece for every quantifier and copula of the builder', () => {
			const { grammar } = other.cuadro;
			for (const quantifier of QUANTIFIER_CHOICES) {
				expectFilled(grammar.quantifierText(quantifier, null), quantifier);
			}
			for (const copula of COPULA_CHOICES) {
				expectFilled(grammar.copulaText(copula, EMPTY_BUILD, null), copula);
			}
		});

		it('explains every rule for every (given, target) pair that uses it', () => {
			const seen = new Set<RuleId>();
			for (const given of SPECIES) {
				for (const target of othersOf(given)) {
					for (const value of VALUES) {
						const { rule } = infer(given, value, target);
						seen.add(rule);
						expectFilled(
							other.cuadro.rules[rule](given, target, value),
							`${rule} ${given}→${target}`
						);
					}
				}
			}
			expect(seen.size).toBe(Object.keys(other.cuadro.rules).length);
		});
	});

	it('writes the propositions of the syllogism with the same roles', () => {
		for (const species of SPECIES) {
			for (const subject of TERMS) {
				for (const predicate of TERMS.filter((t) => t !== subject)) {
					const p = categorical(species, subject, predicate);
					const here = other.silogismo.parts(p);
					const there = es.silogismo.parts(p);
					expect([here.subject, here.predicate]).toEqual([there.subject, there.predicate]);
					for (const text of [here.quantifier, here.copula, here.subjectText, here.predicateText]) {
						expectFilled(text, `${species} ${subject}${predicate}`);
					}
				}
			}
		}
		for (const f of FIGURES) {
			expectFilled(other.silogismo.ordinals[f], `ordinal ${f}`);
			expectFilled(other.silogismo.figureLabel(f), `figure ${f}`);
		}
	});

	describe('the reduction', () => {
		it.each(MOODS.map((m) => [m.name, m] as const))(
			'%s: the same texts as the Spanish, none empty',
			(_, mood) => {
				const here = reduccionTexts(other, mood, null);
				const there = reduccionTexts(es, mood, null);
				expect(here.map((r) => r.where)).toEqual(there.map((r) => r.where));
				for (const { where, text } of here) {
					expect(text, where).not.toBe('');
				}
				for (const text of reduccionMessages(other, mood, null)) expect(text).not.toBe('');
				for (const triple of triplesFor(mood, other.ternas)) {
					for (const { where, text } of reduccionTexts(other, mood, triple)) {
						expect(text, `${triple.id} ${where}`).not.toBe('');
					}
				}
			}
		);

		it('reaches the same outcome for every operation on every board', () => {
			let tried = 0;
			for (const mood of MOODS) {
				const traditional = traditionalReduction(mood);
				if (traditional.kind !== 'direct') continue;
				const syllogism = syllogismOf(mood);
				const goal = syllogism.conclusion;
				let board: Board = startBoard(syllogism);
				const boards = [board];
				for (const operation of operationsOf(traditional.reduction)) {
					const result = applyOperation(board, operation);
					if (!result.ok) throw new Error('refused');
					board = result.board;
					boards.push(board);
				}
				for (const b of boards) {
					for (const operation of ALL_OPERATIONS) {
						const result = applyOperation(b, operation);
						const here = other.reduccion.operationFeedback(b, operation, result, goal);
						const there = es.reduccion.operationFeedback(b, operation, result, goal);
						expect(here.outcome, `${mood.name} ${JSON.stringify(operation)}`).toBe(there.outcome);
						tried++;
					}
				}
			}
			expect(tried).toBeGreaterThan(100);
		});
	});

	describe('the resolution', () => {
		it('marks the terms as universal or particular as the Spanish does', () => {
			expect(Object.keys(other.resolucion.marks)).toEqual(Object.keys(es.resolucion.marks));
			for (const key of Object.keys(es.resolucion.marks) as (keyof typeof es.resolucion.marks)[]) {
				expect(other.resolucion.marks[key].universal, key).toBe(es.resolucion.marks[key].universal);
			}
		});

		it.each(PAIRS.map((pair) => [pair.id, pair] as const))(
			'%s: the same questions as the Spanish, none empty',
			(_, pair) => {
				const r = resolvePair(pair);
				const key = (c: Content) =>
					c.resolucion.questionsFor(r, null).map((q) => ({
						id: q.id,
						step: q.step,
						options: q.options.map((o) => o.id),
						answer: q.answer
					}));
				expect(key(other)).toEqual(key(es));
				expect(other.resolucion.solutionSteps(r, null).length).toBe(
					es.resolucion.solutionSteps(r, null).length
				);
				const hints = other.resolucion.hintTexts(r, null);
				expect(hints).toHaveLength(2);
				for (const hint of hints) expect(hint).not.toBe('');

				const here = resolucionTexts(other, pair, null);
				const there = resolucionTexts(es, pair, null);
				expect(here.map((t) => t.where)).toEqual(there.map((t) => t.where));
				for (const { where, text } of here) expect(text, where).not.toBe('');
				for (const { triple } of settingsFor(pair, other.ternas)) {
					const lexicon: Lexicon = triple;
					for (const { where, text } of resolucionTexts(other, pair, lexicon)) {
						expect(text, where).not.toBe('');
					}
				}
			}
		);
	});
});
