import { describe, expect, it } from 'vitest';
import {
	copulaText,
	grammar,
	partsOfBuild,
	quantifierText,
	sentence,
	spanishNoun,
	spanishPair,
	type SpanishNoun,
	type SpanishPair
} from './grammar';

const atenienses: SpanishPair = {
	id: 'atenienses-griegos',
	subject: { sg: 'ateniense', pl: 'atenienses', gender: 'm' },
	predicate: { sg: 'griego', pl: 'griegos' },
	materia: 'necessary'
};

const ballenas: SpanishPair = {
	id: 'ballenas-mamiferos',
	subject: { sg: 'ballena', pl: 'ballenas', gender: 'f' },
	predicate: { sg: 'mamífero', pl: 'mamíferos' },
	materia: 'necessary'
};

const sentados: SpanishPair = {
	id: 'hombres-sentados',
	subject: { sg: 'hombre', pl: 'hombres', gender: 'm' },
	predicate: { sg: 'sentado', pl: 'sentados' },
	copula: 'estar',
	materia: 'contingent'
};

describe('abstract forms', () => {
	it('are singular, as in the course notes', () => {
		expect(sentence('A', null)).toBe('Todo S es P');
		expect(sentence('E', null)).toBe('Ningún S es P');
		expect(sentence('I', null)).toBe('Algún S es P');
		expect(sentence('O', null)).toBe('Algún S no es P');
	});
});

describe('concrete forms', () => {
	it('are plural except E', () => {
		expect(sentence('A', atenienses)).toBe('Todos los atenienses son griegos');
		expect(sentence('E', atenienses)).toBe('Ningún ateniense es griego');
		expect(sentence('I', atenienses)).toBe('Algunos atenienses son griegos');
		expect(sentence('O', atenienses)).toBe('Algunos atenienses no son griegos');
	});

	it('agree with a feminine subject', () => {
		expect(sentence('A', ballenas)).toBe('Todas las ballenas son mamíferos');
		expect(sentence('E', ballenas)).toBe('Ninguna ballena es mamífero');
		expect(sentence('I', ballenas)).toBe('Algunas ballenas son mamíferos');
		expect(sentence('O', ballenas)).toBe('Algunas ballenas no son mamíferos');
	});

	it('use estar when the pair asks for it', () => {
		expect(sentence('A', sentados)).toBe('Todos los hombres están sentados');
		expect(sentence('E', sentados)).toBe('Ningún hombre está sentado');
		expect(sentence('O', sentados)).toBe('Algunos hombres no están sentados');
	});
});

describe('builder', () => {
	it('shows open slots and follows the number of the quantifier', () => {
		const empty = partsOfBuild({ quantifier: null, copula: null }, atenienses);
		expect(empty).toEqual({
			quantifier: null,
			subject: 'atenienses',
			copula: null,
			predicate: 'griegos',
			number: 'pl'
		});

		const ningun = partsOfBuild({ quantifier: 'ningun', copula: 'negative' }, atenienses);
		expect(ningun).toEqual({
			quantifier: 'Ningún',
			subject: 'ateniense',
			copula: 'no es',
			predicate: 'griego',
			number: 'sg'
		});
	});

	it('labels the pieces', () => {
		expect(quantifierText('todo', null)).toBe('Todo');
		expect(quantifierText('todo', ballenas)).toBe('Todas las');
		expect(quantifierText('algun', atenienses)).toBe('Algunos');
		expect(copulaText('negative', 'pl', null)).toBe('no son');
		expect(copulaText('affirmative', 'sg', sentados)).toBe('está');
	});
});

describe('guards', () => {
	it('return a Spanish pair or noun as it is', () => {
		expect(spanishPair(null)).toBe(null);
		expect(spanishPair(ballenas)).toBe(ballenas);
		const noun: SpanishNoun = { sg: 'ballena', pl: 'ballenas', gender: 'f' };
		expect(spanishNoun(noun)).toBe(noun);
	});

	it('refuse a neutral pair or noun', () => {
		expect(() => spanishPair({ id: 'neutral', materia: 'necessary' })).toThrow(/neutral/);
		expect(() => spanishNoun({ sg: 'neutral', pl: 'neutrals' })).toThrow(/neutral/);
		expect(() => grammar.sentence('A', { id: 'neutral', materia: 'necessary' })).toThrow(/neutral/);
	});
});
