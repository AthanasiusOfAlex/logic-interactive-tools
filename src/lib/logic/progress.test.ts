import { describe, expect, it } from 'vitest';
import {
	EXERCISE_IDS,
	emptyProgress,
	record,
	sanitize,
	statsOf,
	summarize,
	weights,
	withStats,
	type ExerciseId
} from './progress';

describe('record', () => {
	it('adds the first attempt and does not mutate', () => {
		const before = {};
		const after = record(before, 'A', true);
		expect(after).toEqual({ A: { attempts: 1, correct: 1 } });
		expect(before).toEqual({});
	});

	it('accumulates, counting misses as attempts only', () => {
		let s = record({}, 'A', true);
		s = record(s, 'A', false);
		s = record(s, 'E', false);
		expect(s).toEqual({ A: { attempts: 2, correct: 1 }, E: { attempts: 1, correct: 0 } });
	});
});

describe('weights', () => {
	it('gives 2 to unseen cases, 1 to always right, 4 to always wrong', () => {
		const stats = {
			A: { attempts: 3, correct: 3 },
			E: { attempts: 2, correct: 0 },
			I: { attempts: 2, correct: 1 }
		};
		expect(weights(stats, ['A', 'E', 'I', 'O'])).toEqual({ A: 1, E: 4, I: 2.5, O: 2 });
	});

	it('only returns the requested keys', () => {
		expect(Object.keys(weights({ Z: { attempts: 1, correct: 1 } }, ['A']))).toEqual(['A']);
	});
});

describe('summarize', () => {
	it('totals and handles empty stats', () => {
		expect(summarize({})).toEqual({ attempts: 0, correct: 0 });
		expect(summarize({ A: { attempts: 3, correct: 2 }, E: { attempts: 4, correct: 1 } })).toEqual({
			attempts: 7,
			correct: 3
		});
	});
});

describe('sanitize', () => {
	it('returns empty data for garbage', () => {
		for (const v of [null, undefined, 3, 'x', [], {}]) {
			expect(sanitize(v)).toEqual(emptyProgress());
		}
	});

	it('rejects a wrong version', () => {
		const data = { ...emptyProgress(), version: 2, settings: { terms: 'abstract' } };
		expect(sanitize(data)).toEqual(emptyProgress());
	});

	it('keeps valid data', () => {
		const data = {
			version: 1,
			cuadro: { construir: { A: { attempts: 3, correct: 2 } }, inferir: {} },
			reduccion: {
				directa: { cesare: { attempts: 4, correct: 3 } },
				absurdum: { baroco: { attempts: 1, correct: 0 } }
			},
			resolucion: { guiada: { 'AE-1': { attempts: 2, correct: 1 } }, resolver: {} },
			settings: { terms: 'abstract', reduccionTerms: 'concrete' }
		};
		expect(sanitize(data)).toEqual(data);
	});

	it('reads data stored by Phase 1, which has no reduccion part', () => {
		const stored = {
			version: 1,
			cuadro: {
				construir: { A: { attempts: 3, correct: 2 } },
				inferir: { AV: { attempts: 1, correct: 1 } }
			},
			settings: { terms: 'abstract' }
		};
		expect(sanitize(stored)).toEqual({
			...stored,
			reduccion: { directa: {}, absurdum: {} },
			resolucion: { guiada: {}, resolver: {} },
			settings: { terms: 'abstract', reduccionTerms: 'auto' }
		});
	});

	it('drops malformed entries inside reduccion', () => {
		const out = sanitize({
			version: 1,
			reduccion: {
				directa: {
					cesare: { attempts: 2, correct: 1 },
					festino: { attempts: -1, correct: 0 },
					darapti: { attempts: 1, correct: 2 },
					fesapo: { attempts: '3', correct: 1 },
					bamalip: null
				},
				absurdum: 'nope'
			}
		});
		expect(out.reduccion.directa).toEqual({ cesare: { attempts: 2, correct: 1 } });
		expect(out.reduccion.absurdum).toEqual({});
		expect(sanitize({ version: 1, reduccion: 'nope' }).reduccion).toEqual({
			directa: {},
			absurdum: {}
		});
	});

	it('drops malformed entries and keeps the rest', () => {
		const out = sanitize({
			version: 1,
			cuadro: {
				construir: {
					A: { attempts: 2, correct: 1 },
					E: { attempts: -1, correct: 0 },
					I: { attempts: 1.5, correct: 1 },
					O: { attempts: 1, correct: 2 },
					X: { attempts: '3', correct: 1 },
					Y: null
				},
				inferir: 'nope'
			},
			settings: { terms: 'other' }
		});
		expect(out.cuadro.construir).toEqual({ A: { attempts: 2, correct: 1 } });
		expect(out.cuadro.inferir).toEqual({});
		expect(out.settings.terms).toBe('concrete');
	});

	it('handles partial data', () => {
		const out = sanitize({ version: 1, settings: { terms: 'abstract' } });
		expect(out).toEqual({
			...emptyProgress(),
			settings: { terms: 'abstract', reduccionTerms: 'auto' }
		});
	});

	it('starts with the default settings', () => {
		expect(emptyProgress().settings).toEqual({ terms: 'concrete', reduccionTerms: 'auto' });
	});

	it('keeps reduccionTerms abstract and concrete', () => {
		for (const value of ['abstract', 'concrete']) {
			const out = sanitize({ version: 1, settings: { terms: 'concrete', reduccionTerms: value } });
			expect(out.settings.reduccionTerms).toBe(value);
		}
	});

	it('gives auto for any other or missing reduccionTerms', () => {
		for (const value of ['auto', 'other', 3, null, undefined, {}]) {
			const out = sanitize({ version: 1, settings: { terms: 'abstract', reduccionTerms: value } });
			expect(out.settings.reduccionTerms).toBe('auto');
		}
		expect(sanitize({ version: 1, settings: { terms: 'abstract' } }).settings.reduccionTerms).toBe(
			'auto'
		);
	});

	it('reads terms and reduccionTerms independently', () => {
		const a = sanitize({ version: 1, settings: { terms: 'abstract', reduccionTerms: 'bad' } });
		expect(a.settings).toEqual({ terms: 'abstract', reduccionTerms: 'auto' });
		const b = sanitize({ version: 1, settings: { terms: 'bad', reduccionTerms: 'abstract' } });
		expect(b.settings).toEqual({ terms: 'concrete', reduccionTerms: 'abstract' });
	});
});

describe('exercise stats', () => {
	const sample = {
		...emptyProgress(),
		cuadro: {
			construir: { A: { attempts: 1, correct: 1 } },
			inferir: { AV: { attempts: 2, correct: 1 } }
		},
		reduccion: {
			directa: { cesare: { attempts: 3, correct: 2 } },
			absurdum: { baroco: { attempts: 1, correct: 0 } }
		}
	};

	it('starts empty', () => {
		expect(emptyProgress().reduccion).toEqual({ directa: {}, absurdum: {} });
		expect(EXERCISE_IDS).toEqual([
			'construir',
			'inferir',
			'directa',
			'absurdum',
			'guiada',
			'resolver'
		]);
	});

	it('statsOf reads the right part', () => {
		expect(statsOf(sample, 'construir')).toBe(sample.cuadro.construir);
		expect(statsOf(sample, 'inferir')).toBe(sample.cuadro.inferir);
		expect(statsOf(sample, 'directa')).toBe(sample.reduccion.directa);
		expect(statsOf(sample, 'absurdum')).toBe(sample.reduccion.absurdum);
	});

	it('withStats changes only that exercise and does not mutate', () => {
		const snapshot = JSON.stringify(sample);
		const stats = { X: { attempts: 5, correct: 5 } };
		for (const id of EXERCISE_IDS) {
			const next = withStats(sample, id, stats);
			expect(statsOf(next, id), id).toEqual(stats);
			for (const other of EXERCISE_IDS.filter((e): e is ExerciseId => e !== id)) {
				expect(statsOf(next, other), `${id}/${other}`).toEqual(statsOf(sample, other));
			}
			expect(next.settings).toEqual(sample.settings);
		}
		expect(JSON.stringify(sample)).toBe(snapshot);
	});
});

describe('the resolution stats', () => {
	const stats = {
		'AE-1': { attempts: 4, correct: 1 },
		'AA-3': { attempts: 2, correct: 2 }
	};

	it('starts empty', () => {
		expect(emptyProgress().resolucion).toEqual({ guiada: {}, resolver: {} });
	});

	it('statsOf and withStats reach guiada and resolver', () => {
		for (const id of ['guiada', 'resolver'] as const) {
			const next = withStats(emptyProgress(), id, stats);
			expect(statsOf(next, id)).toEqual(stats);
			expect(next.resolucion[id]).toEqual(stats);
			const other = id === 'guiada' ? 'resolver' : 'guiada';
			expect(next.resolucion[other]).toEqual({});
			expect(next.cuadro).toEqual(emptyProgress().cuadro);
			expect(next.reduccion).toEqual(emptyProgress().reduccion);
		}
	});

	it('sanitize keeps well-formed stats', () => {
		const data = {
			...emptyProgress(),
			resolucion: { guiada: stats, resolver: { 'OO-4': stats['AE-1'] } }
		};
		expect(sanitize(JSON.parse(JSON.stringify(data)))).toEqual(data);
	});

	it('sanitize drops malformed stats and keeps the rest', () => {
		const out = sanitize({
			version: 1,
			resolucion: {
				guiada: {
					'AE-1': { attempts: 3, correct: 1 },
					'AA-1': { attempts: 1, correct: 2 },
					'EA-1': { attempts: -1, correct: 0 },
					'EE-1': { attempts: 1.5, correct: 0 },
					'IA-1': { attempts: '2', correct: 1 },
					'OA-1': 'nope',
					'AI-1': null
				},
				resolver: 'nope'
			}
		});
		expect(out.resolucion).toEqual({
			guiada: { 'AE-1': { attempts: 3, correct: 1 } },
			resolver: {}
		});
	});

	it('loads data stored before the tool existed, with an empty resolucion', () => {
		const stored = {
			version: 1,
			cuadro: { construir: { A: { attempts: 3, correct: 2 } }, inferir: {} },
			reduccion: {
				directa: { cesare: { attempts: 4, correct: 3 } },
				absurdum: { baroco: { attempts: 1, correct: 0 } }
			},
			settings: { terms: 'abstract', reduccionTerms: 'concrete' }
		};
		const out = sanitize(stored);
		expect(out.cuadro).toEqual(stored.cuadro);
		expect(out.reduccion).toEqual(stored.reduccion);
		expect(out.settings).toEqual(stored.settings);
		expect(out.resolucion).toEqual({ guiada: {}, resolver: {} });
	});
});
