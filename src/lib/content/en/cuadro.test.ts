/**
 * The English shell, progress text and square: the counterpart of the `cuadro`
 * part of es/content.test.ts, with the checks of the shell and the progress
 * text, and a printout of every string for the author to read
 * (`npx vitest run src/lib/content/en/cuadro.test.ts --silent=false`).
 */

import { describe, expect, it } from 'vitest';
import { othersOf, SPECIES, type Species } from '../../logic/proposition';
import { infer, MATERIAS, type RuleId, type TruthValue } from '../../logic/square';
import { TERMS } from '../../logic/syllogism';
import type { Noun, TermTriple } from '../../logic/triples';
import * as spanish from '../es/shell';
import { asWord, stringsIn } from '../testing/texts';
import { cuadro } from './cuadro';
import { sentence } from './grammar';
import { english } from './index';
import { progreso } from './progreso';
import { cuadroModes, reduccionModes, resolucionModes, shell, tools } from './shell';

const VALUES: readonly TruthValue[] = ['V', 'F'];

const formsOf = (n: Noun) => [...new Set([n.sg, n.pl])];
const nounsOf = (t: TermTriple) => TERMS.map((id) => t.terms[id]);
const INFERRED = ['V', 'F', 'ind'] as const;

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, where).not.toMatch(/\s{2,}/);
	expect(text, where).not.toMatch(/undefined|\[object|NaN/);
	// English quotation marks only, and balanced.
	expect(text, where).not.toMatch(/[«»"]/);
	// The marks of `ui.quotes` stand alone; every other text closes what it opens.
	if (!where.startsWith('.ui.quotes')) {
		expect((text.match(/“/g) ?? []).length, where).toBe((text.match(/”/g) ?? []).length);
	}
	// With S and P, a lone capital S, M or P is a term; the square has no M.
	expect(text, where).not.toMatch(/(?<!\p{L})M(?!\p{L})/u);
}

/** Every message the square can give, with where it comes from. */
function cuadroTexts(): [string, string][] {
	const out: [string, string][] = stringsIn(cuadro);
	const add = (where: string, text: string) => out.push([where, text]);
	for (const given of SPECIES) {
		add(`ui.corner ${given}`, cuadro.ui.corner(given));
		add(`ui.corner ${given} given`, cuadro.ui.corner(given, cuadro.ui.given));
		add(`ui.forming ${given}`, cuadro.ui.forming(given));
		add(`infer.answering ${given}`, cuadro.infer.answering(given));
		for (const value of INFERRED)
			add(`infer.valueOf ${given} ${value}`, cuadro.infer.valueOf(given, value));
		for (const target of othersOf(given)) {
			add(`relationOf ${target}/${given}`, cuadro.relationOf(target, given));
			add(`ui.solutionItem ${given}→${target}`, cuadro.ui.solutionItem(target, given));
			add(`explore.relationLine ${target}/${given}`, cuadro.explore.relationLine(target, given));
			add(`build.correct ${given}→${target}`, cuadro.build.correct(target, given));
			for (const built of SPECIES.filter((s) => s !== target)) {
				add(
					`build.wrong ${given}→${target} built ${built}`,
					cuadro.build.wrong(target, given, built)
				);
			}
			for (const value of VALUES) {
				const { rule } = infer(given, value, target);
				add(`rules.${rule} ${given} ${value}→${target}`, cuadro.rules[rule](given, target, value));
			}
		}
	}
	for (const value of VALUES) {
		add(`infer.given ${value}`, cuadro.infer.given(value));
		for (const m of MATERIAS)
			add(`infer.materiaAside ${m} ${value}`, cuadro.infer.materiaAside(m, value));
	}
	return out;
}

/** The wording of the shell: the ids and the routes, which are Spanish, left out. */
const shellTexts = (): [string, string][] =>
	[
		...stringsIn(shell, 'shell'),
		...stringsIn(tools, 'tools'),
		...stringsIn(cuadroModes, 'cuadroModes'),
		...stringsIn(reduccionModes, 'reduccionModes'),
		...stringsIn(resolucionModes, 'resolucionModes')
	].filter(([path]) => !/\.(id|route)$/.test(path));

const progresoTexts = (): [string, string][] => [
	...stringsIn(progreso, 'progreso'),
	...[0, 1, 2, 3].flatMap((attempts) =>
		[0, 1, 2]
			.filter((correct) => correct <= attempts)
			.map((correct): [string, string] => [
				`progreso.summary(${attempts}, ${correct})`,
				progreso.summary(attempts, correct)
			])
	)
];

describe('cuadro', () => {
	it('has no empty or untrimmed strings, and every message is clean', () => {
		for (const [path, text] of cuadroTexts()) expectClean(text, path);
	});

	it('gives each species a name and its abstract form, written by the grammar', () => {
		for (const s of SPECIES) {
			expect(cuadro.species[s].name).not.toBe('');
			expect(cuadro.species[s].form).toBe(`“${sentence(s, null)}”`);
		}
		expect(cuadro.species.O.form).toBe('“Some S are not P”');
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
		expect(cuadro.rules.contradictory('A', 'O', 'F')).toContain('Since A is false, O is true.');
		expect(cuadro.rules.contradictory('E', 'I', 'V')).toContain('Since E is true, I is false.');
	});

	// The Spanish writes «e» before the letter I; English has one conjunction.
	it('joins two letters with “and”, whatever the second', () => {
		expect(cuadro.rules.contradictory('E', 'I', 'F')).toMatch(/^E and I are contradictories/);
		expect(cuadro.rules['subcontrary-from-false']('O', 'I', 'F')).toMatch(
			/^O and I are subcontraries/
		);
		expect(cuadro.rules.contradictory('I', 'E', 'V')).toMatch(/^I and E are contradictories/);
	});

	it('says that an undetermined value “remains undetermined”', () => {
		for (const rule of [
			'contrary-from-false',
			'subcontrary-from-true',
			'descent-from-false',
			'ascent-from-true'
		] as const) {
			expect(cuadro.rules[rule]('A', 'E', 'F'), rule).toContain('remains undetermined');
		}
		expect(cuadro.infer.valueOf('I', 'ind')).toBe('I remains undetermined.');
	});

	it('gives clean text for every inferred value of every corner', () => {
		for (const s of SPECIES) {
			expectClean(cuadro.infer.answering(s), s);
			for (const value of INFERRED) expectClean(cuadro.infer.valueOf(s, value), s);
		}
	});

	it('names the relation of each species to each other', () => {
		const expected: Record<Species, Partial<Record<Species, string>>> = {
			A: { E: 'contrary', I: 'superaltern', O: 'contradictory' },
			E: { A: 'contrary', I: 'contradictory', O: 'superaltern' },
			I: { A: 'subaltern', E: 'contradictory', O: 'subcontrary' },
			O: { A: 'contradictory', E: 'subaltern', I: 'subcontrary' }
		};
		let count = 0;
		for (const target of SPECIES) {
			for (const given of othersOf(target)) {
				// “target is the ___ of given”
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

	it('gives clean text for every truth value and matter', () => {
		for (const value of VALUES) {
			expectClean(cuadro.infer.given(value), value);
			for (const materia of MATERIAS)
				expectClean(cuadro.infer.materiaAside(materia, value), materia);
		}
	});

	it('writes T / F / Und. for the truth values', () => {
		expect(INFERRED.map((v) => cuadro.truth[v].short)).toEqual(['T', 'F', 'Und.']);
	});

	// The Spanish bans «distribuid» because it says «tomado universalmente»; the
	// English says distributed, so it bans the Spanish way of saying it.
	it('says “distributed”, never “taken universally” or “taken particularly”', () => {
		for (const [path, text] of cuadroTexts()) {
			expect(text, path).not.toMatch(/taken (universally|particularly)/i);
		}
		expect(cuadro.explore.euler.A).toContain('distributed');
	});

	it('speaks of enunciations, not propositions', () => {
		for (const [path, text] of [...cuadroTexts(), ...stringsIn(shell.cuadro)]) {
			expect(text, path).not.toMatch(/proposition/i);
		}
	});

	it('writes the example of the existential import through the grammar', () => {
		expect(cuadro.explore.existentialImport).toContain('“All S are P”');
		expect(cuadro.explore.existentialImport).toContain('“Some S are P”');
		expect(cuadro.explore.existentialImport).toContain('“All men are mortal”');
	});

	it('lets no sentence of the Euler texts begin with the article “A”', () => {
		for (const s of SPECIES) expect(cuadro.explore.euler[s]).not.toMatch(/(^|[.:] )A /);
	});
});

describe('shell', () => {
	it('has no empty or untrimmed strings', () => {
		for (const [path, text] of shellTexts()) expectClean(text, path);
	});

	it('gives every tool and every mode a title and a description', () => {
		for (const entry of [...tools, ...cuadroModes, ...reduccionModes, ...resolucionModes]) {
			expect(entry.title, entry.id).not.toBe('');
			expect(entry.description, entry.id).not.toBe('');
		}
		for (const tool of tools) {
			expect(tool.short, tool.id).not.toBe('');
			expect(tool.unit, tool.id).toMatch(/^Unit \d · \d\.\d$/);
		}
	});

	it('keeps the ids, routes, numerals and availability of the Spanish', () => {
		const keys = <T extends { id: string; route: string; available: boolean }>(
			list: readonly T[]
		) => list.map(({ id, route, available }) => ({ id, route, available }));
		expect(keys(tools)).toEqual(keys(spanish.tools));
		expect(tools.map((t) => t.numeral)).toEqual(spanish.tools.map((t) => t.numeral));
		expect(keys(cuadroModes)).toEqual(keys(spanish.cuadroModes));
		expect(keys(reduccionModes)).toEqual(keys(spanish.reduccionModes));
		expect(keys(resolucionModes)).toEqual(keys(spanish.resolucionModes));
	});

	it('keeps the unit numbers of the course', () => {
		const digits = (s: string) => s.replace(/[^\d.]/g, '');
		expect(tools.map((t) => digits(t.unit))).toEqual(spanish.tools.map((t) => digits(t.unit)));
		for (const tool of ['cuadro', 'reduccion', 'resolucion'] as const) {
			expect(digits(shell[tool].eyebrow)).toBe(digits(spanish.es[tool].eyebrow));
		}
	});

	it('calls the third tool “Solving syllogisms”, never a resolution', () => {
		expect(shell.resolucion.heading).toBe('Solving syllogisms');
		expect(tools.find((t) => t.id === 'resolucion')?.title).toBe('Solving syllogisms');
		for (const [path, text] of shellTexts()) expect(text, path).not.toMatch(/resol/i);
	});

	it('keeps every form of the bank out of the shell of the syllogism', () => {
		const texts = shellTexts()
			.filter(([path]) => !/^(shell\.cuadro|cuadroModes|tools\[0\])/.test(path))
			.map(([, text]) => text);
		const forms = new Set(english.ternas.flatMap(nounsOf).flatMap(formsOf));
		for (const form of forms) {
			const hit = texts.find((text) => asWord(form).test(text));
			expect(hit, `“${form}” in: ${hit}`).toBeUndefined();
		}
	});

	it('is the shell of the English bundle', () => {
		expect(english.shell.app.langLabel).toBe('Language');
		expect(english.shell.tools).toBe(tools);
		expect(english.progreso).toBe(progreso);
	});
});

describe('progreso', () => {
	it('has no empty or untrimmed strings', () => {
		for (const [path, text] of progresoTexts()) expectClean(text, path);
	});

	it('sums up no exercise, one, and several', () => {
		expect(progreso.summary(0, 0)).toBe('You have not done any exercises yet.');
		expect(progreso.summary(1, 1)).toBe('1 exercise, 1 correct on the first attempt');
		expect(progreso.summary(1, 0)).toBe('1 exercise, 0 correct on the first attempt');
		expect(progreso.summary(3, 2)).toBe('3 exercises, 2 correct on the first attempt');
	});
});

describe('for review', () => {
	it('prints every string of the shell, the progress text and the square', () => {
		const sections: [string, [string, string][]][] = [
			['SHELL', shellTexts()],
			['PROGRESO', progresoTexts()],
			['CUADRO', cuadroTexts()]
		];
		const lines: string[] = [];
		for (const [title, entries] of sections) {
			lines.push('', `===== ${title} (${entries.length}) =====`);
			for (const [where, text] of entries) lines.push(`${where}\n    ${text}`);
		}
		console.log(lines.join('\n'));
		expect(lines.length).toBeGreaterThan(100);
	});
});
