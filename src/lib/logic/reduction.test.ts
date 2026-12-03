import { describe, expect, it } from 'vitest';
import type { Species } from './proposition';
import type { ConversionKind, ConversionRefusal } from './conversion';
import {
	alikePremises,
	applyOperation,
	canReach,
	checkComplete,
	checkFirstFigure,
	decodeName,
	drawnConclusion,
	hint,
	inGoalOrder,
	isComplete,
	isReconverted,
	isTraditional,
	operationsOf,
	reconversionOf,
	replay,
	revisited,
	sameBoard,
	shortestPath,
	startBoard,
	traditionalReduction,
	type Board,
	type Operation,
	type Premise,
	type Reduction
} from './reduction';
import {
	categorical,
	moodById,
	MOODS,
	syllogismOf,
	type Categorical,
	type MoodId,
	type TermId
} from './syllogism';

/** 'A:M-P' as a proposition. */
function p(text: string): Categorical {
	const [species, terms] = text.split(':');
	const [subject, predicate] = terms.split('-');
	return categorical(species as Species, subject as TermId, predicate as TermId);
}

const syl = (id: MoodId) => syllogismOf(moodById(id));
const conv = (target: Premise | 'conclusion', kind: ConversionKind): Operation => ({
	type: 'convert',
	target,
	kind
});
const TRANSPOSE: Operation = { type: 'transpose' };
const CONCLUDE: Operation = { type: 'conclude' };

/** The board after the operations; throws when one is refused. */
function after(id: MoodId, operations: Operation[]): Board {
	return replay(startBoard(syl(id)), operations).at(-1) as Board;
}

const direct = (
	conversions: [Premise, ConversionKind][],
	transpose: boolean,
	perfect: MoodId,
	reconversion: ConversionKind | null
): Reduction => ({
	conversions: conversions.map(([target, kind]) => ({ target, kind })),
	transpose,
	perfect,
	reconversion
});

/** The thirteen traditional direct reductions. */
const DIRECT: [MoodId, Reduction][] = [
	['cesare', direct([['major', 'simple']], false, 'celarent', null)],
	['camestres', direct([['minor', 'simple']], true, 'celarent', 'simple')],
	['festino', direct([['major', 'simple']], false, 'ferio', null)],
	['darapti', direct([['minor', 'accidental']], false, 'darii', null)],
	['felapton', direct([['minor', 'accidental']], false, 'ferio', null)],
	['disamis', direct([['major', 'simple']], true, 'darii', 'simple')],
	['datisi', direct([['minor', 'simple']], false, 'darii', null)],
	['ferison', direct([['minor', 'simple']], false, 'ferio', null)],
	['bamalip', direct([], true, 'barbara', 'accidental')],
	['camenes', direct([], true, 'celarent', 'simple')],
	['dimaris', direct([], true, 'darii', 'simple')],
	[
		'fesapo',
		direct(
			[
				['major', 'simple'],
				['minor', 'accidental']
			],
			false,
			'ferio',
			null
		)
	],
	[
		'fresison',
		direct(
			[
				['major', 'simple'],
				['minor', 'simple']
			],
			false,
			'ferio',
			null
		)
	]
];

describe('traditionalReduction', () => {
	it('reads the thirteen direct reductions off the names', () => {
		for (const [id, reduction] of DIRECT) {
			expect(traditionalReduction(moodById(id)), id).toEqual({ kind: 'direct', reduction });
		}
	});

	it('Baroco and Bocardo go ad absurdum through Barbara', () => {
		for (const id of ['baroco', 'bocardo'] as const) {
			expect(traditionalReduction(moodById(id)), id).toEqual({
				kind: 'absurdum',
				perfect: 'barbara'
			});
		}
	});

	it('the perfect moods need none', () => {
		for (const id of ['barbara', 'celarent', 'darii', 'ferio'] as const) {
			expect(traditionalReduction(moodById(id)), id).toEqual({ kind: 'perfect' });
		}
	});
});

describe('the direct reductions on the board', () => {
	it('replay completes, through the perfect mood of the table', () => {
		for (const [id, reduction] of DIRECT) {
			const s = syl(id);
			const boards = replay(startBoard(s), operationsOf(reduction));
			const last = boards[boards.length - 1];
			expect(isComplete(last, s.conclusion), id).toBe(true);
			expect(last.perfect, id).toBe(reduction.perfect);
			const concludeAt = operationsOf(reduction).findIndex((o) => o.type === 'conclude') + 1;
			const drawn = boards[concludeAt].conclusion;
			const expected = reduction.transpose ? 'PS' : 'SP';
			expect(drawn ? drawn.subject + drawn.predicate : null, id).toBe(expected);
		}
	});

	it('the search and the mnemonic agree', () => {
		for (const [id, reduction] of DIRECT) {
			const s = syl(id);
			expect(shortestPath(startBoard(s), s.conclusion), id).toEqual(operationsOf(reduction));
		}
	});

	it('longer valid reductions complete too', () => {
		const darapti = syl('darapti');
		const a = replay(startBoard(darapti), [
			conv('major', 'accidental'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple')
		]).at(-1) as Board;
		expect(isComplete(a, darapti.conclusion)).toBe(true);
		expect(a.perfect).toBe('darii');

		const bamalip = syl('bamalip');
		const b = replay(startBoard(bamalip), [
			conv('major', 'accidental'),
			conv('major', 'simple'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple')
		]).at(-1) as Board;
		expect(isComplete(b, bamalip.conclusion)).toBe(true);
		expect(b.perfect).toBe('darii');
	});

	it('tells the traditional reduction from another valid one', () => {
		// The search finds the traditional reduction of every mood.
		for (const [id] of DIRECT) {
			const mood = moodById(id);
			const s = syllogismOf(mood);
			const path = shortestPath(startBoard(s), s.conclusion) as Operation[];
			const end = replay(startBoard(s), path).at(-1) as Board;
			expect(isTraditional(mood, end), id).toBe(true);
		}

		// A detour does not matter: Cesare with its major converted three times.
		const cesare = replay(startBoard(syl('cesare')), [
			conv('major', 'simple'),
			conv('major', 'simple'),
			conv('major', 'simple'),
			CONCLUDE
		]).at(-1) as Board;
		expect(isTraditional(moodById('cesare'), cesare)).toBe(true);

		// Darapti through its major, and Bamalip through Darii, are valid and not traditional.
		const darapti = replay(startBoard(syl('darapti')), [
			conv('major', 'accidental'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple')
		]).at(-1) as Board;
		expect(isComplete(darapti, syl('darapti').conclusion)).toBe(true);
		expect(isTraditional(moodById('darapti'), darapti)).toBe(false);

		const bamalip = replay(startBoard(syl('bamalip')), [
			conv('major', 'accidental'),
			conv('major', 'simple'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple')
		]).at(-1) as Board;
		expect(isTraditional(moodById('bamalip'), bamalip)).toBe(false);

		// Before the end the premises are not yet the traditional ones.
		expect(isTraditional(moodById('camestres'), startBoard(syl('camestres')))).toBe(false);
		// Baroco has no direct reduction at all.
		expect(isTraditional(moodById('baroco'), startBoard(syl('baroco')))).toBe(false);
	});

	it('Baroco and Bocardo cannot be reduced directly', () => {
		for (const id of ['baroco', 'bocardo'] as const) {
			const s = syl(id);
			const start = startBoard(s);
			expect(shortestPath(start, s.conclusion), id).toBeNull();
			expect(canReach(start, s.conclusion), id).toBe(false);
			expect(hint(start, s.conclusion), id).toBeNull();
		}
	});

	it('an empty path and no hint on a complete board', () => {
		const s = syl('cesare');
		const done = after('cesare', [conv('major', 'simple'), CONCLUDE]);
		expect(shortestPath(done, s.conclusion)).toEqual([]);
		expect(hint(done, s.conclusion)).toBeNull();
	});
});

describe('decodeName', () => {
	it('reads Camestres letter by letter', () => {
		expect(decodeName(moodById('camestres'))).toEqual([
			{ letter: 'C', meaning: { type: 'perfect', mood: 'celarent' } },
			{ letter: 'a', meaning: { type: 'species', of: 'major', species: 'A' } },
			{ letter: 'm', meaning: { type: 'transpose' } },
			{ letter: 'e', meaning: { type: 'species', of: 'minor', species: 'E' } },
			{ letter: 's', meaning: { type: 'convert', target: 'minor', kind: 'simple' } },
			{ letter: 't', meaning: null },
			{ letter: 'r', meaning: null },
			{ letter: 'e', meaning: { type: 'species', of: 'conclusion', species: 'E' } },
			{ letter: 's', meaning: { type: 'convert', target: 'conclusion', kind: 'simple' } }
		]);
	});

	it('the perfect moods have no operation letters', () => {
		for (const id of ['barbara', 'celarent', 'darii', 'ferio'] as const) {
			for (const { meaning } of decodeName(moodById(id))) {
				expect(['convert', 'transpose', 'absurdum']).not.toContain(meaning?.type);
			}
		}
	});

	it('Baroco and Bocardo each have exactly one absurdum letter', () => {
		for (const id of ['baroco', 'bocardo'] as const) {
			const count = decodeName(moodById(id)).filter((l) => l.meaning?.type === 'absurdum');
			expect(count, id).toHaveLength(1);
		}
	});

	it('the letters give back the name', () => {
		for (const mood of MOODS) {
			expect(
				decodeName(mood)
					.map((l) => l.letter)
					.join(''),
				mood.name
			).toBe(mood.name);
		}
	});
});

describe('checkFirstFigure', () => {
	it('names the figure the premises stand in', () => {
		for (const id of ['cesare', 'darapti', 'bamalip'] as const) {
			const s = syl(id);
			const figure = moodById(id).figure;
			expect(checkFirstFigure(s.major, s.minor), id).toEqual({
				ok: false,
				reason: 'middle-misplaced',
				figure
			});
		}
	});

	it('names the faults of a first-figure pair that is not legitimate', () => {
		expect(checkFirstFigure(p('A:M-S'), p('E:P-M'))).toEqual({
			ok: false,
			reason: 'not-legitimate',
			faults: ['minor-negative']
		});
		expect(checkFirstFigure(p('I:M-P'), p('I:S-M'))).toEqual({
			ok: false,
			reason: 'not-legitimate',
			faults: ['major-particular']
		});
		expect(checkFirstFigure(p('O:M-P'), p('E:S-M'))).toEqual({
			ok: false,
			reason: 'not-legitimate',
			faults: ['major-particular', 'minor-negative']
		});
	});

	it('accepts a perfect mood', () => {
		const verdict = checkFirstFigure(p('E:M-P'), p('A:S-M'));
		expect(verdict.ok).toBe(true);
		if (verdict.ok) {
			expect(verdict.mood.id).toBe('celarent');
			expect(verdict.conclusion).toEqual(p('E:S-P'));
		}
	});
});

describe('applyOperation refusals', () => {
	const refusal = (board: Board, operation: Operation) => {
		const result = applyOperation(board, operation);
		if (result.ok) throw new Error('not refused');
		return result.refusal;
	};

	it('refuses conversions the species does not admit', () => {
		const baroco = startBoard(syl('baroco'));
		for (const kind of ['simple', 'accidental'] as const) {
			expect(refusal(baroco, conv('minor', kind)), kind).toEqual({
				reason: 'conversion',
				why: 'o-not-convertible' satisfies ConversionRefusal,
				species: 'O'
			});
		}
		expect(refusal(baroco, conv('major', 'simple'))).toMatchObject({ why: 'a-not-simple' });
		const ferio = startBoard(syl('ferio'));
		expect(refusal(ferio, conv('minor', 'accidental'))).toMatchObject({
			why: 'i-not-accidental'
		});
	});

	it('refuses to convert a conclusion that is not drawn yet', () => {
		expect(refusal(startBoard(syl('cesare')), conv('conclusion', 'simple'))).toEqual({
			reason: 'no-conclusion'
		});
	});

	it('refuses to conclude when the middle is misplaced', () => {
		expect(refusal(startBoard(syl('cesare')), CONCLUDE)).toEqual({
			reason: 'figure',
			verdict: { ok: false, reason: 'middle-misplaced', figure: 2 }
		});
	});

	it('settles the premises once the conclusion is drawn', () => {
		const done = after('cesare', [conv('major', 'simple'), CONCLUDE]);
		for (const operation of [
			conv('major', 'simple'),
			conv('minor', 'accidental'),
			TRANSPOSE,
			CONCLUDE
		]) {
			expect(refusal(done, operation), operation.type).toEqual({ reason: 'premises-settled' });
		}
	});

	it('flags only E converted accidentally as degenerate', () => {
		const festino = startBoard(syl('festino'));
		const bad = applyOperation(festino, conv('major', 'accidental'));
		expect(bad.ok && bad.degenerate).toBe(true);
		const good = applyOperation(festino, conv('major', 'simple'));
		expect(good.ok && good.degenerate).toBe(false);
		const darapti = applyOperation(startBoard(syl('darapti')), conv('minor', 'accidental'));
		expect(darapti.ok && darapti.degenerate).toBe(false);
	});

	it('does not mutate the board it is given', () => {
		const start = startBoard(syl('camestres'));
		const snapshot = JSON.stringify(start);
		for (const operation of [conv('minor', 'simple'), TRANSPOSE, CONCLUDE]) {
			applyOperation(start, operation);
		}
		expect(JSON.stringify(start)).toBe(snapshot);
	});

	it('transposing twice returns to the same premises', () => {
		const start = startBoard(syl('camestres'));
		const twice = after('camestres', [TRANSPOSE, TRANSPOSE]);
		expect(twice).toEqual(start);
	});
});

describe('dead ends', () => {
	it('weakening a universal premise loses the universal conclusion', () => {
		const cesare = syl('cesare');
		const weakened = after('cesare', [conv('minor', 'accidental')]);
		expect(canReach(weakened, cesare.conclusion)).toBe(false);
		expect(hint(weakened, cesare.conclusion)).toBeNull();
		const festino = syl('festino');
		const bad = after('festino', [conv('major', 'accidental')]);
		expect(canReach(bad, festino.conclusion)).toBe(false);
	});

	it('a transposition is not a dead end', () => {
		const cesare = syl('cesare');
		const board = after('cesare', [TRANSPOSE]);
		expect(canReach(board, cesare.conclusion)).toBe(true);
		expect(hint(board, cesare.conclusion)?.type).toBeDefined();
		expect(hint(board, cesare.conclusion)).not.toBeNull();
	});
});

describe('checkComplete', () => {
	it('asks for the first-figure claim first', () => {
		const s = syl('cesare');
		expect(checkComplete(startBoard(s), s.conclusion)).toEqual({
			ok: false,
			reason: 'no-conclusion'
		});
	});

	it('accepts a finished reduction', () => {
		const s = syl('cesare');
		expect(
			checkComplete(after('cesare', [conv('major', 'simple'), CONCLUDE]), s.conclusion)
		).toEqual({ ok: true });
	});

	it('asks for the reconversion of the conclusion', () => {
		const camestres = syl('camestres');
		expect(
			checkComplete(
				after('camestres', [conv('minor', 'simple'), TRANSPOSE, CONCLUDE]),
				camestres.conclusion
			)
		).toEqual({ ok: false, reason: 'needs-reconversion', kind: 'simple' });
		const bamalip = syl('bamalip');
		expect(checkComplete(after('bamalip', [TRANSPOSE, CONCLUDE]), bamalip.conclusion)).toEqual({
			ok: false,
			reason: 'needs-reconversion',
			kind: 'accidental'
		});
	});

	it('a conclusion weakened by reconversion is unreachable', () => {
		const camestres = syl('camestres');
		const board = after('camestres', [
			conv('minor', 'simple'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'accidental')
		]);
		expect(checkComplete(board, camestres.conclusion)).toEqual({
			ok: false,
			reason: 'unreachable'
		});
	});
});

describe('a board that comes back to where it stood', () => {
	const camestres = [TRANSPOSE, conv('major', 'simple'), CONCLUDE];

	it('compares the propositions, their places and the conclusion', () => {
		const start = startBoard(syl('camestres'));
		expect(sameBoard(start, startBoard(syl('camestres')))).toBe(true);
		expect(sameBoard(start, replay(start, [TRANSPOSE]).at(-1) as Board)).toBe(false);
		expect(sameBoard(start, replay(start, [conv('minor', 'simple')]).at(-1) as Board)).toBe(false);
		// Before and after the claim the premises are the same; the conclusion is not.
		const [, , settled, concluded] = replay(start, camestres);
		expect(sameBoard(settled, concluded)).toBe(false);
	});

	it('finds the earlier state that a step returns to', () => {
		const history = replay(startBoard(syl('camestres')), [
			...camestres,
			conv('conclusion', 'simple')
		]);
		const step = (board: Board, operation: Operation) => {
			const result = applyOperation(board, operation);
			if (!result.ok) throw new Error('refused');
			return result.board;
		};
		// The conclusion converted simply a second time: back to the conclusion drawn.
		const back = step(history[4], conv('conclusion', 'simple'));
		expect(revisited(history, back)).toBe(3);
		// A conversion por accidente leads somewhere new.
		const weakened = step(history[4], conv('conclusion', 'accidental'));
		expect(revisited(history, weakened)).toBe(-1);
	});

	it('finds a return that takes more than one step', () => {
		const start = startBoard(syl('cesare'));
		// Transposed twice: back at the start.
		const twice = replay(start, [TRANSPOSE, TRANSPOSE]);
		expect(revisited(twice.slice(0, 2), twice[2])).toBe(0);
		// Major converted, transposed, the same premise converted back, transposed again.
		const round = replay(start, [
			conv('major', 'simple'),
			TRANSPOSE,
			conv('minor', 'simple'),
			TRANSPOSE
		]);
		expect(revisited(round.slice(0, 4), round[4])).toBe(0);
		expect(revisited(round.slice(0, 3), round[3])).toBe(-1);
	});
});

describe('the conclusion drawn and the conclusion reconverted', () => {
	const after = (id: MoodId, operations: Operation[]) => {
		const boards = replay(startBoard(syl(id)), operations);
		return boards[boards.length - 1];
	};

	it('has no conclusion drawn before the first-figure claim', () => {
		const board = startBoard(syl('camestres'));
		expect(drawnConclusion(board)).toBeNull();
		expect(isReconverted(board)).toBe(false);
		expect(reconversionOf(board)).toBeNull();
	});

	it('keeps the conclusion of Celarent beside the reconverted one (Camestres)', () => {
		const claimed = after('camestres', [conv('minor', 'simple'), TRANSPOSE, CONCLUDE]);
		expect(drawnConclusion(claimed)).toEqual(p('E:P-S'));
		expect(isReconverted(claimed)).toBe(false);
		expect(reconversionOf(claimed)).toBeNull();

		const reconverted = after('camestres', [
			conv('minor', 'simple'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple')
		]);
		expect(drawnConclusion(reconverted)).toEqual(p('E:P-S'));
		expect(reconverted.conclusion).toEqual(p('E:S-P'));
		expect(isReconverted(reconverted)).toBe(true);
		expect(reconversionOf(reconverted)).toBe('simple');
	});

	it('names the conversion por accidente of Bamalip', () => {
		const board = after('bamalip', [TRANSPOSE, CONCLUDE, conv('conclusion', 'accidental')]);
		expect(drawnConclusion(board)).toEqual(p('A:P-S'));
		expect(reconversionOf(board)).toBe('accidental');
	});

	it('is not reconverted when the mood needs no reconversion (Cesare)', () => {
		const board = after('cesare', [conv('major', 'simple'), CONCLUDE]);
		expect(drawnConclusion(board)).toEqual(syl('cesare').conclusion);
		expect(isReconverted(board)).toBe(false);
	});

	it('is untouched again after two simple conversions, and names none after a detour', () => {
		const twice = after('camestres', [
			conv('minor', 'simple'),
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'simple'),
			conv('conclusion', 'simple')
		]);
		expect(isReconverted(twice)).toBe(false);

		const detour = after('bamalip', [
			TRANSPOSE,
			CONCLUDE,
			conv('conclusion', 'accidental'),
			conv('conclusion', 'simple')
		]);
		expect(detour.conclusion).toEqual(p('I:P-S'));
		expect(isReconverted(detour)).toBe(true);
		expect(reconversionOf(detour)).toBeNull();
	});
});

describe('premises that are alike', () => {
	it('only Darapti has two premises of the same species with the middle in the same place', () => {
		const alike = MOODS.filter((mood) => alikePremises(startBoard(syllogismOf(mood))));
		expect(alike.map((mood) => mood.id)).toEqual(['darapti']);
	});

	it('transposing them leaves them alike, out of the order of the goal', () => {
		const syllogism = syllogismOf(moodById('darapti'));
		const start = startBoard(syllogism);
		expect(inGoalOrder(start, syllogism.conclusion)).toBe(true);
		const transposed = applyOperation(start, { type: 'transpose' });
		if (!transposed.ok) throw new Error('refused');
		expect(alikePremises(transposed.board)).toBe(true);
		expect(inGoalOrder(transposed.board, syllogism.conclusion)).toBe(false);
		expect(canReach(transposed.board, syllogism.conclusion)).toBe(true);
		// The longer road: three operations and the claim, against one and the claim.
		expect(shortestPath(start, syllogism.conclusion)).toHaveLength(2);
		const longer: Operation[] = [
			{ type: 'convert', target: 'minor', kind: 'accidental' },
			{ type: 'conclude' },
			{ type: 'convert', target: 'conclusion', kind: 'simple' }
		];
		const end = replay(transposed.board, longer).at(-1)!;
		expect(isComplete(end, syllogism.conclusion)).toBe(true);
	});

	it('every mood starts in the order of its conclusion', () => {
		for (const mood of MOODS) {
			const syllogism = syllogismOf(mood);
			expect(inGoalOrder(startBoard(syllogism), syllogism.conclusion), mood.id).toBe(true);
		}
	});
});
