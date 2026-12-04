import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../logic/proposition';
import { MATERIAS } from '../../logic/square';
import { describePairs } from '../testing/bank';
import { grammar, sentence } from './grammar';
import { terminos } from './terminos';

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, where).not.toMatch(/\s{2,}/);
}

/** As in nouns.ts: an initial h is silent. */
const VOWEL = /^h?[aeiouàèéìòù]/i;

describePairs(terminos, grammar);

describe('terminos', () => {
	it('has exactly ten pairs of each materia', () => {
		for (const materia of MATERIAS) {
			expect(terminos.filter((pair) => pair.materia === materia).length, materia).toBe(10);
		}
	});

	it('has clean forms: trimmed, lowercase initial, no final punctuation', () => {
		for (const pair of terminos) {
			const forms = [pair.subject.sg, pair.subject.pl, pair.predicate.sg, pair.predicate.pl];
			for (const form of forms) {
				expectClean(form, pair.id);
				expect(form, pair.id).not.toMatch(/^\p{Lu}/u);
				expect(form, pair.id).not.toMatch(/\p{P}$/u);
			}
		}
	});

	it("has no feminine subject that begins with a vowel («Nessun'» has no space)", () => {
		for (const pair of terminos) {
			if (pair.subject.gender === 'f') expect(pair.subject.sg, pair.id).not.toMatch(VOWEL);
		}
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
