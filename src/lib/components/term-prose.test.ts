import { describe, expect, it } from 'vitest';
import type { TermTriple } from '#lib/logic/triples.js';
import { splitProse, type Piece } from './term-prose.js';

/** S contains the form of M: «número par» must be found before «número». */
const triple: TermTriple = {
	id: 'fixture',
	terms: {
		S: { sg: 'número par', pl: 'números pares' },
		M: { sg: 'número', pl: 'números' },
		P: { sg: 'entero', pl: 'enteros' }
	},
	extensions: { SM: 'within', MP: 'overlaps', SP: 'overlaps' }
};

const termsOf = (pieces: Piece[]) => pieces.filter((p) => p.term).map((p) => [p.text, p.term]);
const joined = (pieces: Piece[]) => pieces.map((p) => p.text).join('');

describe('splitProse with S, M and P', () => {
	it('finds the letters standing alone', () => {
		expect(splitProse('El medio M está en S', null, 'es')).toEqual([
			{ text: 'El medio ' },
			{ text: 'M', term: 'M' },
			{ text: ' está en ' },
			{ text: 'S', term: 'S' },
			{ text: '' }
		]);
	});

	it('does not take a letter inside a word for a term', () => {
		for (const text of ['Sub-prae', 'Pista', 'MES']) {
			expect(splitProse(text, null, 'es')).toEqual([{ text }]);
		}
	});

	it('leaves text with no term whole', () => {
		expect(splitProse('Deshacer', null, 'es')).toEqual([{ text: 'Deshacer' }]);
	});
});

describe('splitProse with nouns', () => {
	it('finds both forms, with a capital initial too', () => {
		const pieces = splitProse('Enteros y algún entero.', triple, 'es');
		expect(termsOf(pieces)).toEqual([
			['Enteros', 'P'],
			['entero', 'P']
		]);
		expect(joined(pieces)).toBe('Enteros y algún entero.');
	});

	it('takes the longest form first when one contains another', () => {
		const pieces = splitProse(
			'Todo número par es número; los números pares son números.',
			triple,
			'es'
		);
		expect(termsOf(pieces)).toEqual([
			['número par', 'S'],
			['número', 'M'],
			['números pares', 'S'],
			['números', 'M']
		]);
	});

	it('does not take a form inside a longer word for a term', () => {
		expect(splitProse('Los enterosos', triple, 'es')).toEqual([{ text: 'Los enterosos' }]);
	});

	it('leaves text with no term whole, and ignores S, M and P', () => {
		expect(splitProse('El medio M está en S', triple, 'es')).toEqual([
			{ text: 'El medio M está en S' }
		]);
	});
});
