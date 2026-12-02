import { describe, expect, it } from 'vitest';
import { othersOf, SPECIES } from '../proposition';
import { buildFor, type TermPair } from '../render';
import { truthInMateria } from '../square';
import {
	allCorrect,
	caseKey,
	checkBuild,
	checkInfer,
	generateBuild,
	generateInfer,
	INFER_CASES,
	mulberry32
} from './cuadro';

const pair = (id: string, materia: TermPair['materia']): TermPair => ({
	id,
	subject: { sg: 's', pl: 'ss', gender: 'm' },
	predicate: { sg: 'p', pl: 'pp' },
	materia
});

const bank: TermPair[] = [
	pair('n1', 'necessary'),
	pair('n2', 'necessary'),
	pair('i1', 'impossible'),
	pair('i2', 'impossible'),
	pair('c1', 'contingent'),
	pair('c2', 'contingent')
];

describe('mulberry32', () => {
	it('is reproducible and stays in [0, 1)', () => {
		const a = mulberry32(42);
		const b = mulberry32(42);
		for (let i = 0; i < 100; i++) {
			const x = a();
			expect(x).toBe(b());
			expect(x).toBeGreaterThanOrEqual(0);
			expect(x).toBeLessThan(1);
		}
	});
});

describe('infer exercises', () => {
	it('has eight cases', () => {
		expect(INFER_CASES.map(caseKey)).toEqual(['AV', 'AF', 'EV', 'EF', 'IV', 'IF', 'OV', 'OF']);
	});

	it('only states a value that the materia of the terms makes true', () => {
		const rng = mulberry32(7);
		const seen = new Set<string>();
		for (let i = 0; i < 500; i++) {
			const ex = generateInfer({ rng, bank });
			seen.add(caseKey(ex));
			expect(ex.terms).not.toBeNull();
			expect(truthInMateria(ex.terms!.materia, ex.given)).toBe(ex.value);
		}
		expect(seen.size).toBe(8);
	});

	it('uses abstract terms when the bank is empty or has no fitting pair', () => {
		const rng = mulberry32(3);
		expect(generateInfer({ rng }).terms).toBeNull();
		const onlyContingent = [pair('c', 'contingent')];
		for (let i = 0; i < 100; i++) {
			const ex = generateInfer({ rng, bank: onlyContingent });
			if (ex.terms !== null) expect(truthInMateria('contingent', ex.given)).toBe(ex.value);
		}
	});

	it('does not repeat the previous case or terms', () => {
		const rng = mulberry32(11);
		let previous = generateInfer({ rng, bank });
		for (let i = 0; i < 200; i++) {
			const next = generateInfer({
				rng,
				bank,
				previous: { caseKey: caseKey(previous), termsId: previous.terms?.id }
			});
			expect(caseKey(next)).not.toBe(caseKey(previous));
			expect(next.terms?.id).not.toBe(previous.terms?.id);
			previous = next;
		}
	});

	it('follows the weights', () => {
		const rng = mulberry32(5);
		const weights = Object.fromEntries(INFER_CASES.map((c) => [caseKey(c), 0]));
		weights.IF = 1;
		for (let i = 0; i < 50; i++) expect(caseKey(generateInfer({ rng, weights }))).toBe('IF');
	});

	it('grades each corner', () => {
		const verdicts = checkInfer({ given: 'A', value: 'F' }, { E: 'F', O: 'V' });
		expect(verdicts.E).toMatchObject({ status: 'wrong', answered: 'F' });
		expect(verdicts.E?.expected).toMatchObject({ value: 'ind', rule: 'contrary-from-false' });
		expect(verdicts.O?.status).toBe('correct');
		expect(verdicts.I?.status).toBe('missing');
		expect(allCorrect(verdicts)).toBe(false);

		const right = checkInfer({ given: 'A', value: 'F' }, { E: 'ind', I: 'ind', O: 'V' });
		expect(allCorrect(right)).toBe(true);
	});
});

describe('build exercises', () => {
	it('covers the four species and uses the bank', () => {
		const rng = mulberry32(9);
		const seen = new Set<string>();
		for (let i = 0; i < 200; i++) {
			const ex = generateBuild({ rng, bank });
			seen.add(ex.given);
			expect(ex.terms).not.toBeNull();
		}
		expect(seen.size).toBe(4);
		expect(generateBuild({ rng }).terms).toBeNull();
	});

	it('accepts the canonical build of every other corner', () => {
		for (const given of SPECIES) {
			const answers = Object.fromEntries(othersOf(given).map((s) => [s, buildFor(s)]));
			const verdicts = checkBuild({ kind: 'build', given, terms: null }, answers);
			expect(allCorrect(verdicts)).toBe(true);
		}
	});

	it('tells apart wrong, non-canonical and missing answers', () => {
		const verdicts = checkBuild(
			{ kind: 'build', given: 'A', terms: null },
			{
				// Asked for the contradictory (O), built the contrary (E).
				O: buildFor('E'),
				E: { quantifier: 'todo', copula: 'negative' },
				I: { quantifier: 'algun', copula: null }
			}
		);
		expect(verdicts.O).toEqual({ status: 'wrong', relation: 'contradictory', built: 'E' });
		expect(verdicts.E).toEqual({ status: 'non-canonical', relation: 'contrary' });
		expect(verdicts.I).toEqual({ status: 'missing', relation: 'subalternation' });
		expect(allCorrect(verdicts)).toBe(false);
	});
});
