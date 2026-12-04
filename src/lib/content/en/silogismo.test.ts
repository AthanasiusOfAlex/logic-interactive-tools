import { describe, expect, it } from 'vitest';
import { categorical, FIGURES } from '../../logic/syllogism';
import type { EnglishTriple } from './nouns';
import {
	figureLabel,
	figureNames,
	legendEntry,
	ordinals,
	parts,
	piece,
	quoted,
	roles,
	rolesFull,
	sentence,
	termLabel,
	termName,
	termTaken,
	terms,
	the
} from './silogismo';
import { ternas } from './ternas';

function ternaById(id: string): EnglishTriple {
	const found = ternas.find((t) => t.id === id);
	if (found === undefined) throw new Error(`No triple ${id}`);
	return found;
}

describe('the wording of a proposition', () => {
	it('writes the four species over S, M, and P in the plural', () => {
		expect(sentence(categorical('A', 'S', 'P'))).toBe('All S are P');
		expect(sentence(categorical('E', 'P', 'M'))).toBe('No P are M');
		expect(sentence(categorical('I', 'M', 'S'))).toBe('Some M are S');
		expect(sentence(categorical('O', 'S', 'P'))).toBe('Some S are not P');
		expect(quoted(categorical('O', 'S', 'P'))).toBe('“Some S are not P”');
		expect(parts(categorical('O', 'M', 'P'))).toEqual({
			quantifier: 'Some',
			subject: 'M',
			subjectText: 'M',
			copula: 'are not',
			predicate: 'P',
			predicateText: 'P'
		});
	});
});

describe('the wording of a proposition with concrete terms', () => {
	const whales = ternaById('whale-mammal-fish');
	const lions = ternaById('animal-lion-feline');
	const trout = ternaById('aquatic-animal-trout-fish');

	it('writes the four species with both nouns in the plural, without articles', () => {
		expect(sentence(categorical('A', 'S', 'M'), whales)).toBe('All whales are mammals');
		expect(sentence(categorical('A', 'M', 'P'), lions)).toBe('All lions are felines');
		expect(sentence(categorical('E', 'S', 'P'), whales)).toBe('No whales are fish');
		expect(sentence(categorical('E', 'P', 'M'), whales)).toBe('No fish are mammals');
		expect(sentence(categorical('I', 'P', 'M'), lions)).toBe('Some felines are lions');
		expect(sentence(categorical('I', 'S', 'P'), lions)).toBe('Some animals are felines');
		expect(sentence(categorical('O', 'S', 'M'), lions)).toBe('Some animals are not lions');
		expect(sentence(categorical('O', 'M', 'S'), whales)).toBe('Some mammals are not whales');
		expect(quoted(categorical('E', 'M', 'P'), whales)).toBe('“No mammals are fish”');
	});

	it('writes a noun whose plural is its singular', () => {
		expect(sentence(categorical('A', 'M', 'P'), trout)).toBe('All trout are fish');
		expect(sentence(categorical('O', 'S', 'P'), trout)).toBe('Some aquatic animals are not fish');
		expect(termName('P', trout)).toBe('“fish”');
		expect(piece('M', trout)).toBe('trout');
	});

	it('keeps the roles of the terms in the parts, and gives the words apart', () => {
		expect(parts(categorical('O', 'S', 'P'), whales)).toEqual({
			quantifier: 'Some',
			subject: 'S',
			subjectText: 'whales',
			copula: 'are not',
			predicate: 'P',
			predicateText: 'fish'
		});
	});

	it('leaves the abstract wording as it was', () => {
		expect(parts(categorical('A', 'S', 'P'), null)).toEqual(parts(categorical('A', 'S', 'P')));
		expect(sentence(categorical('E', 'P', 'M'), null)).toBe('No P are M');
	});
});

describe('a term named alone', () => {
	const whales = ternaById('whale-mammal-fish');

	it('is the letter, or the singular noun in quotation marks', () => {
		expect(termName('M')).toBe('M');
		expect(termName('M', null)).toBe('M');
		expect(termName('M', whales)).toBe('“mammal”');
	});

	it('is the letter, or «the term “…”», as the object of a verb', () => {
		expect(termTaken('P', null)).toBe('P');
		expect(termTaken('M', whales)).toBe('the term “mammal”');
	});

	it('is the letter, or the plural noun, as a piece of the conclusion builder', () => {
		expect(piece('S', null)).toBe('S');
		expect(piece('S', whales)).toBe('whales');
		expect(piece('M', whales)).toBe('mammals');
	});
});

describe('the labels', () => {
	const whales = ternaById('whale-mammal-fish');

	it('names the roles of the rows', () => {
		expect(roles).toEqual({ major: 'Major', minor: 'Minor', conclusion: 'Concl.' });
		expect(rolesFull).toEqual({ major: 'Major', minor: 'Minor', conclusion: 'Conclusion' });
		expect(the).toEqual({ major: 'the major', minor: 'the minor', conclusion: 'the conclusion' });
	});

	it('names the terms', () => {
		expect(terms).toEqual({ S: 'minor term', M: 'middle term', P: 'major term' });
	});

	it('names the figures', () => {
		expect(FIGURES.map((f) => ordinals[f])).toEqual(['1st', '2nd', '3rd', '4th']);
		expect(FIGURES.map(figureLabel)).toEqual([
			'1st figure',
			'2nd figure',
			'3rd figure',
			'4th figure'
		]);
		expect(FIGURES.map((f) => figureNames[f])).toEqual([
			'First figure',
			'Second figure',
			'Third figure',
			'Fourth figure'
		]);
	});

	it('labels the legend with the letter or the singular noun', () => {
		expect(termLabel('S')).toBe('S, minor term');
		expect(termLabel('S', whales)).toBe('whale, minor term');
		expect(termLabel('M', whales)).toBe('mammal, middle term');
		expect(legendEntry('S')).toEqual({ term: 'S', role: 'minor term' });
		expect(legendEntry('S', whales)).toEqual({ term: 'whale', role: '· minor term' });
		expect(legendEntry('P', whales)).toEqual({ term: 'fish', role: '· major term' });
	});
});
