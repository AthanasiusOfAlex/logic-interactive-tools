import { describe, expect, it } from 'vitest';
import { cornerOf, othersOf, qualityOf, quantityOf, SPECIES, speciesOf } from './proposition';
import type { Species } from './proposition';
import {
	EDGES,
	infer,
	inferAll,
	materiasWhere,
	related,
	relationBetween,
	truthInMateria,
	type Inferred,
	type Materia,
	type TruthValue
} from './square';

describe('species', () => {
	it('round-trips quantity and quality', () => {
		for (const s of SPECIES) expect(speciesOf(quantityOf(s), qualityOf(s))).toBe(s);
	});

	it('places A top-left, E top-right, I bottom-left, O bottom-right', () => {
		expect(cornerOf('A')).toEqual({ row: 0, col: 0 });
		expect(cornerOf('E')).toEqual({ row: 0, col: 1 });
		expect(cornerOf('I')).toEqual({ row: 1, col: 0 });
		expect(cornerOf('O')).toEqual({ row: 1, col: 1 });
	});
});

describe('relations', () => {
	it('names the six edges as the course does', () => {
		expect(relationBetween('A', 'O')).toBe('contradictory');
		expect(relationBetween('E', 'I')).toBe('contradictory');
		expect(relationBetween('A', 'E')).toBe('contrary');
		expect(relationBetween('I', 'O')).toBe('subcontrary');
		expect(relationBetween('A', 'I')).toBe('subalternation');
		expect(relationBetween('E', 'O')).toBe('subalternation');
	});

	it('is symmetric and agrees with EDGES', () => {
		for (const { a, b, relation } of EDGES) {
			expect(relationBetween(a, b)).toBe(relation);
			expect(relationBetween(b, a)).toBe(relation);
		}
		expect(EDGES).toHaveLength(6);
	});

	it('finds the related species, or none', () => {
		expect(related('A', 'contradictory')).toBe('O');
		expect(related('A', 'contrary')).toBe('E');
		expect(related('A', 'subalternation')).toBe('I');
		expect(related('A', 'subcontrary')).toBeNull();
		expect(related('I', 'contrary')).toBeNull();
		expect(related('O', 'subcontrary')).toBe('I');
		expect(related('O', 'subalternation')).toBe('E');
	});
});

/**
 * The course's answer table (docs/DOCTRINE.md; legacy-exercises/02-exercises-02.md
 * in logic-mooc). Written out literally so it checks the engine independently.
 */
const TABLE: Record<string, Partial<Record<Species, Inferred>>> = {
	AV: { E: 'F', I: 'V', O: 'F' },
	AF: { E: 'ind', I: 'ind', O: 'V' },
	EV: { A: 'F', I: 'F', O: 'V' },
	EF: { A: 'ind', I: 'V', O: 'ind' },
	IV: { A: 'ind', E: 'F', O: 'ind' },
	IF: { A: 'F', E: 'V', O: 'V' },
	OV: { A: 'F', E: 'ind', I: 'ind' },
	OF: { A: 'V', E: 'F', I: 'V' }
};

describe('inference by form', () => {
	for (const given of SPECIES) {
		for (const value of ['V', 'F'] as TruthValue[]) {
			it(`${given} ${value}`, () => {
				const expected = TABLE[`${given}${value}`];
				const actual = inferAll(given, value);
				expect(Object.keys(actual).sort()).toEqual(othersOf(given).sort());
				for (const target of othersOf(given)) {
					expect(actual[target]?.value, `${given}${value} -> ${target}`).toBe(expected[target]);
				}
			});
		}
	}

	it('cites the rule the course gives', () => {
		expect(infer('A', 'V', 'I').rule).toBe('descent-from-true');
		expect(infer('A', 'F', 'I').rule).toBe('descent-from-false');
		expect(infer('I', 'F', 'A').rule).toBe('ascent-from-false');
		expect(infer('I', 'V', 'A').rule).toBe('ascent-from-true');
		expect(infer('A', 'F', 'E').rule).toBe('contrary-from-false');
		expect(infer('E', 'V', 'A').rule).toBe('contrary-from-true');
		expect(infer('O', 'F', 'I').rule).toBe('subcontrary-from-false');
		expect(infer('I', 'V', 'O').rule).toBe('subcontrary-from-true');
		expect(infer('E', 'F', 'I').rule).toBe('contradictory');
	});

	it('never contradicts itself: values inferred from a given are mutually consistent', () => {
		// Whatever is determined from the given must also follow, or be left open,
		// when we reason onward from any other determined corner.
		for (const given of SPECIES) {
			for (const value of ['V', 'F'] as TruthValue[]) {
				const first = inferAll(given, value);
				for (const mid of othersOf(given)) {
					const midValue = first[mid]!.value;
					if (midValue === 'ind') continue;
					for (const target of othersOf(mid)) {
						const viaMid = infer(mid, midValue, target).value;
						const direct = target === given ? value : first[target]!.value;
						if (viaMid !== 'ind' && direct !== 'ind') expect(viaMid).toBe(direct);
					}
				}
			}
		}
	});
});

describe('truth by materia', () => {
	const expected: Record<Materia, Record<Species, TruthValue>> = {
		necessary: { A: 'V', E: 'F', I: 'V', O: 'F' },
		impossible: { A: 'F', E: 'V', I: 'F', O: 'V' },
		contingent: { A: 'F', E: 'F', I: 'V', O: 'V' }
	};

	it('matches the table in notes 3.5', () => {
		for (const materia of Object.keys(expected) as Materia[]) {
			for (const s of SPECIES) {
				expect(truthInMateria(materia, s), `${materia} ${s}`).toBe(expected[materia][s]);
			}
		}
	});

	it('agrees with inference by form wherever the form decides', () => {
		for (const materia of Object.keys(expected) as Materia[]) {
			for (const given of SPECIES) {
				const value = truthInMateria(materia, given);
				for (const target of othersOf(given)) {
					const inferred = infer(given, value, target).value;
					if (inferred !== 'ind') expect(inferred).toBe(truthInMateria(materia, target));
				}
			}
		}
	});

	it('offers at least one materia for each of the eight cases', () => {
		for (const s of SPECIES) {
			for (const value of ['V', 'F'] as TruthValue[]) {
				expect(materiasWhere(s, value).length).toBeGreaterThan(0);
			}
		}
		expect(materiasWhere('A', 'V')).toEqual(['necessary']);
		expect(materiasWhere('A', 'F')).toEqual(['impossible', 'contingent']);
	});
});
