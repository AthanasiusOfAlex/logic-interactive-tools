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
import { mulberry32 } from '../../logic/exercises/random';
import { PAIRS, pairById, premisesOf, resolvePair } from '../../logic/resolution';
import { MOODS } from '../../logic/syllogism';
import { consistent, holds, understated } from '../../logic/triples';
import { ternas } from './ternas';

/** The ids of the nineteen pairs that conclude, from the vowels of the moods. */
const CONCLUDING = new Set(MOODS.map((m) => `${m.vowels[0]}${m.vowels[1]}-${m.figure}`));

describe('the settings of the pairs with the real bank', () => {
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
			const exercise = generateResolution({ rng, bank: ternas, weights: { 'AA-1': 0, 'IA-1': 0 } });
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
