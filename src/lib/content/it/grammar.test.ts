import { describe, expect, it } from 'vitest';
import { copulaText, grammar, partsOfBuild, quantifierText, sentence } from './grammar';
import type { ItalianPair } from './nouns';

const cani: ItalianPair = {
	id: 'cani-animali',
	subject: { sg: 'cane', pl: 'cani', gender: 'm' },
	predicate: { sg: 'animale', pl: 'animali' },
	materia: 'necessary'
};

const balene: ItalianPair = {
	id: 'balene-mammiferi',
	subject: { sg: 'balena', pl: 'balene', gender: 'f' },
	predicate: { sg: 'mammifero', pl: 'mammiferi' },
	materia: 'necessary'
};

const studenti: ItalianPair = {
	id: 'studenti-pigri',
	subject: { sg: 'studente', pl: 'studenti', gender: 'm' },
	predicate: { sg: 'pigro', pl: 'pigri' },
	materia: 'contingent'
};

describe('abstract forms', () => {
	it('are singular, as in the course notes', () => {
		expect(sentence('A', null)).toBe('Ogni S è P');
		expect(sentence('E', null)).toBe('Nessun S è P');
		expect(sentence('I', null)).toBe('Qualche S è P');
		expect(sentence('O', null)).toBe('Qualche S non è P');
	});
});

describe('concrete forms', () => {
	it('are plural except E', () => {
		expect(sentence('A', cani)).toBe('Tutti i cani sono animali');
		expect(sentence('E', cani)).toBe('Nessun cane è animale');
		expect(sentence('I', cani)).toBe('Alcuni cani sono animali');
		expect(sentence('O', cani)).toBe('Alcuni cani non sono animali');
	});

	it('agree with a feminine subject', () => {
		expect(sentence('A', balene)).toBe('Tutte le balene sono mammiferi');
		expect(sentence('E', balene)).toBe('Nessuna balena è mammifero');
		expect(sentence('I', balene)).toBe('Alcune balene sono mammiferi');
		expect(sentence('O', balene)).toBe('Alcune balene non sono mammiferi');
	});

	it('take «gli» and «Nessuno» before s and a consonant', () => {
		expect(sentence('A', studenti)).toBe('Tutti gli studenti sono pigri');
		expect(sentence('E', studenti)).toBe('Nessuno studente è pigro');
		expect(sentence('I', studenti)).toBe('Alcuni studenti sono pigri');
		expect(sentence('O', studenti)).toBe('Alcuni studenti non sono pigri');
	});

	it('refuse a feminine subject that begins with a vowel', () => {
		const api: ItalianPair = {
			id: 'api-insetti',
			subject: { sg: 'ape', pl: 'api', gender: 'f' },
			predicate: { sg: 'insetto', pl: 'insetti' },
			materia: 'necessary'
		};
		expect(() => sentence('E', api)).toThrow(/Nessun'/);
	});
});

describe('builder', () => {
	it('shows open slots and follows the number of the quantifier', () => {
		const empty = partsOfBuild({ quantifier: null, copula: null }, cani);
		expect(empty).toEqual({
			quantifier: null,
			subject: 'cani',
			copula: null,
			predicate: 'animali',
			number: 'pl'
		});

		const letters = partsOfBuild({ quantifier: null, copula: null }, null);
		expect(letters).toEqual({
			quantifier: null,
			subject: 'S',
			copula: null,
			predicate: 'P',
			number: 'sg'
		});

		const nessuno = partsOfBuild({ quantifier: 'ningun', copula: null }, studenti);
		expect(nessuno).toEqual({
			quantifier: 'Nessuno',
			subject: 'studente',
			copula: null,
			predicate: 'pigro',
			number: 'sg'
		});
	});

	it('renders the two non-canonical combinations', () => {
		expect(partsOfBuild({ quantifier: 'todo', copula: 'negative' }, null)).toEqual({
			quantifier: 'Ogni',
			subject: 'S',
			copula: 'non è',
			predicate: 'P',
			number: 'sg'
		});
		expect(partsOfBuild({ quantifier: 'ningun', copula: 'negative' }, null)).toEqual({
			quantifier: 'Nessun',
			subject: 'S',
			copula: 'non è',
			predicate: 'P',
			number: 'sg'
		});
		expect(partsOfBuild({ quantifier: 'todo', copula: 'negative' }, cani)).toEqual({
			quantifier: 'Tutti i',
			subject: 'cani',
			copula: 'non sono',
			predicate: 'animali',
			number: 'pl'
		});
		expect(partsOfBuild({ quantifier: 'ningun', copula: 'negative' }, cani)).toEqual({
			quantifier: 'Nessun',
			subject: 'cane',
			copula: 'non è',
			predicate: 'animale',
			number: 'sg'
		});
	});

	it('labels the pieces', () => {
		expect(quantifierText('todo', null)).toBe('Ogni');
		expect(quantifierText('ningun', null)).toBe('Nessun');
		expect(quantifierText('algun', null)).toBe('Qualche');
		expect(quantifierText('todo', balene)).toBe('Tutte le');
		expect(quantifierText('todo', studenti)).toBe('Tutti gli');
		expect(quantifierText('ningun', balene)).toBe('Nessuna');
		expect(quantifierText('algun', cani)).toBe('Alcuni');
		expect(quantifierText('algun', balene)).toBe('Alcune');
		expect(copulaText('affirmative', 'sg')).toBe('è');
		expect(copulaText('negative', 'sg')).toBe('non è');
		expect(copulaText('affirmative', 'pl')).toBe('sono');
		expect(copulaText('negative', 'pl')).toBe('non sono');
	});

	it('gives the copula in the number of the quantifier chosen so far', () => {
		const copula = (quantifier: 'todo' | 'ningun' | 'algun' | null, terms: ItalianPair | null) =>
			grammar.copulaText('affirmative', { quantifier, copula: null }, terms);
		expect(copula(null, cani)).toBe('sono');
		expect(copula('todo', cani)).toBe('sono');
		expect(copula('algun', cani)).toBe('sono');
		expect(copula('ningun', cani)).toBe('è');
		expect(copula(null, null)).toBe('è');
		expect(copula('todo', null)).toBe('è');
		expect(grammar.copulaText('negative', { quantifier: 'ningun', copula: null }, balene)).toBe(
			'non è'
		);
	});
});

describe('the grammar', () => {
	it('writes through the neutral interface as through its own functions', () => {
		expect(grammar.sentence('A', cani)).toBe(sentence('A', cani));
		expect(grammar.partsOf('E', balene)).toEqual(
			partsOfBuild({ quantifier: 'ningun', copula: 'affirmative' }, balene)
		);
		expect(grammar.quantifierText('todo', studenti)).toBe('Tutti gli');
		expect(grammar.sentence('O', null)).toBe('Qualche S non è P');
	});

	it('refuses a pair without Italian forms', () => {
		const neutral = { id: 'neutral', materia: 'necessary' } as const;
		expect(() => grammar.sentence('A', neutral)).toThrow(/neutral/);
		expect(() => grammar.partsOf('A', neutral)).toThrow(/no Italian forms/);
		expect(() => grammar.quantifierText('todo', neutral)).toThrow(/no Italian forms/);
		expect(() =>
			grammar.copulaText('affirmative', { quantifier: null, copula: null }, neutral)
		).toThrow(/no Italian forms/);
	});
});
