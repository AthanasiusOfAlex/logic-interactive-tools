import { describe, expect, it } from 'vitest';
import { copulaText, grammar, partsOfBuild, quantifierText, sentence } from './grammar';
import type { EnglishPair } from './nouns';

const dogs: EnglishPair = {
	id: 'dogs-animals',
	subject: { sg: 'dog', pl: 'dogs' },
	predicate: 'animals',
	materia: 'necessary'
};

const cats: EnglishPair = {
	id: 'cats-white',
	subject: { sg: 'cat', pl: 'cats' },
	predicate: 'white',
	materia: 'contingent'
};

const fish: EnglishPair = {
	id: 'fish-mammals',
	subject: { sg: 'fish', pl: 'fish' },
	predicate: 'mammals',
	materia: 'impossible'
};

const neutral = { id: 'neutral', materia: 'necessary' } as const;

describe('abstract forms', () => {
	it('are plural, like the concrete ones', () => {
		expect(sentence('A', null)).toBe('All S are P');
		expect(sentence('E', null)).toBe('No S are P');
		expect(sentence('I', null)).toBe('Some S are P');
		expect(sentence('O', null)).toBe('Some S are not P');
	});
});

describe('concrete forms', () => {
	it('are plural throughout, with a noun predicate', () => {
		expect(sentence('A', dogs)).toBe('All dogs are animals');
		expect(sentence('E', dogs)).toBe('No dogs are animals');
		expect(sentence('I', dogs)).toBe('Some dogs are animals');
		expect(sentence('O', dogs)).toBe('Some dogs are not animals');
	});

	it('are plural throughout, with an adjective predicate', () => {
		expect(sentence('A', cats)).toBe('All cats are white');
		expect(sentence('E', cats)).toBe('No cats are white');
		expect(sentence('I', cats)).toBe('Some cats are white');
		expect(sentence('O', cats)).toBe('Some cats are not white');
	});

	it('use the plural of a noun whose plural is its singular', () => {
		expect(sentence('E', fish)).toBe('No fish are mammals');
	});
});

describe('builder', () => {
	it('shows open slots', () => {
		expect(partsOfBuild({ quantifier: null, copula: null }, dogs)).toEqual({
			quantifier: null,
			subject: 'dogs',
			copula: null,
			predicate: 'animals'
		});
		expect(partsOfBuild({ quantifier: 'algun', copula: null }, null)).toEqual({
			quantifier: 'Some',
			subject: 'S',
			copula: null,
			predicate: 'P'
		});
		expect(partsOfBuild({ quantifier: null, copula: 'negative' }, cats)).toEqual({
			quantifier: null,
			subject: 'cats',
			copula: 'are not',
			predicate: 'white'
		});
	});

	it('renders the two non-canonical combinations', () => {
		expect(partsOfBuild({ quantifier: 'todo', copula: 'negative' }, dogs)).toEqual({
			quantifier: 'All',
			subject: 'dogs',
			copula: 'are not',
			predicate: 'animals'
		});
		expect(partsOfBuild({ quantifier: 'ningun', copula: 'negative' }, null)).toEqual({
			quantifier: 'No',
			subject: 'S',
			copula: 'are not',
			predicate: 'P'
		});
	});

	it('labels the pieces', () => {
		expect(quantifierText('todo')).toBe('All');
		expect(quantifierText('ningun')).toBe('No');
		expect(quantifierText('algun')).toBe('Some');
		expect(copulaText('affirmative')).toBe('are');
		expect(copulaText('negative')).toBe('are not');
	});
});

describe('grammar', () => {
	it('writes the pieces the same whatever the build and the pair', () => {
		expect(grammar.copulaText('affirmative', { quantifier: 'ningun', copula: null }, dogs)).toBe(
			'are'
		);
		expect(grammar.copulaText('negative', { quantifier: null, copula: null }, null)).toBe(
			'are not'
		);
		expect(grammar.quantifierText('todo', cats)).toBe('All');
		expect(grammar.sentence('O', cats)).toBe('Some cats are not white');
	});

	it('refuses a pair without English forms', () => {
		expect(() => grammar.sentence('A', neutral)).toThrow(/neutral/);
		expect(() => grammar.partsOf('A', neutral)).toThrow(/neutral/);
		expect(() => grammar.partsOfBuild({ quantifier: null, copula: null }, neutral)).toThrow(
			/neutral/
		);
		expect(() => grammar.quantifierText('todo', neutral)).toThrow(/neutral/);
		expect(() =>
			grammar.copulaText('affirmative', { quantifier: null, copula: null }, neutral)
		).toThrow(/neutral/);
	});
});
