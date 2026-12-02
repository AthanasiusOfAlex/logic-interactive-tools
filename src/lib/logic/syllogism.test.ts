import { describe, expect, it } from 'vitest';
import {
	categorical,
	contradictoryOf,
	figureOf,
	IMPERFECT_MOODS,
	missingTerm,
	moodById,
	moodOf,
	MOODS,
	moodsOfFigure,
	otherTerm,
	perfectOf,
	PERFECT_MOODS,
	placeOf,
	sharedTerm,
	syllogismOf,
	type Categorical,
	type Figure,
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

/** name, figure, major, minor, conclusion: the course's reference table. */
const TABLE: [string, Figure, string, string, string][] = [
	['Barbara', 1, 'A:M-P', 'A:S-M', 'A:S-P'],
	['Celarent', 1, 'E:M-P', 'A:S-M', 'E:S-P'],
	['Darii', 1, 'A:M-P', 'I:S-M', 'I:S-P'],
	['Ferio', 1, 'E:M-P', 'I:S-M', 'O:S-P'],
	['Cesare', 2, 'E:P-M', 'A:S-M', 'E:S-P'],
	['Camestres', 2, 'A:P-M', 'E:S-M', 'E:S-P'],
	['Festino', 2, 'E:P-M', 'I:S-M', 'O:S-P'],
	['Baroco', 2, 'A:P-M', 'O:S-M', 'O:S-P'],
	['Darapti', 3, 'A:M-P', 'A:M-S', 'I:S-P'],
	['Felapton', 3, 'E:M-P', 'A:M-S', 'O:S-P'],
	['Disamis', 3, 'I:M-P', 'A:M-S', 'I:S-P'],
	['Datisi', 3, 'A:M-P', 'I:M-S', 'I:S-P'],
	['Bocardo', 3, 'O:M-P', 'A:M-S', 'O:S-P'],
	['Ferison', 3, 'E:M-P', 'I:M-S', 'O:S-P'],
	['Bamalip', 4, 'A:P-M', 'A:M-S', 'I:S-P'],
	['Camenes', 4, 'A:P-M', 'E:M-S', 'E:S-P'],
	['Dimaris', 4, 'I:P-M', 'A:M-S', 'I:S-P'],
	['Fesapo', 4, 'E:P-M', 'A:M-S', 'O:S-P'],
	['Fresison', 4, 'E:P-M', 'I:M-S', 'O:S-P']
];

describe('the nineteen moods', () => {
	it('are in the order of the reference table', () => {
		expect(MOODS.map((m) => m.name)).toEqual(TABLE.map((row) => row[0]));
		expect(MOODS.map((m) => m.id)).toEqual(TABLE.map((row) => row[0].toLowerCase()));
	});

	it('are written out as the table says, and recognised again', () => {
		for (const [name, figure, major, minor, conclusion] of TABLE) {
			const mood = moodById(name.toLowerCase() as MoodId);
			const syllogism = syllogismOf(mood);
			expect(syllogism, name).toEqual({
				major: p(major),
				minor: p(minor),
				conclusion: p(conclusion)
			});
			expect(mood.figure, name).toBe(figure);
			const species = [major, minor, conclusion].map((text) => text[0]);
			expect(mood.vowels, name).toEqual(species);
			const vowels = [...name.toLowerCase()].filter((c) => 'aeio'.includes(c));
			expect(vowels.length, name).toBe(3);
			expect(
				vowels.map((v) => v.toUpperCase()),
				name
			).toEqual(species);
			expect(figureOf(p(major), p(minor)), name).toBe(figure);
			expect(moodOf(syllogism), name).toBe(mood);
		}
	});

	it('are 4 perfect and 15 imperfect, by figure 4, 4, 6 and 5', () => {
		expect(MOODS).toHaveLength(19);
		expect(PERFECT_MOODS.map((m) => m.id)).toEqual(['barbara', 'celarent', 'darii', 'ferio']);
		expect(IMPERFECT_MOODS).toHaveLength(15);
		expect(IMPERFECT_MOODS.every((m) => m.figure !== 1)).toBe(true);
		expect(([1, 2, 3, 4] as Figure[]).map((f) => moodsOfFigure(f).length)).toEqual([4, 4, 6, 5]);
	});

	it('are found by id, and an unknown id throws', () => {
		expect(moodById('fesapo').name).toBe('Fesapo');
		expect(() => moodById('nope' as MoodId)).toThrow();
	});
});

describe('perfectOf', () => {
	it('recognises the four perfect moods and gives the conclusion', () => {
		for (const [name, figure, major, minor, conclusion] of TABLE) {
			if (figure !== 1) continue;
			const perfect = perfectOf(p(major), p(minor));
			expect(perfect?.mood.name, name).toBe(name);
			expect(perfect?.conclusion, name).toEqual(p(conclusion));
		}
	});

	it('is null for the premises of every imperfect mood', () => {
		for (const [name, figure, major, minor] of TABLE) {
			if (figure === 1) continue;
			expect(perfectOf(p(major), p(minor)), name).toBeNull();
		}
	});

	it('works with other letters in the roles', () => {
		const a = perfectOf(p('A:S-P'), p('A:M-S'));
		expect(a?.mood.name).toBe('Barbara');
		expect(a?.conclusion).toEqual(p('A:M-P'));
		const b = perfectOf(p('A:P-M'), p('A:S-P'));
		expect(b?.mood.name).toBe('Barbara');
		expect(b?.conclusion).toEqual(p('A:S-M'));
	});
});

describe('moodOf', () => {
	it('is null for an invalid syllogism', () => {
		expect(moodOf({ major: p('A:P-M'), minor: p('A:S-M'), conclusion: p('A:S-P') })).toBeNull();
	});

	it('is null when the extremes of the conclusion are reversed', () => {
		expect(moodOf({ major: p('A:M-P'), minor: p('A:S-M'), conclusion: p('A:P-S') })).toBeNull();
	});
});

describe('terms', () => {
	it('contradictoryOf keeps the terms and changes the species', () => {
		expect(contradictoryOf(p('A:S-P'))).toEqual(p('O:S-P'));
		expect(contradictoryOf(p('O:S-P'))).toEqual(p('A:S-P'));
		expect(contradictoryOf(p('E:M-P'))).toEqual(p('I:M-P'));
		expect(contradictoryOf(p('I:P-M'))).toEqual(p('E:P-M'));
	});

	it('placeOf, otherTerm and missingTerm', () => {
		const x = p('A:M-P');
		expect(placeOf(x, 'M')).toBe('subject');
		expect(placeOf(x, 'P')).toBe('predicate');
		expect(placeOf(x, 'S')).toBeNull();
		expect(otherTerm(x, 'M')).toBe('P');
		expect(otherTerm(x, 'P')).toBe('M');
		expect(missingTerm(x)).toBe('S');
		expect(missingTerm(p('E:S-M'))).toBe('P');
	});

	it('sharedTerm is the middle, and null when both terms are shared', () => {
		expect(sharedTerm(p('A:M-P'), p('A:S-M'))).toBe('M');
		expect(sharedTerm(p('A:S-P'), p('I:P-S'))).toBeNull();
		expect(figureOf(p('A:S-P'), p('I:P-S'))).toBeNull();
	});

	it('categorical throws on a repeated term', () => {
		expect(() => categorical('A', 'S', 'S')).toThrow();
	});
});
