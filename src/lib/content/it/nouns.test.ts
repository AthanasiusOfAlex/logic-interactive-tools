import { describe, expect, it } from 'vitest';
import { alcuni, italianNoun, italianPair, nessun, tutti, type ItalianNoun } from './nouns';

const m = (sg: string, pl: string): ItalianNoun => ({ sg, pl, gender: 'm' });
const f = (sg: string, pl: string): ItalianNoun => ({ sg, pl, gender: 'f' });

describe('the quantifiers that follow the noun', () => {
	it.each([
		[m('cane', 'cani'), 'Tutti i', 'Nessun', 'Alcuni'],
		[m('animale', 'animali'), 'Tutti gli', 'Nessun', 'Alcuni'],
		[m('uomo', 'uomini'), 'Tutti gli', 'Nessun', 'Alcuni'],
		[m('studente', 'studenti'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('zaino', 'zaini'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('gnomo', 'gnomi'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('psicologo', 'psicologi'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('xilofono', 'xilofoni'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('yogurt', 'yogurt'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('iato', 'iati'), 'Tutti gli', 'Nessuno', 'Alcuni'],
		[m('hotel', 'hotel'), 'Tutti gli', 'Nessun', 'Alcuni'],
		[m('sasso', 'sassi'), 'Tutti i', 'Nessun', 'Alcuni'],
		[m('insetto', 'insetti'), 'Tutti gli', 'Nessun', 'Alcuni'],
		[m('quadrato', 'quadrati'), 'Tutti i', 'Nessun', 'Alcuni'],
		[f('balena', 'balene'), 'Tutte le', 'Nessuna', 'Alcune'],
		[f('stella', 'stelle'), 'Tutte le', 'Nessuna', 'Alcune'],
		[f('virtù', 'virtù'), 'Tutte le', 'Nessuna', 'Alcune']
	])('%o', (noun, all, none, some) => {
		expect(tutti(noun)).toBe(all);
		expect(nessun(noun)).toBe(none);
		expect(alcuni(noun)).toBe(some);
	});

	it('refuses a feminine noun that begins with a vowel', () => {
		expect(() => nessun(f('ape', 'api'))).toThrow(/Nessun'/);
		expect(() => nessun(f('isola', 'isole'))).toThrow();
		expect(tutti(f('ape', 'api'))).toBe('Tutte le');
	});
});

describe('the guards', () => {
	it('give back an Italian noun and pair, and refuse what is not', () => {
		const cane = m('cane', 'cani');
		expect(italianNoun(cane)).toBe(cane);
		expect(() => italianNoun({ sg: 'dog', pl: 'dogs' })).toThrow(/no gender/);
		expect(italianPair(null)).toBeNull();
		expect(() => italianPair({ id: 'x', materia: 'necessary' })).toThrow(/no Italian forms/);
	});
});
