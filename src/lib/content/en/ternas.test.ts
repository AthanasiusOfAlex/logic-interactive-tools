import { describe, expect, it } from 'vitest';
import { triplesFor } from '../../logic/exercises/reduccion';
import { MOODS, syllogismOf, TERMS } from '../../logic/syllogism';
import { suits } from '../../logic/triples';
import { describeTriples } from '../testing/bank';
import type { EnglishTriple } from './nouns';
import { quoted } from './silogismo';
import { ternas } from './ternas';

const nounsOf = (t: EnglishTriple) => TERMS.map((id) => t.terms[id]);

// The rules every language's bank obeys, once for the English.
describeTriples(ternas, { capitals: false });

describe('ternas', () => {
	it('gives every noun one plural throughout', () => {
		const plurals = new Map<string, string>();
		for (const n of ternas.flatMap(nounsOf)) {
			const before = plurals.get(n.sg);
			if (before !== undefined) expect(n.pl, n.sg).toBe(before);
			plurals.set(n.sg, n.pl);
		}
	});
});

// ----- for review: `npx vitest run src/lib/content/en/ternas.test.ts --silent=false` -----

const ANIMALS =
	/animal|mammal|vertebrate|insect|reptile|fish|herbivore|carnivore|bird|mollusk|amphibian|^pet$/;

describe('for review', () => {
	it('prints the bank and a syllogism of every mood with every triple', () => {
		const lines = ternas.map((t) => {
			const nouns = nounsOf(t)
				.map((n) => (n.pl === n.sg ? `${n.sg} (pl. same)` : `${n.sg} (${n.pl})`))
				.join(', ');
			const { SM, MP, SP } = t.extensions;
			const moods = MOODS.filter((m) => suits(syllogismOf(m), t)).map((m) => m.name);
			return `${t.id} | ${nouns} | ${SM}/${MP}/${SP} | ${moods.join(', ')}`;
		});
		console.log(`\n=== The bank (${ternas.length}) ===\n${lines.join('\n')}\n`);
		const animals = ternas.filter((t) => nounsOf(t).some((n) => ANIMALS.test(n.sg)));
		console.log(`Triples about animals: ${animals.length} of ${ternas.length}`);
		for (const mood of MOODS) {
			const s = syllogismOf(mood);
			const suited = triplesFor(mood, ternas);
			console.log(
				`\n=== ${mood.name} (${suited.length}) ===\n${suited
					.map(
						(t) =>
							`${quoted(s.major, t)}; ${quoted(s.minor, t)}; therefore ${quoted(s.conclusion, t)}.`
					)
					.join('\n')}`
			);
		}
		expect(animals.length * 2).toBeLessThan(ternas.length);
		expect(lines.length).toBe(ternas.length);
	});
});
