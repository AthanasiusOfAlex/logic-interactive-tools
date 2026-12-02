import { describe, expect, it } from 'vitest';
import { othersOf, SPECIES, type Species } from '../logic/proposition';
import { sentence } from '../logic/render';
import { infer, MATERIAS, type RuleId, type TruthValue } from '../logic/square';
import { cuadro } from './cuadro';
import { terminos } from './terminos';

/** Every string reachable in a value, with its path, skipping functions. */
function stringsIn(value: unknown, path = ''): [string, string][] {
	if (typeof value === 'string') return [[path, value]];
	if (Array.isArray(value)) return value.flatMap((item, i) => stringsIn(item, `${path}[${i}]`));
	if (value !== null && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, item]) => stringsIn(item, `${path}.${key}`));
	}
	return [];
}

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, where).not.toMatch(/\s{2,}/);
}

const VALUES: readonly TruthValue[] = ['V', 'F'];

describe('terminos', () => {
	it('has unique ids in lowercase kebab-case without accents', () => {
		const ids = terminos.map((pair) => pair.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const id of ids) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
	});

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

describe('cuadro', () => {
	it('has no empty or untrimmed strings', () => {
		for (const [path, text] of stringsIn(cuadro)) expectClean(text, path);
	});

	it('gives each species a name and an abstract form', () => {
		for (const s of SPECIES) {
			expect(cuadro.species[s].form).toMatch(/^«.+»$/);
		}
	});

	it('explains every rule for every (given, target) pair that uses it', () => {
		const seen = new Set<RuleId>();
		for (const given of SPECIES) {
			for (const target of othersOf(given)) {
				for (const value of VALUES) {
					const { rule } = infer(given, value, target);
					seen.add(rule);
					const text = cuadro.rules[rule](given, target, value);
					expectClean(text, `${rule} ${given}→${target}`);
					expect(text).toContain(given);
					expect(text).toContain(target);
				}
			}
		}
		expect(seen.size).toBe(Object.keys(cuadro.rules).length);
	});

	it('states the case at hand in the contradictory rule', () => {
		expect(cuadro.rules.contradictory('A', 'O', 'F')).toContain('Como A es falsa, O es verdadera.');
		expect(cuadro.rules.contradictory('E', 'I', 'V')).toContain('Como E es verdadera, I es falsa.');
	});

	it('writes «e» instead of «y» before the letter I', () => {
		expect(cuadro.rules.contradictory('E', 'I', 'F')).toMatch(/^E e I son contradictorias/);
		expect(cuadro.rules['subcontrary-from-false']('O', 'I', 'F')).toMatch(
			/^O e I son subcontrarias/
		);
		expect(cuadro.rules.contradictory('I', 'E', 'V')).toMatch(/^I y E son contradictorias/);
	});

	it('gives clean text for every inferred value of every corner', () => {
		for (const s of SPECIES) {
			expectClean(cuadro.infer.answering(s), s);
			for (const value of ['V', 'F', 'ind'] as const)
				expectClean(cuadro.infer.valueOf(s, value), s);
		}
	});

	it('names the relation of each species to each other', () => {
		const expected: Record<Species, Partial<Record<Species, string>>> = {
			A: { E: 'contraria', I: 'subalternante', O: 'contradictoria' },
			E: { A: 'contraria', I: 'contradictoria', O: 'subalternante' },
			I: { A: 'subalternada', E: 'contradictoria', O: 'subcontraria' },
			O: { A: 'contradictoria', E: 'subalternada', I: 'subcontraria' }
		};
		let count = 0;
		for (const target of SPECIES) {
			for (const given of othersOf(target)) {
				// «target es la ___ de given»
				expect(cuadro.relationOf(target, given), `${target} / ${given}`).toBe(
					expected[target][given]
				);
				count++;
			}
		}
		expect(count).toBe(12);
	});

	it('gives clean feedback for every build verdict', () => {
		for (const given of SPECIES) {
			for (const target of othersOf(given)) {
				expectClean(cuadro.build.correct(target, given), `correct ${given}→${target}`);
				for (const built of SPECIES.filter((s) => s !== target)) {
					expectClean(cuadro.build.wrong(target, given, built), `wrong ${given}→${target}`);
				}
			}
		}
	});

	it('gives clean text for every truth value and materia', () => {
		for (const value of VALUES) {
			expectClean(cuadro.infer.given(value), value);
			for (const materia of MATERIAS)
				expectClean(cuadro.infer.materiaAside(materia, value), materia);
		}
	});
});
