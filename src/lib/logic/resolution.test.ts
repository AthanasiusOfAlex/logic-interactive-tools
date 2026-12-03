import { describe, expect, it } from 'vitest';
import { SPECIES, type Species } from './proposition';
import {
	CONDITIONS,
	PAIRS,
	diagnose,
	follows,
	pairById,
	pairId,
	pairOf,
	premisesOf,
	resolve,
	resolvePair,
	stepOf,
	takenAs,
	type Answer,
	type ConditionId,
	type MajorTrap,
	type Verdict
} from './resolution';
import { MOODS, categorical, figureOf, syllogismOf, type TermId } from './syllogism';

// ----- the table of the 64 pairs, as in docs/DOCTRINE.md ------------------------------------

const N: ConditionId = 'negatives';
const Pt: ConditionId = 'particulars';
const M: ConditionId = 'middle';
const My: ConditionId = 'extremes';

type Entry =
	| { conclusion: Species; mood: string; failed?: undefined }
	| { failed: ConditionId[]; conclusion?: undefined; mood?: undefined };

const yes = (conclusion: Species, mood: string): Entry => ({ conclusion, mood });
const no = (...failed: ConditionId[]): Entry => ({ failed });

const TABLE: Record<string, Entry> = {
	// First figure.
	'AA-1': yes('A', 'Barbara'),
	'AE-1': no(My),
	'AI-1': yes('I', 'Darii'),
	'AO-1': no(My),
	'EA-1': yes('E', 'Celarent'),
	'EE-1': no(N),
	'EI-1': yes('O', 'Ferio'),
	'EO-1': no(N),
	'IA-1': no(M),
	'IE-1': no(My),
	'II-1': no(Pt, M),
	'IO-1': no(Pt, My),
	'OA-1': no(M),
	'OE-1': no(N),
	'OI-1': no(Pt, M),
	'OO-1': no(N, Pt),
	// Second figure.
	'AA-2': no(M),
	'AE-2': yes('E', 'Camestres'),
	'AI-2': no(M),
	'AO-2': yes('O', 'Baroco'),
	'EA-2': yes('E', 'Cesare'),
	'EE-2': no(N),
	'EI-2': yes('O', 'Festino'),
	'EO-2': no(N),
	'IA-2': no(M),
	'IE-2': no(My),
	'II-2': no(Pt, M),
	'IO-2': no(Pt, My),
	'OA-2': no(My),
	'OE-2': no(N, My),
	'OI-2': no(Pt, My),
	'OO-2': no(N, Pt, My),
	// Third figure.
	'AA-3': yes('I', 'Darapti'),
	'AE-3': no(My),
	'AI-3': yes('I', 'Datisi'),
	'AO-3': no(My),
	'EA-3': yes('O', 'Felapton'),
	'EE-3': no(N),
	'EI-3': yes('O', 'Ferison'),
	'EO-3': no(N),
	'IA-3': yes('I', 'Disamis'),
	'IE-3': no(My),
	'II-3': no(Pt, M),
	'IO-3': no(Pt, M, My),
	'OA-3': yes('O', 'Bocardo'),
	'OE-3': no(N),
	'OI-3': no(Pt, M),
	'OO-3': no(N, Pt, M),
	// Fourth figure.
	'AA-4': yes('I', 'Bamalip'),
	'AE-4': yes('E', 'Camenes'),
	'AI-4': no(M),
	'AO-4': no(M),
	'EA-4': yes('O', 'Fesapo'),
	'EE-4': no(N),
	'EI-4': yes('O', 'Fresison'),
	'EO-4': no(N),
	'IA-4': yes('I', 'Dimaris'),
	'IE-4': no(My),
	'II-4': no(Pt, M),
	'IO-4': no(Pt, M, My),
	'OA-4': no(My),
	'OE-4': no(N, My),
	'OI-4': no(Pt, My),
	'OO-4': no(N, Pt, My)
};

/** The eight pairs that conclude, transposed, «Algún P no es S», and the mood that gives. */
const REVERSED: Record<string, string> = {
	'AE-1': 'Fesapo',
	'IE-1': 'Fresison',
	'IE-2': 'Festino',
	'OA-2': 'Baroco',
	'AE-3': 'Felapton',
	'AO-3': 'Bocardo',
	'IE-3': 'Ferison',
	'IE-4': 'Ferio'
};

/** The ten pairs that break only the rule on the major, and how. */
const TRAPS: Record<string, MajorTrap> = {
	'AE-1': 'predicate-of-universal',
	'AO-1': 'predicate-of-universal',
	'AE-3': 'predicate-of-universal',
	'AO-3': 'predicate-of-universal',
	'IE-1': 'predicate-of-particular',
	'IE-3': 'predicate-of-particular',
	'IE-2': 'particular-subject',
	'OA-2': 'particular-subject',
	'IE-4': 'particular-subject',
	'OA-4': 'particular-subject'
};

/**
 * The moods whose minor is «Todo M es S»: the minor term is the predicate of
 * a universal affirmative. In the first four the major is universal too.
 */
const DISGUISED = ['AA-3', 'EA-3', 'AA-4', 'EA-4', 'IA-3', 'OA-3', 'IA-4'];

const IDS = Object.keys(TABLE);
const PAIR_BY_TABLE_ID = (id: string) => pairById(id);

describe('takenAs', () => {
	const TABLE_4_2: Record<Species, { subject: string; predicate: string }> = {
		A: { subject: 'universal', predicate: 'particular' },
		E: { subject: 'universal', predicate: 'universal' },
		I: { subject: 'particular', predicate: 'particular' },
		O: { subject: 'particular', predicate: 'universal' }
	};

	it.each(SPECIES)('reads subject and predicate of %s as in notes 4.2 §3', (species) => {
		const p = categorical(species, 'S', 'P');
		expect(takenAs(p, 'S')).toBe(TABLE_4_2[species].subject);
		expect(takenAs(p, 'P')).toBe(TABLE_4_2[species].predicate);
	});

	it('reads the term wherever it stands, whichever letters', () => {
		expect(takenAs(categorical('E', 'M', 'S'), 'M')).toBe('universal');
		expect(takenAs(categorical('O', 'P', 'M'), 'M')).toBe('universal');
		expect(takenAs(categorical('O', 'P', 'M'), 'P')).toBe('particular');
	});

	it('throws for a term the proposition lacks', () => {
		expect(() => takenAs(categorical('A', 'S', 'P'), 'M')).toThrow();
		expect(() => takenAs(categorical('E', 'M', 'P'), 'S')).toThrow();
	});
});

describe('PAIRS', () => {
	it('has the 64 pairs, with unique ids of the form AE-1', () => {
		expect(PAIRS).toHaveLength(64);
		expect(new Set(PAIRS.map((p) => p.id)).size).toBe(64);
		for (const pair of PAIRS) expect(pair.id).toMatch(/^[AEIO]{2}-[1-4]$/);
		expect(pairId('A', 'E', 1)).toBe('AE-1');
		expect(pairId('O', 'I', 4)).toBe('OI-4');
	});

	it('is the same set of ids as the table', () => {
		expect(PAIRS.map((p) => p.id).sort()).toEqual([...IDS].sort());
	});

	it('pairById finds a pair and throws for an unknown id', () => {
		expect(pairById('EI-3')).toEqual({ id: 'EI-3', major: 'E', minor: 'I', figure: 3 });
		expect(() => pairById('XX-1')).toThrow();
	});

	it.each(PAIRS.map((p) => [p.id, p] as const))(
		'%s: premisesOf has the pair figure, P in the major, S in the minor',
		(_id, pair) => {
			const { major, minor } = premisesOf(pair);
			expect(major.species).toBe(pair.major);
			expect(minor.species).toBe(pair.minor);
			expect(figureOf(major, minor)).toBe(pair.figure);
			expect([major.subject, major.predicate].sort()).toEqual(['M', 'P']);
			expect([minor.subject, minor.predicate].sort()).toEqual(['M', 'S']);
			expect(pairOf(major, minor)).toEqual(pair);
		}
	);

	it('pairOf is null when the premises do not share exactly one term', () => {
		expect(pairOf(categorical('A', 'S', 'M'), categorical('A', 'M', 'S'))).toBeNull();
	});
});

describe('the table of the 64 pairs', () => {
	it.each(IDS)('%s agrees with resolvePair', (id) => {
		const expected = TABLE[id];
		const resolution = resolvePair(PAIR_BY_TABLE_ID(id));
		if (expected.conclusion === undefined) {
			expect(resolution.failed, id).toEqual(expected.failed);
			expect(resolution.conclusion, id).toBeNull();
			expect(resolution.mood, id).toBeNull();
		} else {
			expect(resolution.failed, id).toEqual([]);
			expect(resolution.conclusion, id).toEqual({
				species: expected.conclusion,
				subject: 'S',
				predicate: 'P'
			});
			expect(resolution.mood?.name, id).toBe(expected.mood);
		}
	});

	it('has exactly 19 that conclude, and their moods are the 19 of MOODS, each once', () => {
		const concluding = IDS.filter((id) => TABLE[id].conclusion !== undefined);
		expect(concluding).toHaveLength(19);
		const moods = concluding.map((id) => resolvePair(pairById(id)).mood?.name);
		expect(new Set(moods).size).toBe(19);
		expect([...moods].sort()).toEqual(MOODS.map((m) => m.name).sort());
	});

	it.each(MOODS.map((m) => [m.name, m] as const))(
		'%s: premises and conclusion are those of its syllogism',
		(_name, mood) => {
			const syllogism = syllogismOf(mood);
			const pair = pairById(pairId(mood.vowels[0], mood.vowels[1], mood.figure));
			expect(TABLE[pair.id].mood).toBe(mood.name);
			const resolution = resolvePair(pair);
			expect(resolution.major).toEqual(syllogism.major);
			expect(resolution.minor).toEqual(syllogism.minor);
			expect(resolution.conclusion).toEqual(syllogism.conclusion);
			expect(resolution.mood).toBe(mood);
		}
	);
});

describe('the pairs that conclude with the extremes reversed', () => {
	it.each(IDS)('%s', (id) => {
		const { reversed } = resolvePair(pairById(id));
		if (REVERSED[id] === undefined) {
			expect(reversed, id).toBeNull();
		} else {
			expect(reversed?.mood.name, id).toBe(REVERSED[id]);
			expect(reversed?.conclusion, id).toEqual({ species: 'O', subject: 'P', predicate: 'S' });
		}
	});

	it('are exactly eight, all failing only on the extremes', () => {
		expect(Object.keys(REVERSED)).toHaveLength(8);
		for (const id of Object.keys(REVERSED)) expect(TABLE[id].failed, id).toEqual([My]);
	});
});

describe('the condition on the extremes', () => {
	it.each(IDS)('%s', (id) => {
		const [majorSpecies, minorSpecies] = id;
		const affirmative = (s: string) => s === 'A' || s === 'I';
		const bothAffirmative = affirmative(majorSpecies) && affirmative(minorSpecies);
		const { extremes } = resolvePair(pairById(id)).conditions;
		expect(extremes.needed, id).toBe(!bothAffirmative);
		expect(extremes.inConclusion, id).toBe(bothAffirmative ? 'particular' : 'universal');
		const metExpected = !(TABLE[id].failed ?? []).includes(My);
		expect(extremes.met, id).toBe(metExpected);
		if (TRAPS[id] !== undefined) expect(extremes.trap, id).toBe(TRAPS[id]);
		if (extremes.met) expect(extremes.trap, id).toBeNull();
		else expect(extremes.trap, id).not.toBeNull();
	});

	it('is met by Camestres, Camenes and Baroco and broken by OA-2 and OA-4', () => {
		for (const id of ['AE-2', 'AE-4', 'AO-2']) {
			expect(resolvePair(pairById(id)).conditions.extremes.met, id).toBe(true);
		}
		for (const id of ['OA-2', 'OA-4']) {
			expect(resolvePair(pairById(id)).conditions.extremes.met, id).toBe(false);
		}
	});

	it('takes the major term in the major as the notes say', () => {
		// AE-1: «Todo M es P», P predicate of an A: particular, though the premise says «Todo».
		const ae1 = resolvePair(pairById('AE-1')).conditions.extremes;
		expect(ae1.place).toBe('predicate');
		expect(ae1.inPremise).toBe('particular');
		// OA-2: «Algún P no es M», P subject of an O: particular.
		const oa2 = resolvePair(pairById('OA-2')).conditions.extremes;
		expect(oa2.place).toBe('subject');
		expect(oa2.inPremise).toBe('particular');
		// AE-2 (Camestres): «Todo P es M», P subject of an A: universal.
		const ae2 = resolvePair(pairById('AE-2')).conditions.extremes;
		expect(ae2.place).toBe('subject');
		expect(ae2.inPremise).toBe('universal');
	});
});

describe('quality, quantity and the tempting conclusion', () => {
	it.each(IDS)('%s', (id) => {
		const resolution = resolvePair(pairById(id));
		const negative = id[0] === 'E' || id[0] === 'O' || id[1] === 'E' || id[1] === 'O';
		expect(resolution.quality, id).toBe(negative ? 'negative' : 'affirmative');
		if (TABLE[id].conclusion !== undefined) {
			expect(resolution.tempting, id).toEqual(resolution.conclusion);
			expect(resolution.quantity.disguised, id).toBe(DISGUISED.includes(id));
		}
	});

	it('the moods whose minor term is the predicate of an A conclude in a particular', () => {
		for (const id of DISGUISED) {
			const { conclusion, quantity } = resolvePair(pairById(id));
			expect(quantity.disguised, id).toBe(true);
			expect(quantity.taken, id).toBe('particular');
			expect(quantity.place, id).toBe('predicate');
			expect(['I', 'O'], id).toContain(conclusion?.species);
		}
		expect(TABLE['AA-3'].mood).toBe('Darapti');
		expect(TABLE['EA-3'].mood).toBe('Felapton');
		expect(TABLE['AA-4'].mood).toBe('Bamalip');
		expect(TABLE['EA-4'].mood).toBe('Fesapo');
	});

	it('AO-1 tempts with «Algún S no es P» though nothing follows', () => {
		const resolution = resolvePair(pairById('AO-1'));
		expect(resolution.conclusion).toBeNull();
		expect(resolution.tempting).toEqual({ species: 'O', subject: 'S', predicate: 'P' });
	});
});

describe('resolve with other letters', () => {
	it('names the roles by the premises, not by the letters', () => {
		const resolution = resolve(categorical('A', 'S', 'P'), categorical('A', 'M', 'S'));
		expect(resolution.middle).toBe('S');
		expect(resolution.majorTerm).toBe('P');
		expect(resolution.minorTerm).toBe('M');
		expect(resolution.conclusion).toEqual({ species: 'A', subject: 'M', predicate: 'P' });
		expect(resolution.mood?.name).toBe('Barbara');
	});

	it('throws when the premises do not share exactly one term', () => {
		expect(() => resolve(categorical('A', 'S', 'M'), categorical('A', 'M', 'S'))).toThrow();
		expect(() => resolve(categorical('A', 'S', 'M'), categorical('A', 'S', 'M'))).toThrow();
	});
});

// ----- follows ------------------------------------------------------------------------------

/** What follows from a pair, written from the table and the doctrine of 4.3. */
function expectedFollows(id: string, species: Species, subject: TermId): boolean {
	const entry = TABLE[id];
	const concluding = entry.conclusion;
	if (subject === 'S') {
		if (concluding === undefined) return false;
		if (species === concluding) return true;
		return (concluding === 'A' && species === 'I') || (concluding === 'E' && species === 'O');
	}
	if (concluding === undefined) return REVERSED[id] !== undefined && species === 'O';
	switch (concluding) {
		case 'E':
			return species === 'E' || species === 'O';
		case 'I':
			// Bamalip has the premises of Barbara in the other order: «Todo P es S»
			// follows too, «una particular donde cabría una universal» (notes 4.3).
			return species === 'I' || (id === 'AA-4' && species === 'A');
		case 'A':
			return species === 'I';
		case 'O':
			return false;
	}
}

describe('follows', () => {
	it.each(IDS)('%s agrees with the table over the eight propositions on S and P', (id) => {
		const { major, minor } = premisesOf(pairById(id));
		for (const species of SPECIES) {
			for (const [subject, predicate] of [
				['S', 'P'],
				['P', 'S']
			] as const) {
				expect(
					follows([major, minor], categorical(species, subject, predicate)),
					`${id} ${species} ${subject}-${predicate}`
				).toBe(expectedFollows(id, species, subject));
			}
		}
	});
});

// ----- diagnose -----------------------------------------------------------------------------

const TERM_LIST: TermId[] = ['S', 'M', 'P'];
const ORDERED: [TermId, TermId][] = TERM_LIST.flatMap((a) =>
	TERM_LIST.filter((b) => b !== a).map((b): [TermId, TermId] => [a, b])
);

const say = (species: Species, subject: TermId, predicate: TermId): Answer => ({
	kind: 'conclusion',
	proposition: categorical(species, subject, predicate)
});
const none = (reason: ConditionId): Answer => ({ kind: 'none', reason });
const verdictFor = (id: string, answer: Answer): Verdict =>
	diagnose(answer, resolvePair(pairById(id)));

describe('diagnose: invariants over the 64 pairs', () => {
	it.each(IDS)('%s', (id) => {
		const entry = TABLE[id];
		const concluding = entry.conclusion;

		for (const species of SPECIES) {
			for (const [subject, predicate] of ORDERED) {
				const label = `${id} ${species} ${subject}-${predicate}`;
				const verdict = verdictFor(id, say(species, subject, predicate));
				if (subject === 'M' || predicate === 'M') {
					expect(verdict.kind, label).toBe('middle-in-conclusion');
				} else if (concluding === undefined) {
					if (subject === 'S') {
						expect(verdict, label).toEqual({ kind: 'sterile', failed: entry.failed });
					} else if (REVERSED[id] !== undefined && species === 'O') {
						expect(verdict.kind, label).toBe('reversed-follows');
					} else {
						expect(verdict, label).toEqual({ kind: 'sterile', failed: entry.failed });
					}
				} else if (subject === 'P') {
					expect(verdict.kind, label).toBe('extremes-reversed');
				} else if (species === concluding) {
					expect(verdict, label).toEqual({ kind: 'correct' });
				} else {
					const negative = (s: Species) => s === 'E' || s === 'O';
					const universal = (s: Species) => s === 'A' || s === 'E';
					const kind =
						negative(species) !== negative(concluding)
							? 'wrong-quality'
							: universal(concluding)
								? 'weakened'
								: 'minor-amplified';
					expect(verdict, label).toEqual({ kind });
				}
			}
		}

		for (const reason of CONDITIONS) {
			const verdict = verdictFor(id, none(reason));
			if (concluding !== undefined) {
				expect(verdict, `${id} none ${reason}`).toEqual({ kind: 'missed-conclusion', reason });
			} else if (entry.failed.includes(reason)) {
				expect(verdict, `${id} none ${reason}`).toEqual({ kind: 'correct' });
			} else {
				expect(verdict, `${id} none ${reason}`).toEqual({ kind: 'wrong-reason', reason });
			}
		}
	});
});

describe('diagnose: named cases', () => {
	it('Barbara (AA-1)', () => {
		expect(verdictFor('AA-1', say('A', 'S', 'P'))).toEqual({ kind: 'correct' });
		expect(verdictFor('AA-1', say('I', 'S', 'P'))).toEqual({ kind: 'weakened' });
		expect(verdictFor('AA-1', say('E', 'S', 'P'))).toEqual({ kind: 'wrong-quality' });
		expect(verdictFor('AA-1', say('O', 'S', 'P'))).toEqual({ kind: 'wrong-quality' });
		expect(verdictFor('AA-1', say('I', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'weaker'
		});
		expect(verdictFor('AA-1', say('A', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'no'
		});
	});

	it('Cesare (EA-2)', () => {
		expect(verdictFor('EA-2', say('E', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'equivalent'
		});
		expect(verdictFor('EA-2', say('O', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'weaker'
		});
		expect(verdictFor('EA-2', say('O', 'S', 'P'))).toEqual({ kind: 'weakened' });
	});

	it('Darapti (AA-3)', () => {
		expect(verdictFor('AA-3', say('A', 'S', 'P'))).toEqual({ kind: 'minor-amplified' });
		expect(verdictFor('AA-3', say('I', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'equivalent'
		});
	});

	it('Bamalip (AA-4): the universal with P as subject says more than the conclusion', () => {
		expect(verdictFor('AA-4', say('I', 'S', 'P'))).toEqual({ kind: 'correct' });
		expect(verdictFor('AA-4', say('A', 'S', 'P'))).toEqual({ kind: 'minor-amplified' });
		expect(verdictFor('AA-4', say('I', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'equivalent'
		});
		expect(verdictFor('AA-4', say('A', 'P', 'S'))).toEqual({
			kind: 'extremes-reversed',
			follows: 'stronger'
		});
	});

	it('only Bamalip has an answer with P as subject that says more', () => {
		for (const id of IDS) {
			for (const species of SPECIES) {
				const verdict = verdictFor(id, say(species, 'P', 'S'));
				const stronger = verdict.kind === 'extremes-reversed' && verdict.follows === 'stronger';
				expect(stronger, `${id} ${species}`).toBe(id === 'AA-4' && species === 'A');
			}
		}
	});

	it('Ferio (EI-1): no answer with P as subject follows', () => {
		for (const species of SPECIES) {
			expect(verdictFor('EI-1', say(species, 'P', 'S')), species).toEqual({
				kind: 'extremes-reversed',
				follows: 'no'
			});
		}
	});
});

describe('stepOf', () => {
	it.each<[Verdict, 1 | 2 | 3 | 4 | null]>([
		[{ kind: 'correct' }, null],
		[{ kind: 'middle-in-conclusion' }, 1],
		[{ kind: 'extremes-reversed', follows: 'no' }, 1],
		[{ kind: 'extremes-reversed', follows: 'equivalent' }, 1],
		[{ kind: 'extremes-reversed', follows: 'weaker' }, 1],
		[{ kind: 'extremes-reversed', follows: 'stronger' }, 1],
		[{ kind: 'reversed-follows' }, 1],
		[{ kind: 'missed-conclusion', reason: 'middle' }, 2],
		[{ kind: 'sterile', failed: ['negatives'] }, 2],
		[{ kind: 'wrong-reason', reason: 'extremes' }, 2],
		[{ kind: 'wrong-quality' }, 3],
		[{ kind: 'weakened' }, 4],
		[{ kind: 'minor-amplified' }, 4]
	])('%j is step %s', (verdict, step) => {
		expect(stepOf(verdict)).toBe(step);
	});
});
