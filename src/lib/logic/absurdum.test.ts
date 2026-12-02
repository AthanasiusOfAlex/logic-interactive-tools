import { describe, expect, it } from 'vitest';
import { absurdumOf } from './absurdum';
import {
	categorical,
	contradictoryOf,
	missingTerm,
	moodById,
	syllogismOf,
	type Categorical,
	type MoodId,
	type TermId
} from './syllogism';
import type { Species } from './proposition';

/** 'A:M-P' as a proposition. */
function p(text: string): Categorical {
	const [species, terms] = text.split(':');
	const [subject, predicate] = terms.split('-');
	return categorical(species as Species, subject as TermId, predicate as TermId);
}

const syl = (id: MoodId) => syllogismOf(moodById(id));

describe('absurdumOf', () => {
	it('Baroco: the minor is refuted, the supposition is the minor', () => {
		const original = syl('baroco');
		const result = absurdumOf(original);
		expect(result).not.toBeNull();
		if (result === null) return;
		expect(result.original).toBe(original);
		expect(result.supposition).toEqual(p('A:S-P'));
		expect(result.refuted).toBe('minor');
		expect(result.kept).toBe('major');
		expect(result.suppositionAs).toBe('minor');
		expect(result.mood.id).toBe('barbara');
		expect(result.middle).toBe('P');
		expect(result.syllogism).toEqual({
			major: p('A:P-M'),
			minor: p('A:S-P'),
			conclusion: p('A:S-M')
		});
	});

	it('Bocardo: the major is refuted, the supposition is the major', () => {
		const original = syl('bocardo');
		const result = absurdumOf(original);
		expect(result).not.toBeNull();
		if (result === null) return;
		expect(result.original).toBe(original);
		expect(result.supposition).toEqual(p('A:S-P'));
		expect(result.refuted).toBe('major');
		expect(result.kept).toBe('minor');
		expect(result.suppositionAs).toBe('major');
		expect(result.mood.id).toBe('barbara');
		expect(result.middle).toBe('S');
		expect(result.syllogism).toEqual({
			major: p('A:S-P'),
			minor: p('A:M-S'),
			conclusion: p('A:M-P')
		});
	});

	it('the refuted premise is the O one, and the new conclusion contradicts it', () => {
		for (const id of ['baroco', 'bocardo'] as const) {
			const original = syl(id);
			const result = absurdumOf(original);
			if (result === null) throw new Error(id);
			const refuted = original[result.refuted];
			expect(refuted.species, id).toBe('O');
			expect(result.syllogism.conclusion, id).toEqual(contradictoryOf(refuted));
			expect(result.middle, id).toBe(missingTerm(refuted));
		}
	});

	it('is null for Darapti: it reaches a contrary, not a contradictory', () => {
		expect(absurdumOf(syl('darapti'))).toBeNull();
	});
});
