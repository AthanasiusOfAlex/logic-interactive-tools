import { describe, expect, it } from 'vitest';
import { PAIRS, pairById } from '../resolution';
import {
	CASE_KEYS,
	CONCLUDING_SHARE,
	FAULT_WEIGHTS,
	caseKeyOf,
	emphasisOf,
	groupOf,
	pairsOf,
	type PairGroup
} from './resolucion';

const MIDDLE_GROUP = ['IA-1', 'OA-1', 'AA-2', 'AI-2', 'IA-2', 'AI-4', 'AO-4'];
const EXTREMES_GROUP = [
	'AE-1',
	'AO-1',
	'AE-3',
	'AO-3',
	'IE-1',
	'IE-3',
	'IE-2',
	'OA-2',
	'IE-4',
	'OA-4'
];
const EMPHASIZED = ['AE-1', 'AO-1', 'AE-3', 'AO-3', 'AA-3', 'EA-3', 'AA-4', 'EA-4'];

describe('the case keys', () => {
	it('are the ids of the 64 pairs', () => {
		expect(CASE_KEYS).toHaveLength(64);
		expect(CASE_KEYS).toEqual(PAIRS.map((pair) => pair.id));
		expect(new Set(CASE_KEYS).size).toBe(64);
		expect(caseKeyOf(pairById('AE-1'))).toBe('AE-1');
	});
});

describe('the groups', () => {
	const sizes: Record<PairGroup, number> = {
		concludes: 19,
		negatives: 16,
		particulars: 12,
		middle: 7,
		extremes: 10
	};

	it.each(Object.entries(sizes))('%s has %i pairs', (group, size) => {
		expect(pairsOf(group as PairGroup)).toHaveLength(size);
	});

	it('the groups partition the 64 pairs', () => {
		const all = (Object.keys(sizes) as PairGroup[]).flatMap((g) => pairsOf(g).map((p) => p.id));
		expect([...all].sort()).toEqual([...CASE_KEYS].sort());
	});

	it('the middle group is IA-1, OA-1, AA-2, AI-2, IA-2, AI-4, AO-4', () => {
		expect(
			pairsOf('middle')
				.map((p) => p.id)
				.sort()
		).toEqual([...MIDDLE_GROUP].sort());
	});

	it('the extremes group is the ten pairs that break only the rule on the major', () => {
		expect(
			pairsOf('extremes')
				.map((p) => p.id)
				.sort()
		).toEqual([...EXTREMES_GROUP].sort());
		for (const id of EXTREMES_GROUP) expect(groupOf(pairById(id)), id).toBe('extremes');
	});

	it('groupOf puts a pair under the first condition it breaks', () => {
		expect(groupOf(pairById('AA-1'))).toBe('concludes');
		expect(groupOf(pairById('OO-1'))).toBe('negatives');
		expect(groupOf(pairById('OO-4'))).toBe('negatives');
		expect(groupOf(pairById('II-1'))).toBe('particulars');
		expect(groupOf(pairById('IO-1'))).toBe('particulars');
		expect(groupOf(pairById('IO-3'))).toBe('particulars');
	});
});

describe('emphasisOf', () => {
	it.each(CASE_KEYS)('%s', (id) => {
		expect(emphasisOf(pairById(id)), id).toBe(EMPHASIZED.includes(id) ? 2 : 1);
	});
});

describe('the weights', () => {
	it('about half of the exercises conclude', () => {
		expect(CONCLUDING_SHARE).toBeGreaterThan(0.5);
		expect(CONCLUDING_SHARE).toBeLessThan(0.6);
	});

	it('every fault has a positive weight', () => {
		for (const weight of Object.values(FAULT_WEIGHTS)) expect(weight).toBeGreaterThan(0);
	});
});
