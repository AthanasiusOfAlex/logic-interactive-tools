import { describe, expect, it } from 'vitest';
import { moodById } from '../syllogism';
import { mulberry32 } from './random';
import {
	ABSURDUM_MOODS,
	DIRECT_MOODS,
	exerciseFor,
	generateReduction,
	moodsFor,
	type ReductionKind
} from './reduccion';

const DIRECT_IDS = [
	'cesare',
	'camestres',
	'festino',
	'darapti',
	'felapton',
	'disamis',
	'datisi',
	'ferison',
	'bamalip',
	'camenes',
	'dimaris',
	'fesapo',
	'fresison'
];

describe('the mood lists', () => {
	it('DIRECT_MOODS and ABSURDUM_MOODS', () => {
		expect(DIRECT_MOODS.map((m) => m.id)).toEqual(DIRECT_IDS);
		expect(ABSURDUM_MOODS.map((m) => m.id)).toEqual(['baroco', 'bocardo']);
		expect(moodsFor('directa')).toBe(DIRECT_MOODS);
		expect(moodsFor('absurdum')).toBe(ABSURDUM_MOODS);
	});
});

describe('exerciseFor', () => {
	it('carries the mood and its syllogism', () => {
		const exercise = exerciseFor('directa', moodById('cesare'));
		expect(exercise.kind).toBe('directa');
		expect(exercise.mood.id).toBe('cesare');
		expect(exercise.syllogism).toEqual({
			major: { species: 'E', subject: 'P', predicate: 'M' },
			minor: { species: 'A', subject: 'S', predicate: 'M' },
			conclusion: { species: 'E', subject: 'S', predicate: 'P' }
		});
	});
});

describe('generateReduction', () => {
	it('is reproducible from the seed', () => {
		for (const kind of ['directa', 'absurdum'] as ReductionKind[]) {
			const a = generateReduction(kind, { rng: mulberry32(7) });
			const b = generateReduction(kind, { rng: mulberry32(7) });
			expect(a).toEqual(b);
		}
	});

	it('draws only moods of its kind, and all thirteen direct ones', () => {
		const rng = mulberry32(1);
		const seen = new Set<string>();
		for (let i = 0; i < 500; i++) {
			const exercise = generateReduction('directa', { rng });
			expect(DIRECT_IDS).toContain(exercise.mood.id);
			seen.add(exercise.mood.id);
		}
		expect([...seen].sort()).toEqual([...DIRECT_IDS].sort());
		for (let i = 0; i < 50; i++) {
			expect(['baroco', 'bocardo']).toContain(generateReduction('absurdum', { rng }).mood.id);
		}
	});

	it('never repeats the previous mood', () => {
		const rng = mulberry32(2);
		for (let i = 0; i < 300; i++) {
			const previous = DIRECT_IDS[i % DIRECT_IDS.length];
			const exercise = generateReduction('directa', { rng, previous: { caseKey: previous } });
			expect(exercise.mood.id).not.toBe(previous);
		}
	});

	it('follows the weights', () => {
		const weights: Record<string, number> = {};
		for (const id of DIRECT_IDS) weights[id] = id === 'festino' ? 1 : 0;
		const rng = mulberry32(3);
		for (let i = 0; i < 50; i++) {
			expect(generateReduction('directa', { rng, weights }).mood.id).toBe('festino');
		}
	});

	it('alternates the two absurdum moods', () => {
		const rng = mulberry32(4);
		for (let i = 0; i < 20; i++) {
			const exercise = generateReduction('absurdum', { rng, previous: { caseKey: 'baroco' } });
			expect(exercise.mood.id).toBe('bocardo');
		}
	});
});
