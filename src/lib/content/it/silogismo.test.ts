import { describe, expect, it } from 'vitest';
import { categorical, type TermId } from '../../logic/syllogism';
import type { ItalianNoun, ItalianTriple } from './nouns';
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

const m = (sg: string, pl: string): ItalianNoun => ({ sg, pl, gender: 'm' });
const f = (sg: string, pl: string): ItalianNoun => ({ sg, pl, gender: 'f' });

/** A triple made up for the wording alone; its extensions are not read. */
const made = (S: ItalianNoun, M: ItalianNoun, P: ItalianNoun): ItalianTriple => ({
	id: [S, M, P].map((n) => n.sg).join('-'),
	terms: { S, M, P },
	extensions: { SM: 'within', MP: 'within', SP: 'within' }
});

const ternaById = (id: string): ItalianTriple => {
	const found = ternas.find((t) => t.id === id);
	if (found === undefined) throw new Error(`No triple ${id}`);
	return found;
};

describe('the wording of a proposition', () => {
	it('writes the four species over S, M and P, singular', () => {
		expect(sentence(categorical('A', 'S', 'P'))).toBe('Ogni S è P');
		expect(sentence(categorical('E', 'P', 'M'))).toBe('Nessun P è M');
		expect(sentence(categorical('I', 'M', 'S'))).toBe('Qualche M è S');
		expect(sentence(categorical('O', 'S', 'P'))).toBe('Qualche S non è P');
		expect(quoted(categorical('O', 'S', 'P'))).toBe('«Qualche S non è P»');
		expect(parts(categorical('O', 'M', 'P'))).toEqual({
			quantifier: 'Qualche',
			subject: 'M',
			subjectText: 'M',
			copula: 'non è',
			predicate: 'P',
			predicateText: 'P'
		});
	});
});

describe('the wording of a proposition with concrete terms', () => {
	const balene = ternaById('balena-mammifero-pesce');
	const gatti = ternaById('animale-gatto-felino');
	const dogs = made(m('cane', 'cani'), m('animale', 'animali'), m('gatto', 'gatti'));
	const students = made(m('studente', 'studenti'), f('balena', 'balene'), m('zaino', 'zaini'));

	it('writes the four species: plural, except E, as the glossary does', () => {
		expect(sentence(categorical('A', 'S', 'M'), dogs)).toBe('Tutti i cani sono animali');
		expect(sentence(categorical('E', 'S', 'P'), dogs)).toBe('Nessun cane è gatto');
		expect(sentence(categorical('I', 'P', 'S'), dogs)).toBe('Alcuni gatti sono cani');
		expect(sentence(categorical('O', 'P', 'S'), dogs)).toBe('Alcuni gatti non sono cani');
	});

	it('fits the quantifier to the subject noun', () => {
		expect(sentence(categorical('A', 'M', 'P'), gatti)).toBe('Tutti i gatti sono felini');
		expect(sentence(categorical('A', 'M', 'S'), dogs)).toBe('Tutti gli animali sono cani');
		expect(sentence(categorical('A', 'S', 'P'), students)).toBe('Tutti gli studenti sono zaini');
		expect(sentence(categorical('E', 'S', 'P'), students)).toBe('Nessuno studente è zaino');
		expect(sentence(categorical('E', 'P', 'S'), students)).toBe('Nessuno zaino è studente');
		expect(sentence(categorical('E', 'M', 'P'), dogs)).toBe('Nessun animale è gatto');
		expect(sentence(categorical('A', 'S', 'M'), balene)).toBe('Tutte le balene sono mammiferi');
		expect(sentence(categorical('E', 'S', 'P'), balene)).toBe('Nessuna balena è pesce');
		expect(sentence(categorical('I', 'S', 'M'), balene)).toBe('Alcune balene sono mammiferi');
		expect(sentence(categorical('O', 'S', 'P'), balene)).toBe('Alcune balene non sono pesci');
		expect(sentence(categorical('O', 'S', 'M'), gatti)).toBe('Alcuni animali non sono gatti');
	});

	it('gives a predicate noun its own gender and the number of the proposition', () => {
		expect(sentence(categorical('A', 'S', 'M'), students)).toBe('Tutti gli studenti sono balene');
		expect(sentence(categorical('E', 'S', 'M'), students)).toBe('Nessuno studente è balena');
		expect(sentence(categorical('I', 'M', 'S'), students)).toBe('Alcune balene sono studenti');
		expect(sentence(categorical('E', 'P', 'M'), balene)).toBe('Nessun pesce è mammifero');
		expect(quoted(categorical('E', 'M', 'P'), balene)).toBe('«Nessun mammifero è pesce»');
	});

	it('keeps the roles of the terms in the parts, and gives the words apart', () => {
		expect(parts(categorical('O', 'S', 'P'), balene)).toEqual({
			quantifier: 'Alcune',
			subject: 'S',
			subjectText: 'balene',
			copula: 'non sono',
			predicate: 'P',
			predicateText: 'pesci'
		});
		expect(parts(categorical('E', 'S', 'P'), students)).toEqual({
			quantifier: 'Nessuno',
			subject: 'S',
			subjectText: 'studente',
			copula: 'è',
			predicate: 'P',
			predicateText: 'zaino'
		});
	});

	it('leaves the abstract wording as it was', () => {
		expect(parts(categorical('A', 'S', 'P'), null)).toEqual(parts(categorical('A', 'S', 'P')));
		expect(sentence(categorical('E', 'P', 'M'), null)).toBe('Nessun P è M');
	});

	it('refuses a noun without gender, and a feminine noun that begins with a vowel', () => {
		const neutral = {
			id: 'x',
			terms: { S: { sg: 'dog', pl: 'dogs' }, M: m('cane', 'cani'), P: m('gatto', 'gatti') },
			extensions: { SM: 'within', MP: 'within', SP: 'within' }
		} as const;
		expect(() => sentence(categorical('A', 'S', 'P'), neutral)).toThrow(/no gender/);
		const ape = made(f('ape', 'api'), m('insetto', 'insetti'), m('ragno', 'ragni'));
		expect(sentence(categorical('A', 'S', 'M'), ape)).toBe('Tutte le api sono insetti');
		expect(() => sentence(categorical('E', 'S', 'P'), ape)).toThrow(/Nessun'/);
	});
});

describe('a term mentioned alone', () => {
	const gatti = ternaById('animale-gatto-felino');
	const balene = ternaById('balena-mammifero-pesce');

	it('is the letter, or the singular noun in guillemets', () => {
		expect(termName('M')).toBe('M');
		expect(termName('M', null)).toBe('M');
		expect(termName('M', gatti)).toBe('«gatto»');
		expect(`il medio ${termName('M', balene)}`).toBe('il medio «mammifero»');
	});

	it('is taken as «il termine …», so that a participle agrees with «termine»', () => {
		expect(termTaken('P', null)).toBe('P');
		expect(termTaken('S', balene)).toBe('il termine «balena»');
		expect(termTaken('M', balene)).toBe('il termine «mammifero»');
	});

	it('is a piece of the conclusion builder: the letter, or the singular noun', () => {
		expect(piece('S', null)).toBe('S');
		expect(piece('S', balene)).toBe('balena');
		expect(piece('P', gatti)).toBe('felino');
	});
});

describe('the labels', () => {
	it('names the roles of the rows', () => {
		expect(roles).toEqual({ major: 'Maggiore', minor: 'Minore', conclusion: 'Concl.' });
		expect(rolesFull).toEqual({ major: 'Maggiore', minor: 'Minore', conclusion: 'Conclusione' });
		expect(the).toEqual({
			major: 'la maggiore',
			minor: 'la minore',
			conclusion: 'la conclusione'
		});
	});

	it('names the terms', () => {
		expect(terms).toEqual({ S: 'termine minore', M: 'medio', P: 'termine maggiore' });
	});

	it('names the figures', () => {
		expect(ordinals).toEqual({ 1: '1ª', 2: '2ª', 3: '3ª', 4: '4ª' });
		expect(figureLabel(1)).toBe('1ª figura');
		expect(figureLabel(4)).toBe('4ª figura');
		expect(figureNames).toEqual({
			1: 'Prima figura',
			2: 'Seconda figura',
			3: 'Terza figura',
			4: 'Quarta figura'
		});
	});

	it('labels the legend of the terms, with letters and with nouns', () => {
		const gatti = ternaById('animale-gatto-felino');
		expect(termLabel('S')).toBe('S, termine minore');
		expect(termLabel('M')).toBe('M, medio');
		expect(termLabel('S', gatti)).toBe('animale, termine minore');
		const letters: [TermId, string][] = [
			['S', 'termine minore'],
			['M', 'medio'],
			['P', 'termine maggiore']
		];
		for (const [t, role] of letters) expect(legendEntry(t)).toEqual({ term: t, role });
		expect(legendEntry('S', gatti)).toEqual({ term: 'animale', role: '· termine minore' });
		expect(legendEntry('P', gatti)).toEqual({ term: 'felino', role: '· termine maggiore' });
	});
});
