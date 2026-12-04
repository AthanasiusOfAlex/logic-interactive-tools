import { describe, expect, it } from 'vitest';
import { triplesFor } from '../../logic/exercises/reduccion';
import { MOODS, syllogismOf, TERMS } from '../../logic/syllogism';
import { suits } from '../../logic/triples';
import { describeBankWording, describePairs, describeTriples } from '../testing/bank';
import type { SpanishTriple } from './grammar';
import { es } from './index';
import { quoted } from './reduccion';
import { ternas } from './ternas';

const nounsOf = (t: SpanishTriple) => TERMS.map((id) => t.terms[id]);

/** Nonsense nouns, so that what is left of a message is its fixed wording. */
const NONSENSE: SpanishTriple = {
	id: 'nonsense',
	terms: {
		S: { sg: 'zesq', pl: 'zesqs', gender: 'f' },
		M: { sg: 'zemq', pl: 'zemqs', gender: 'm' },
		P: { sg: 'zepq', pl: 'zepqs', gender: 'm' }
	},
	extensions: { SM: 'within', MP: 'within', SP: 'within' }
};

const FORBIDDEN = ['ave', 'águila', 'alma', 'arma', 'agua', 'área', 'aula', 'hacha', 'arpa', 'asa'];

// The rules every language's bank obeys, once for the Spanish.
describePairs(es.terminos, es.cuadro.grammar);
describeTriples(es.ternas, { capitals: false });
describeBankWording(es, NONSENSE);

describe('ternas', () => {
	it('has no feminine noun with a stressed initial a', () => {
		for (const t of ternas) {
			for (const n of nounsOf(t)) expect(FORBIDDEN, t.id).not.toContain(n.sg);
		}
	});
});

// ----- for review: `npx vitest run src/lib/content/ternas.test.ts --silent=false` -----

describe('for review', () => {
	it('prints the bank and a syllogism of every mood with every triple', () => {
		const lines = ternas.map((t) => {
			const nouns = nounsOf(t)
				.map((n) => `${n.sg} (${n.gender})`)
				.join(', ');
			const { SM, MP, SP } = t.extensions;
			const moods = MOODS.filter((m) => suits(syllogismOf(m), t)).map((m) => m.name);
			return `${t.id} | ${nouns} | ${SM}/${MP}/${SP} | ${moods.join(', ')}`;
		});
		console.log(`\n=== The bank (${ternas.length}) ===\n${lines.join('\n')}\n`);
		const animals = ternas.filter((t) =>
			nounsOf(t).some((n) =>
				/animal|mamífero|vertebrado|insecto|reptil|pez|herbívoro|carnívoro|pájaro|molusco|mascota/.test(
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
						(t) => `${quoted(s.major, t)}; ${quoted(s.minor, t)}; luego ${quoted(s.conclusion, t)}.`
					)
					.join('\n')}`
			);
		}
		expect(lines.length).toBe(ternas.length);
	});
});
