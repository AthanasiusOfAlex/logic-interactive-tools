import { describe, expect, it } from 'vitest';
import { SPECIES } from './proposition';
import { buildFor, classifyBuild } from './render';

describe('builder', () => {
	it('round-trips the canonical build of each species', () => {
		for (const s of SPECIES) expect(classifyBuild(buildFor(s))).toBe(s);
	});

	it('rejects the two equipollent rewordings', () => {
		expect(classifyBuild({ quantifier: 'todo', copula: 'negative' })).toBe('non-canonical');
		expect(classifyBuild({ quantifier: 'ningun', copula: 'negative' })).toBe('non-canonical');
	});

	it('reports unfinished builds', () => {
		expect(classifyBuild({ quantifier: null, copula: null })).toBe('incomplete');
		expect(classifyBuild({ quantifier: 'algun', copula: null })).toBe('incomplete');
		expect(classifyBuild({ quantifier: null, copula: 'negative' })).toBe('incomplete');
	});
});
