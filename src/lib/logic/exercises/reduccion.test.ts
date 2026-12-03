import { describe, expect, it } from 'vitest';
import type { ExerciseStats } from '../progress';
import { moodById, syllogismOf, type MoodId } from '../syllogism';
import { suits, type Extension, type TermTriple } from '../triples';
import { mulberry32 } from './random';
import {
	ABSURDUM_MOODS,
	DIRECT_MOODS,
	caseKeyOf,
	caseKeysFor,
	drawTriple,
	exerciseFor,
	generateReduction,
	moodsFor,
	pendingMoods,
	termsModeFor,
	triplesFor,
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
			const exercise = generateReduction('directa', {
				rng,
				previous: { mood: previous as MoodId }
			});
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
			const exercise = generateReduction('absurdum', { rng, previous: { mood: 'baroco' } });
			expect(exercise.mood.id).toBe('bocardo');
		}
	});
});

// ----- terms: stats keys, pending moods, mode ------------------------------------------

const attempted: ExerciseStats[string] = { attempts: 1, correct: 1 };

describe('caseKeyOf and caseKeysFor', () => {
	it('adds :concrete to the key of concrete terms only', () => {
		expect(caseKeyOf('cesare', 'abstract')).toBe('cesare');
		expect(caseKeyOf('cesare', 'concrete')).toBe('cesare:concrete');
	});

	it('lists the keys of every mood of a kind', () => {
		expect(caseKeysFor('absurdum', 'concrete')).toEqual(['baroco:concrete', 'bocardo:concrete']);
		expect(caseKeysFor('directa', 'abstract')).toEqual(DIRECT_IDS);
	});
});

describe('pendingMoods', () => {
	it('is every mood of the kind when there are no stats', () => {
		expect(pendingMoods('directa', {}, 'abstract').map((m) => m.id)).toEqual(DIRECT_IDS);
		expect(pendingMoods('absurdum', {}, 'concrete').map((m) => m.id)).toEqual([
			'baroco',
			'bocardo'
		]);
	});

	it('counts abstract and concrete attempts apart', () => {
		const abstractOnly: ExerciseStats = { baroco: attempted };
		expect(pendingMoods('absurdum', abstractOnly, 'abstract').map((m) => m.id)).toEqual([
			'bocardo'
		]);
		expect(pendingMoods('absurdum', abstractOnly, 'concrete').map((m) => m.id)).toEqual([
			'baroco',
			'bocardo'
		]);
		const concreteOnly: ExerciseStats = { 'baroco:concrete': attempted };
		expect(pendingMoods('absurdum', concreteOnly, 'concrete').map((m) => m.id)).toEqual([
			'bocardo'
		]);
		expect(pendingMoods('absurdum', concreteOnly, 'abstract').map((m) => m.id)).toEqual([
			'baroco',
			'bocardo'
		]);
	});

	it('keeps a mood with zero attempts pending', () => {
		const stats: ExerciseStats = { baroco: { attempts: 0, correct: 0 } };
		expect(pendingMoods('absurdum', stats, 'abstract').map((m) => m.id)).toEqual([
			'baroco',
			'bocardo'
		]);
	});
});

describe('termsModeFor', () => {
	it('returns an explicit setting whatever the stats', () => {
		const all: ExerciseStats = Object.fromEntries(DIRECT_IDS.map((id) => [id, attempted]));
		expect(termsModeFor('abstract', 'directa', all)).toBe('abstract');
		expect(termsModeFor('concrete', 'directa', {})).toBe('concrete');
	});

	it('auto: abstract while a mood lacks an abstract attempt, then concrete', () => {
		const stats: ExerciseStats = {};
		expect(termsModeFor('auto', 'directa', stats)).toBe('abstract');
		for (const id of DIRECT_IDS.slice(0, -1)) stats[id] = attempted;
		expect(termsModeFor('auto', 'directa', stats)).toBe('abstract');
		stats[DIRECT_IDS[DIRECT_IDS.length - 1]] = attempted;
		expect(termsModeFor('auto', 'directa', stats)).toBe('concrete');
	});

	it('auto does not count concrete attempts', () => {
		const stats: ExerciseStats = Object.fromEntries(
			DIRECT_IDS.map((id) => [`${id}:concrete`, attempted])
		);
		expect(termsModeFor('auto', 'directa', stats)).toBe('abstract');
	});

	it('auto for absurdum turns concrete after baroco and bocardo', () => {
		expect(termsModeFor('auto', 'absurdum', {})).toBe('abstract');
		expect(termsModeFor('auto', 'absurdum', { baroco: attempted })).toBe('abstract');
		expect(termsModeFor('auto', 'absurdum', { baroco: attempted, bocardo: attempted })).toBe(
			'concrete'
		);
	});
});

// ----- the generator with a bank -------------------------------------------------------

/** Extension combinations (SM/MP/SP) that suit each mood. */
const SUITING: Record<MoodId, string[]> = {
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

const NOUN = { sg: 'x', pl: 'xs', gender: 'm' as const };

/** Two triples (distinct ids) for every combination that suits some mood. */
function buildBank(): TermTriple[] {
	const combos = new Set(Object.values(SUITING).flat());
	const bank: TermTriple[] = [];
	for (const combo of combos) {
		const [SM, MP, SP] = combo.split('/') as Extension[];
		for (const n of ['a', 'b']) {
			bank.push({
				id: `${combo}#${n}`,
				terms: { S: NOUN, M: NOUN, P: NOUN },
				extensions: { SM, MP, SP }
			});
		}
	}
	return bank;
}

const BANK = buildBank();

describe('triplesFor', () => {
	it('returns exactly the triples of the bank that suit the mood', () => {
		for (const id of Object.keys(SUITING) as MoodId[]) {
			const mood = moodById(id);
			const expected = BANK.filter((t) => suits(syllogismOf(mood), t));
			expect(triplesFor(mood, BANK), id).toEqual(expected);
			expect(expected.length, id).toBe(SUITING[id].length * 2);
		}
	});
});

describe('drawTriple', () => {
	it('throws when no triple suits the mood', () => {
		const barbaraless = BANK.filter((t) => !t.id.startsWith('within/within/within'));
		expect(() => drawTriple(moodById('barbara'), barbaraless, mulberry32(1))).toThrow();
		expect(() => drawTriple(moodById('barbara'), [], mulberry32(1))).toThrow();
	});

	it('never returns the previous triple when another one suits', () => {
		const mood = moodById('ferio');
		const rng = mulberry32(5);
		const previous = triplesFor(mood, BANK)[0].id;
		for (let i = 0; i < 200; i++) {
			expect(drawTriple(mood, BANK, rng, previous).id).not.toBe(previous);
		}
	});

	it('returns the only suiting triple even if it is the previous one', () => {
		const mood = moodById('camenes');
		const only = triplesFor(mood, BANK)[0];
		const bank = [only, ...BANK.filter((t) => !suits(syllogismOf(mood), t))];
		expect(drawTriple(mood, bank, mulberry32(1), only.id)).toBe(only);
	});
});

describe('exerciseFor with a triple', () => {
	it('has no triple by default and carries the one given', () => {
		const mood = moodById('cesare');
		expect(exerciseFor('directa', mood).triple).toBeNull();
		expect(exerciseFor('directa', mood, BANK[0]).triple).toBe(BANK[0]);
	});
});

describe('generateReduction terms', () => {
	it('has no triple without a bank', () => {
		for (const kind of ['directa', 'absurdum'] as ReductionKind[]) {
			expect(generateReduction(kind, { rng: mulberry32(1) }).triple).toBeNull();
		}
	});

	it('draws a triple that suits the mood, and is reproducible', () => {
		const rng = mulberry32(11);
		for (const kind of ['directa', 'absurdum'] as ReductionKind[]) {
			for (let i = 0; i < 200; i++) {
				const { mood, triple, syllogism } = generateReduction(kind, { rng, bank: BANK });
				expect(triple, mood.id).not.toBeNull();
				expect(suits(syllogism, triple!), `${mood.id} ${triple!.id}`).toBe(true);
			}
			const a = generateReduction(kind, { rng: mulberry32(9), bank: BANK });
			const b = generateReduction(kind, { rng: mulberry32(9), bank: BANK });
			expect(a).toEqual(b);
		}
	});

	it('reads the weights under the :concrete keys when there is a bank', () => {
		const concrete: Record<string, number> = {};
		const plain: Record<string, number> = {};
		for (const id of DIRECT_IDS) {
			concrete[`${id}:concrete`] = id === 'festino' ? 1 : 0;
			plain[id] = id === 'festino' ? 1 : 0;
		}
		const rng = mulberry32(3);
		const seen = new Set<string>();
		for (let i = 0; i < 100; i++) {
			expect(generateReduction('directa', { rng, bank: BANK, weights: concrete }).mood.id).toBe(
				'festino'
			);
			seen.add(generateReduction('directa', { rng, bank: BANK, weights: plain }).mood.id);
		}
		expect(seen.size).toBeGreaterThan(1);
	});
});

describe('generateReduction pending', () => {
	it('draws a pending mood while there is one, whatever the weights', () => {
		const weights: Record<string, number> = {};
		for (const id of DIRECT_IDS) weights[id] = id === 'cesare' ? 1 : 0;
		const pending: MoodId[] = ['darapti', 'bamalip'];
		const rng = mulberry32(6);
		for (let i = 0; i < 100; i++) {
			expect(pending).toContain(generateReduction('directa', { rng, weights, pending }).mood.id);
		}
	});

	it('draws another mood when the only pending one is the previous', () => {
		const rng = mulberry32(8);
		for (let i = 0; i < 100; i++) {
			const exercise = generateReduction('directa', {
				rng,
				pending: ['cesare'],
				previous: { mood: 'cesare' }
			});
			expect(exercise.mood.id).not.toBe('cesare');
		}
	});

	it('lets the weights rule with an empty pending list', () => {
		const weights: Record<string, number> = {};
		for (const id of DIRECT_IDS) weights[id] = id === 'festino' ? 1 : 0;
		const rng = mulberry32(2);
		for (let i = 0; i < 50; i++) {
			expect(generateReduction('directa', { rng, weights, pending: [] }).mood.id).toBe('festino');
		}
	});
});

describe('generateReduction previous.triple', () => {
	it('draws a different triple from the previous one', () => {
		const rng = mulberry32(12);
		const mood = moodById('ferio');
		const [first] = triplesFor(mood, BANK);
		for (let i = 0; i < 100; i++) {
			const exercise = generateReduction('directa', {
				rng,
				bank: BANK,
				weights: Object.fromEntries(
					DIRECT_IDS.map((id) => [`${id}:concrete`, id === 'festino' ? 1 : 0])
				),
				previous: { triple: first.id }
			});
			expect(exercise.triple!.id).not.toBe(first.id);
		}
	});
});
