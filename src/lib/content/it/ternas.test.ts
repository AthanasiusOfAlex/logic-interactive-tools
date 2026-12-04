import { describe, expect, it } from 'vitest';
import { triplesFor } from '../../logic/exercises/reduccion';
import { MOODS, syllogismOf, TERMS } from '../../logic/syllogism';
import { suits } from '../../logic/triples';
import { describeTriples } from '../testing/bank';
import { nessun, type ItalianNoun, type ItalianTriple } from './nouns';
import { quoted } from './silogismo';
import { ternas } from './ternas';

const nounsOf = (t: ItalianTriple) => TERMS.map((id) => t.terms[id]);
const allNouns = (): ItalianNoun[] => ternas.flatMap(nounsOf);

// The rules every language's bank obeys, once for the Italian.
describeTriples(ternas, { capitals: false });

describe('ternas', () => {
	it('has no feminine noun that begins with a vowel, and «nessun» answers for every noun', () => {
		for (const n of allNouns()) {
			if (n.gender === 'f') expect(n.sg, n.sg).not.toMatch(/^h?[aeiouàèéìòù]/i);
			expect(() => nessun(n), n.sg).not.toThrow();
		}
	});

	it('gives every noun one gender and one plural throughout', () => {
		const seen = new Map<string, ItalianNoun>();
		for (const n of allNouns()) {
			expect(['m', 'f'], n.sg).toContain(n.gender);
			const before = seen.get(n.sg);
			if (before) {
				expect(n.gender, n.sg).toBe(before.gender);
				expect(n.pl, n.sg).toBe(before.pl);
			}
			seen.set(n.sg, n);
		}
	});
});

// ----- for review: `npx vitest run src/lib/content/it/ternas.test.ts --silent=false` -----

describe('for review', () => {
	it('prints the bank and a syllogism of every mood with every triple', () => {
		const lines = ternas.map((t) => {
			const nouns = nounsOf(t)
				.map((n) => `${n.sg} / ${n.pl} (${n.gender})`)
				.join(', ');
			const { SM, MP, SP } = t.extensions;
			const moods = MOODS.filter((m) => suits(syllogismOf(m), t)).map((m) => m.name);
			return `${t.id} | ${nouns} | ${SM}/${MP}/${SP} | ${moods.join(', ')}`;
		});
		console.log(`\n=== The bank (${ternas.length}) ===\n${lines.join('\n')}\n`);
		const animals = ternas.filter((t) =>
			nounsOf(t).some((n) =>
				/animal|mammifero|vertebrato|insetto|rettile|pesce|erbivoro|predatore|uccello|mollusco|anfibio/.test(
					n.sg
				)
			)
		);
		console.log(`Triples about animals: ${animals.length} of ${ternas.length}`);
		for (const mood of MOODS) {
			const s = syllogismOf(mood);
			const suited = triplesFor(mood, ternas);
			console.log(
				`\n=== ${mood.name} (${suited.length}) ===\n${suited
					.map(
						(t) =>
							`${quoted(s.major, t)}; ${quoted(s.minor, t)}; dunque ${quoted(s.conclusion, t)}.`
					)
					.join('\n')}`
			);
		}
		expect(lines.length).toBe(ternas.length);
	});
});
