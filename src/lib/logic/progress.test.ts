import { describe, expect, it } from 'vitest';
import { emptyProgress, record, sanitize, summarize, weights } from './progress';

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
			settings: { terms: 'abstract' }
		};
		expect(sanitize(data)).toEqual(data);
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
		expect(out).toEqual({ ...emptyProgress(), settings: { terms: 'abstract' } });
	});
});
