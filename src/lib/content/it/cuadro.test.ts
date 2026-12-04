import { describe, expect, it } from 'vitest';
import { othersOf, SPECIES, type Species } from '../../logic/proposition';
import { infer, MATERIAS, type RuleId, type TruthValue } from '../../logic/square';
import { TERMS } from '../../logic/syllogism';
import {
	cuadroModes as spanishCuadroModes,
	reduccionModes as spanishReduccionModes,
	resolucionModes as spanishResolucionModes,
	tools as spanishTools
} from '../es/shell';
import { asWord, stringsIn } from '../testing/texts';
import { cuadro } from './cuadro';
import { sentence } from './grammar';
import { italian } from './index';
import { progreso } from './progreso';
import { cuadroModes, reduccionModes, resolucionModes, shell, tools } from './shell';
import { terminos } from './terminos';
import { ternas } from './ternas';

function expectClean(text: string, where: string) {
	expect(text, where).not.toBe('');
	expect(text, where).toBe(text.trim());
	expect(text, where).not.toMatch(/\s{2,}/);
	expect(text, where).not.toMatch(/undefined|\[object|NaN/);
}

/** Italian quotation marks only, and balanced. */
function expectQuotes(text: string, where: string) {
	expect(text, where).not.toMatch(/["“”]/);
	const open = text.match(/«/g)?.length ?? 0;
	const close = text.match(/»/g)?.length ?? 0;
	expect(open, where).toBe(close);
}

const VALUES: readonly TruthValue[] = ['V', 'F'];
const INFERRED = ['V', 'F', 'ind'] as const;

/** Every text the square can show, with where it comes from. */
function squareTexts(): [string, string][] {
	const out: [string, string][] = stringsIn(cuadro).map(([path, text]) => [`cuadro${path}`, text]);
	for (const given of SPECIES) {
		for (const target of othersOf(given)) {
			for (const value of VALUES) {
				const { rule } = infer(given, value, target);
				out.push([
					`rule ${rule} ${given}=${value}→${target}`,
					cuadro.rules[rule](given, target, value)
				]);
			}
			out.push([`relationOf ${target}/${given}`, cuadro.relationOf(target, given)]);
			out.push([`build.correct ${given}→${target}`, cuadro.build.correct(target, given)]);
			for (const built of SPECIES.filter((s) => s !== target)) {
				out.push([
					`build.wrong ${given}→${target} built ${built}`,
					cuadro.build.wrong(target, given, built)
				]);
			}
			out.push([
				`explore.relationLine ${target}/${given}`,
				cuadro.explore.relationLine(target, given)
			]);
			out.push([`ui.solutionItem ${given}→${target}`, cuadro.ui.solutionItem(target, given)]);
		}
		out.push([`infer.answering ${given}`, cuadro.infer.answering(given)]);
		for (const value of INFERRED)
			out.push([`infer.valueOf ${given} ${value}`, cuadro.infer.valueOf(given, value)]);
		out.push([`ui.corner ${given}`, cuadro.ui.corner(given)]);
		out.push([`ui.corner ${given} given`, cuadro.ui.corner(given, cuadro.ui.given)]);
		for (const state of [cuadro.ui.status.correct, cuadro.ui.status.wrong])
			out.push([`ui.corner ${given} ${state}`, cuadro.ui.corner(given, state)]);
		out.push([`ui.forming ${given}`, cuadro.ui.forming(given)]);
	}
	for (const value of VALUES) {
		out.push([`infer.given ${value}`, cuadro.infer.given(value)]);
		for (const materia of MATERIAS)
			out.push([
				`infer.materiaAside ${materia} ${value}`,
				cuadro.infer.materiaAside(materia, value)
			]);
	}
	return out;
}

/** Every text of the shell and of the progress. */
function shellTexts(): [string, string][] {
	const out: [string, string][] = [
		...stringsIn(shell).map(([path, text]): [string, string] => [`shell${path}`, text]),
		...stringsIn(tools).map(([path, text]): [string, string] => [`tools${path}`, text]),
		...stringsIn(cuadroModes).map(([path, text]): [string, string] => [`cuadroModes${path}`, text]),
		...stringsIn(reduccionModes).map(([path, text]): [string, string] => [
			`reduccionModes${path}`,
			text
		]),
		...stringsIn(resolucionModes).map(([path, text]): [string, string] => [
			`resolucionModes${path}`,
			text
		]),
		...stringsIn(progreso).map(([path, text]): [string, string] => [`progreso${path}`, text])
	];
	for (const [attempts, correct] of [
		[0, 0],
		[1, 0],
		[1, 1],
		[3, 2],
		[5, 1]
	])
		out.push([`progreso.summary(${attempts}, ${correct})`, progreso.summary(attempts, correct)]);
	return out;
}

describe('cuadro', () => {
	it('has no empty or untrimmed strings', () => {
		for (const [path, text] of stringsIn(cuadro)) expectClean(text, path);
	});

	it('gives each species a name and an abstract form, as the grammar writes it', () => {
		for (const s of SPECIES) {
			expect(cuadro.species[s].form).toMatch(/^«.+»$/);
			expect(cuadro.species[s].form).toBe(`«${sentence(s, null)}»`);
		}
		expect(cuadro.species.A.form).toBe('«Ogni S è P»');
		expect(cuadro.species.O.form).toBe('«Qualche S non è P»');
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
		expect(cuadro.rules.contradictory('A', 'O', 'F')).toContain('Poiché A è falsa, O è vera.');
		expect(cuadro.rules.contradictory('E', 'I', 'V')).toContain('Poiché E è vera, I è falsa.');
	});

	it('writes «ed» instead of «e» before the letter E', () => {
		expect(cuadro.rules.contradictory('I', 'E', 'F')).toMatch(/^I ed E sono contraddittorie/);
		expect(cuadro.rules['contrary-from-true']('A', 'E', 'V')).toMatch(/^A ed E sono contrarie/);
		expect(cuadro.rules.contradictory('E', 'I', 'V')).toMatch(/^E e I sono contraddittorie/);
		expect(cuadro.rules['subcontrary-from-false']('O', 'I', 'F')).toMatch(
			/^O e I sono subcontrarie/
		);
	});

	it('gives clean text for every inferred value of every corner', () => {
		for (const s of SPECIES) {
			expectClean(cuadro.infer.answering(s), s);
			for (const value of INFERRED) expectClean(cuadro.infer.valueOf(s, value), s);
		}
	});

	it('elides the article before a name that begins with a vowel', () => {
		expect(cuadro.infer.answering('A')).toBe("Valore di A, l'universale affermativa");
		expect(cuadro.ui.forming('O')).toBe('Forma O, la particolare negativa');
	});

	it('names the relation of each species to each other', () => {
		const expected: Record<Species, Partial<Record<Species, string>>> = {
			A: { E: 'contraria', I: 'subalternante', O: 'contraddittoria' },
			E: { A: 'contraria', I: 'contraddittoria', O: 'subalternante' },
			I: { A: 'subalternata', E: 'contraddittoria', O: 'subcontraria' },
			O: { A: 'contraddittoria', E: 'subalternata', I: 'subcontraria' }
		};
		let count = 0;
		for (const target of SPECIES) {
			for (const given of othersOf(target)) {
				// «target è la ___ di given»: no name may need an elided article.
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

	it('quotes the example of the existential import as the grammar writes it', () => {
		const pair = terminos.find((p) => p.id === 'uomini-mortali');
		expect(pair).toBeDefined();
		expect(cuadro.explore.existentialImport).toContain(`«${sentence('A', pair ?? null)}»`);
	});

	it('speaks of enunciazioni, not proposizioni', () => {
		for (const [path, text] of squareTexts()) expect(text, path).not.toMatch(/proposizion/i);
	});

	it('uses Italian quotation marks, balanced, in every text', () => {
		expect(cuadro.ui.quotes).toEqual({ open: '«', close: '»' });
		for (const [path, text] of [...squareTexts(), ...shellTexts()]) {
			// The marks themselves are the one place where a guillemet stands alone.
			if (path.startsWith('cuadro.ui.quotes')) continue;
			expectQuotes(text, path);
		}
	});

	it('has no lone capital M, and no lone S or P outside the square', () => {
		for (const [path, text] of squareTexts())
			expect(text, path).not.toMatch(/(?<!\p{L})M(?!\p{L})/u);
		for (const [path, text] of shellTexts())
			expect(text, path).not.toMatch(/(?<!\p{L})[SMP](?!\p{L})/u);
	});

	it('is the square of the Italian bundle', () => {
		for (const [path, text] of stringsIn(cuadro))
			expect(stringsIn(italian.cuadro).find(([p]) => p === path)?.[1], path).toBe(text);
	});
});

describe('shell', () => {
	it('has no empty or untrimmed strings', () => {
		for (const [path, text] of shellTexts()) expectClean(text, path);
	});

	it('gives every tool and mode a title and a description', () => {
		for (const entry of [...tools, ...cuadroModes, ...reduccionModes, ...resolucionModes]) {
			expectClean(entry.title, entry.id);
			expectClean(entry.description, entry.id);
		}
		for (const tool of tools) expectClean(tool.short, tool.id);
	});

	it('keeps the ids, routes, numerals and availability of the Spanish', () => {
		const keys = <T extends { id: string; route: string; available: boolean }>(
			list: readonly T[]
		) => list.map(({ id, route, available }) => ({ id, route, available }));
		expect(keys(tools)).toEqual(keys(spanishTools));
		expect(tools.map((t) => t.numeral)).toEqual(spanishTools.map((t) => t.numeral));
		expect(keys(cuadroModes)).toEqual(keys(spanishCuadroModes));
		expect(keys(reduccionModes)).toEqual(keys(spanishReduccionModes));
		expect(keys(resolucionModes)).toEqual(keys(spanishResolucionModes));
	});

	it('keeps the units of the course', () => {
		expect(tools.map((t) => t.unit)).toEqual(['Unità 3 · 3.5', 'Unità 4 · 4.5', 'Unità 4 · 4.4']);
		expect([shell.cuadro.eyebrow, shell.reduccion.eyebrow, shell.resolucion.eyebrow]).toEqual(
			tools.map((t) => t.unit)
		);
	});

	it('names the language switcher «Lingua»', () => {
		expect(shell.app.langLabel).toBe('Lingua');
	});

	it('is the shell of the Italian bundle', () => {
		expect(italian.shell.app).toEqual(shell.app);
		expect(italian.shell.tools).toBe(tools);
	});
});

describe('progreso', () => {
	it('says that nothing has been done yet', () => {
		expect(progreso.summary(0, 0)).toBe('Non hai ancora fatto nessun esercizio.');
	});

	it('writes the singular for one', () => {
		expect(progreso.summary(1, 1)).toBe('1 esercizio, 1 corretto al primo tentativo');
		expect(progreso.summary(1, 0)).toBe('1 esercizio, 0 corretti al primo tentativo');
	});

	it('writes the plural for several', () => {
		expect(progreso.summary(3, 2)).toBe('3 esercizi, 2 corretti al primo tentativo');
		expect(progreso.summary(5, 1)).toBe('5 esercizi, 1 corretto al primo tentativo');
	});
});

describe('the fixed wording and the bank', () => {
	// The interface finds the nouns of an exercise by their forms: the text of
	// the shell around the resolution, and the strings of the square that the
	// reduction quotes, must hold none of them.
	it('keeps every form of the triples out of the texts the syllogism shows', () => {
		const forms = new Set(
			ternas.flatMap((t) => TERMS.map((id) => t.terms[id])).flatMap((n) => [n.sg, n.pl])
		);
		const texts = [
			...stringsIn(shell.reduccion).map(([, text]) => text),
			...stringsIn(shell.resolucion).map(([, text]) => text),
			...stringsIn(reduccionModes).map(([, text]) => text),
			...stringsIn(resolucionModes).map(([, text]) => text),
			cuadro.ui.termsLabel,
			cuadro.actions.abstractTerms,
			cuadro.actions.concreteTerms,
			...SPECIES.map((s) => cuadro.species[s].name),
			...SPECIES.flatMap((t) => othersOf(t).map((g) => cuadro.relationOf(t, g)))
		];
		for (const form of forms) {
			const pattern = asWord(form);
			const hit = texts.find((text) => pattern.test(text));
			expect(hit, `«${form}» in: ${hit}`).toBeUndefined();
		}
	});
});

describe('for review', () => {
	it('prints every text of the shell, the progress and the square', () => {
		const lines = [...shellTexts(), ...squareTexts()].map(([path, text]) => `${path}\n    ${text}`);
		console.log(`\n${lines.join('\n')}\n`);
		expect(lines.length).toBeGreaterThan(200);
	});
});
