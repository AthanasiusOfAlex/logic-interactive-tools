import { describe, expect, it } from 'vitest';
import { MOODS, syllogismOf, type Categorical, type TermId } from './syllogism';
import type { Species } from './proposition';
import {
	EXTENSIONS,
	consistent,
	extensionOf,
	holds,
	inverse,
	suits,
	understated,
	type Extension,
	type Noun,
	type TermTriple
} from './triples';

const NOUN: Noun = { sg: 'x', pl: 'xs', gender: 'm' };

function triple(SM: Extension, MP: Extension, SP: Extension): TermTriple {
	return {
		id: `${SM}/${MP}/${SP}`,
		terms: { S: NOUN, M: NOUN, P: NOUN },
		extensions: { SM, MP, SP }
	};
}

const SPECIES: Species[] = ['A', 'E', 'I', 'O'];

describe('inverse', () => {
	it('swaps within and contains and leaves the others', () => {
		expect(inverse('within')).toBe('contains');
		expect(inverse('contains')).toBe('within');
		expect(inverse('apart')).toBe('apart');
		expect(inverse('overlaps')).toBe('overlaps');
	});
});

describe('extensionOf', () => {
	it('reads all six ordered pairs', () => {
		const t = triple('within', 'apart', 'overlaps');
		expect(extensionOf(t, 'S', 'M')).toBe('within');
		expect(extensionOf(t, 'M', 'S')).toBe('contains');
		expect(extensionOf(t, 'M', 'P')).toBe('apart');
		expect(extensionOf(t, 'P', 'M')).toBe('apart');
		expect(extensionOf(t, 'S', 'P')).toBe('overlaps');
		expect(extensionOf(t, 'P', 'S')).toBe('overlaps');
	});

	it('inverts within and contains in the reverse order', () => {
		const t = triple('within', 'contains', 'within');
		expect(extensionOf(t, 'M', 'S')).toBe('contains');
		expect(extensionOf(t, 'P', 'M')).toBe('within');
		expect(extensionOf(t, 'P', 'S')).toBe('contains');
	});

	it('throws for the same term twice', () => {
		const t = triple('within', 'within', 'within');
		for (const x of ['S', 'M', 'P'] as TermId[]) {
			expect(() => extensionOf(t, x, x)).toThrow();
		}
	});
});

describe('holds', () => {
	const TABLE: Record<Species, Record<Extension, boolean>> = {
		A: { within: true, contains: false, apart: false, overlaps: false },
		E: { within: false, contains: false, apart: true, overlaps: false },
		I: { within: true, contains: true, apart: false, overlaps: true },
		O: { within: false, contains: true, apart: true, overlaps: true }
	};

	it('follows the truth table for every species and extension', () => {
		for (const species of SPECIES) {
			for (const extension of EXTENSIONS) {
				const p: Categorical = { species, subject: 'S', predicate: 'M' };
				expect(holds(p, triple(extension, 'apart', 'apart')), `${species} ${extension}`).toBe(
					TABLE[species][extension]
				);
			}
		}
	});

	it('reads the stored pair inverted when the subject is the second term', () => {
		// S within M, so «Todo M es S» is false and «Algún M no es S» is true.
		const t = triple('within', 'apart', 'apart');
		expect(holds({ species: 'A', subject: 'M', predicate: 'S' }, t)).toBe(false);
		expect(holds({ species: 'O', subject: 'M', predicate: 'S' }, t)).toBe(true);
		expect(holds({ species: 'A', subject: 'S', predicate: 'M' }, t)).toBe(true);
	});
});

describe('understated', () => {
	it('is true only for I with within and O with apart', () => {
		for (const species of SPECIES) {
			for (const extension of EXTENSIONS) {
				const p: Categorical = { species, subject: 'S', predicate: 'M' };
				const expected =
					(species === 'I' && extension === 'within') || (species === 'O' && extension === 'apart');
				expect(understated(p, triple(extension, 'apart', 'apart')), `${species} ${extension}`).toBe(
					expected
				);
			}
		}
	});
});

function combinations(): [Extension, Extension, Extension][] {
	const all: [Extension, Extension, Extension][] = [];
	for (const a of EXTENSIONS) {
		for (const b of EXTENSIONS) {
			for (const c of EXTENSIONS) all.push([a, b, c]);
		}
	}
	return all;
}

describe('consistent', () => {
	it('accepts exactly 41 of the 64 combinations', () => {
		expect(combinations().filter(([a, b, c]) => consistent({ SM: a, MP: b, SP: c }))).toHaveLength(
			41
		);
	});

	it('spot checks', () => {
		const ok = (a: Extension, b: Extension, c: Extension) => consistent({ SM: a, MP: b, SP: c });
		expect(ok('within', 'within', 'within')).toBe(true);
		expect(ok('within', 'within', 'apart')).toBe(false);
		expect(ok('within', 'within', 'overlaps')).toBe(false);
		expect(ok('within', 'within', 'contains')).toBe(false);
		expect(ok('within', 'apart', 'apart')).toBe(true);
		expect(ok('within', 'apart', 'overlaps')).toBe(false);
		for (const x of EXTENSIONS) expect(ok('apart', 'apart', x), x).toBe(true);
	});
});

describe('validity of the nineteen moods', () => {
	it('their conclusion holds wherever their premises do, on every possible triple', () => {
		expect(MOODS).toHaveLength(19);
		for (const [a, b, c] of combinations()) {
			if (!consistent({ SM: a, MP: b, SP: c })) continue;
			const t = triple(a, b, c);
			for (const mood of MOODS) {
				const { major, minor, conclusion } = syllogismOf(mood);
				if (holds(major, t) && holds(minor, t)) {
					expect(holds(conclusion, t), `${mood.id} on ${t.id}`).toBe(true);
				}
			}
		}
	});
});

describe('suits', () => {
	const TABLE: Record<string, string[]> = {
		barbara: ['within/within/within'],
		celarent: ['within/apart/apart'],
		darii: ['contains/within/contains', 'contains/within/overlaps', 'overlaps/within/overlaps'],
		ferio: [
			'contains/apart/contains',
			'contains/apart/overlaps',
			'overlaps/apart/contains',
			'overlaps/apart/overlaps'
		],
		cesare: ['within/apart/apart'],
		camestres: ['apart/contains/apart'],
		festino: [
			'contains/apart/contains',
			'contains/apart/overlaps',
			'overlaps/apart/contains',
			'overlaps/apart/overlaps'
		],
		baroco: [
			'contains/contains/contains',
			'overlaps/contains/contains',
			'overlaps/contains/overlaps'
		],
		darapti: ['contains/within/contains', 'contains/within/overlaps'],
		felapton: ['contains/apart/contains', 'contains/apart/overlaps'],
		disamis: [
			'contains/contains/contains',
			'contains/overlaps/contains',
			'contains/overlaps/overlaps'
		],
		datisi: ['overlaps/within/overlaps'],
		bocardo: [
			'contains/contains/contains',
			'contains/overlaps/contains',
			'contains/overlaps/overlaps'
		],
		ferison: ['overlaps/apart/contains', 'overlaps/apart/overlaps'],
		bamalip: ['contains/contains/contains'],
		camenes: ['apart/contains/apart'],
		dimaris: [
			'contains/within/contains',
			'contains/within/overlaps',
			'contains/overlaps/contains',
			'contains/overlaps/overlaps'
		],
		fesapo: ['contains/apart/contains', 'contains/apart/overlaps'],
		fresison: ['overlaps/apart/contains', 'overlaps/apart/overlaps']
	};

	it('the table covers the nineteen moods', () => {
		expect(Object.keys(TABLE).sort()).toEqual(MOODS.map((m) => m.id).sort());
	});

	it('the consistent combinations that suit each mood are exactly those of the table', () => {
		for (const mood of MOODS) {
			const found = combinations()
				.filter(([a, b, c]) => consistent({ SM: a, MP: b, SP: c }))
				.filter(([a, b, c]) => suits(syllogismOf(mood), triple(a, b, c)))
				.map((combo) => combo.join('/'));
			expect(found.sort(), mood.id).toEqual([...TABLE[mood.id]].sort());
		}
	});

	it('does not suit when a proposition is understated', () => {
		const t = triple('within', 'within', 'within');
		const darii = syllogismOf(MOODS.find((m) => m.id === 'darii')!);
		expect(holds(darii.major, t)).toBe(true);
		expect(holds(darii.minor, t)).toBe(true);
		expect(holds(darii.conclusion, t)).toBe(true);
		expect(suits(darii, t)).toBe(false);
	});
});
