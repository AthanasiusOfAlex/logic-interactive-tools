import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../logic/proposition';
import { MATERIAS } from '../../logic/square';
import { describePairs } from '../testing/bank';
import { grammar, sentence } from './grammar';
import { terminos } from './terminos';

/** The only words of the bank that take a capital: nationalities and the like. */
const PROPER = new Set(['Athenian', 'Athenians', 'Greeks']);

describePairs(terminos, grammar);

describe('terminos', () => {
	it('has exactly ten pairs of each materia', () => {
		for (const materia of MATERIAS) {
			expect(terminos.filter((pair) => pair.materia === materia).length, materia).toBe(10);
		}
	});

	it('has clean forms: trimmed, lower case but for proper words, no final punctuation', () => {
		const capitalised = new Set<string>();
		for (const pair of terminos) {
			for (const form of [pair.subject.sg, pair.subject.pl, pair.predicate]) {
				expect(form, pair.id).not.toBe('');
				expect(form, pair.id).toBe(form.trim());
				expect(form, pair.id).not.toMatch(/\s{2,}/);
				expect(form, pair.id).not.toMatch(/\p{P}$/u);
				for (const word of form.split(' ')) {
					if (word === word.toLowerCase()) continue;
					expect(PROPER.has(word), `${pair.id}: «${word}»`).toBe(true);
					capitalised.add(word);
				}
			}
		}
		// The list is exact: a proper word that has left the bank leaves it too.
		expect([...capitalised].sort()).toEqual([...PROPER].sort());
	});

	it('prints the four sentences of every pair for review', () => {
		const rows = terminos.map((pair) => [
			pair.id,
			pair.materia,
			...SPECIES.map((s) => sentence(s, pair))
		]);
		const header = ['id', 'materia', ...SPECIES];
		const table = [header, ...rows];
		const widths = header.map((_, col) => Math.max(...table.map((row) => row[col].length)));
		const lines = table.map((row) => row.map((cell, col) => cell.padEnd(widths[col])).join(' | '));
		lines.splice(1, 0, widths.map((w) => '-'.repeat(w)).join('-|-'));
		console.log(`\n${lines.join('\n')}\n`);
		expect(rows.length).toBe(30);
	});
});
