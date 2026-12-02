import { describe, expect, it } from 'vitest';
import { absurdumOf, type Absurdum } from '../logic/absurdum';
import { CONVERSION_KINDS } from '../logic/conversion';
import { ABSURDUM_MOODS, DIRECT_MOODS } from '../logic/exercises/reduccion';
import { SPECIES } from '../logic/proposition';
import {
	applyOperation,
	canReach,
	checkComplete,
	decodeName,
	hint,
	isComplete,
	operationsOf,
	startBoard,
	traditionalReduction,
	type Board,
	type Operation,
	type Premise,
	type Reduction
} from '../logic/reduction';
import {
	categorical,
	FIGURES,
	MOODS,
	moodById,
	syllogismOf,
	TERMS,
	type Categorical,
	type Mood
} from '../logic/syllogism';
import {
	completionText,
	hintText,
	letterText,
	operationFeedback,
	parts,
	quoted,
	reduccion,
	refusalText,
	sentence,
	stepLabel
} from './reduccion';

const { shared, directa, absurdum, modos } = reduccion;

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
	expect(text, where).not.toMatch(/undefined|null|NaN|\[object/);
	expect(text.split('«').length, `${where}: guillemets`).toBe(text.split('»').length);
	// No markdown or HTML.
	expect(text, where).not.toMatch(/[*_<>`]/);
	// The terms stand alone as words: never glued to a letter or a hyphen before them.
	expect(text, `${where}: glued term`).not.toMatch(/[\p{L}\-–][SMP](?!\p{L})/u);
}

/** A message: clean, and ending in final punctuation (a colon only where it introduces a list). */
function expectSentence(text: string, where: string, introducesList = false) {
	expectClean(text, where);
	expect(text, `${where}: final punctuation`).toMatch(introducesList ? /:$/ : /[.?!]$/);
	expect(text, `${where}: capital initial`).toMatch(/^[«¿\p{Lu}]/u);
}

/** Every operation the panel can ask for. */
const ALL_OPERATIONS: readonly Operation[] = [
	...(['major', 'minor', 'conclusion'] as const).flatMap((target) =>
		CONVERSION_KINDS.map((kind): Operation => ({ type: 'convert', target, kind }))
	),
	{ type: 'transpose' },
	{ type: 'conclude' }
];

interface Played {
	label: string;
	feedback: string;
	outcome: string;
}

/** Plays the traditional reduction of a mood and renders every message on the way. */
function play(mood: Mood) {
	const traditional = traditionalReduction(mood);
	if (traditional.kind !== 'direct') throw new Error(`${mood.name} is not direct`);
	const reduction: Reduction = traditional.reduction;
	const goal = syllogismOf(mood).conclusion;
	let board = startBoard(syllogismOf(mood));
	const hints = [hintText(hint(board, goal), isComplete(board, goal))];
	const checks: string[] = [];
	const steps: Played[] = [];
	for (const operation of operationsOf(reduction)) {
		const result = applyOperation(board, operation);
		if (!result.ok) throw new Error(`${mood.name}: traditional step refused`);
		const feedback = operationFeedback(board, operation, result, goal);
		board = result.board;
		steps.push({
			label: stepLabel(operation, board.perfect),
			feedback: feedback.text,
			outcome: feedback.outcome
		});
		hints.push(hintText(hint(board, goal), isComplete(board, goal)));
		if (board.conclusion !== null) {
			checks.push(completionText(checkComplete(board, goal), mood, board, goal));
		}
	}
	return { reduction, steps, hints, checks, board, goal };
}

/** The message of every operation tried on a board, refused or not. */
function tryAll(board: Board, goal: Categorical) {
	return ALL_OPERATIONS.map((operation) => {
		const result = applyOperation(board, operation);
		return {
			operation,
			ok: result.ok,
			refusal: result.ok ? null : result.refusal,
			...operationFeedback(board, operation, result, goal)
		};
	});
}

/** The first legal operation from the start that is a dead end, if any. */
function deadEndOf(mood: Mood) {
	const goal = syllogismOf(mood).conclusion;
	const board = startBoard(syllogismOf(mood));
	for (const operation of ALL_OPERATIONS) {
		const result = applyOperation(board, operation);
		if (result.ok && !canReach(result.board, goal)) {
			return { operation, result, feedback: operationFeedback(board, operation, result, goal) };
		}
	}
	return null;
}

const absurdumFor = (mood: Mood): Absurdum => {
	const found = absurdumOf(syllogismOf(mood));
	if (found === null) throw new Error(`${mood.name} has no ad absurdum`);
	return found;
};

/** The four propositions over the terms of a conclusion. */
const overTermsOf = (c: Categorical) => SPECIES.map((s) => categorical(s, c.subject, c.predicate));

const PREMISES: readonly Premise[] = ['major', 'minor'];

describe('the wording of a proposition', () => {
	it('writes the four species over S, M and P as the course does', () => {
		expect(sentence(categorical('A', 'S', 'P'))).toBe('Todo S es P');
		expect(sentence(categorical('E', 'P', 'M'))).toBe('Ningún P es M');
		expect(sentence(categorical('I', 'M', 'S'))).toBe('Algún M es S');
		expect(sentence(categorical('O', 'S', 'P'))).toBe('Algún S no es P');
		expect(quoted(categorical('O', 'S', 'P'))).toBe('«Algún S no es P»');
		expect(parts(categorical('O', 'M', 'P'))).toEqual({
			quantifier: 'Algún',
			subject: 'M',
			copula: 'no es',
			predicate: 'P'
		});
	});
});

describe('static strings', () => {
	it('has no empty, untrimmed or unclean strings', () => {
		for (const [path, text] of stringsIn(reduccion)) expectClean(text, path);
	});

	it('never says «diez modos»', () => {
		for (const [path, text] of stringsIn(reduccion)) expect(text, path).not.toMatch(/diez/i);
	});

	it('gives clean shared labels for every figure, term and row', () => {
		for (const f of FIGURES) {
			expectClean(shared.figure(f), `figure ${f}`);
			expectClean(modos.figureHeading(f), `heading ${f}`);
		}
		for (const t of TERMS) expectClean(shared.termLabel(t), t);
		const p = categorical('E', 'S', 'M');
		for (const role of ['major', 'minor', 'conclusion', 'reconverted'] as const) {
			expectClean(shared.rowLabel(role, p), role);
			expectClean(shared.rowLabel(role, p, true), role);
		}
		expectClean(shared.rowLabel('conclusion', null), 'empty conclusion');
		for (const kind of CONVERSION_KINDS) expectClean(shared.reconversionArrow(kind), kind);
		for (const [i, name] of absurdum.stepNames.entries()) {
			expectClean(absurdum.stepOf(i + 1, absurdum.stepNames.length, name), name);
		}
	});
});

describe('reducción directa', () => {
	it.each(DIRECT_MOODS.map((m) => [m.name, m] as const))(
		'%s: renders every step, check and hint of its traditional reduction',
		(_, mood) => {
			const { steps, hints, checks, board, goal } = play(mood);
			for (const step of steps) {
				expectClean(step.label, `${mood.name} label`);
				expectSentence(step.feedback, `${mood.name} feedback`);
				expect(step.outcome).not.toBe('refused');
				expect(step.outcome).not.toBe('dead-end');
			}
			for (const text of [...hints, ...checks]) expectSentence(text, `${mood.name} hint/check`);
			expect(isComplete(board, goal)).toBe(true);
			expect(checks.at(-1)).toContain(`${mood.name} se reduce a`);
		}
	);

	it.each(DIRECT_MOODS.map((m) => [m.name, m] as const))(
		'%s: renders a message for every operation at the start and after the claim',
		(_, mood) => {
			const goal = syllogismOf(mood).conclusion;
			const start = startBoard(syllogismOf(mood));
			const { reduction } = play(mood);
			const claimAt = operationsOf(reduction).findIndex((op) => op.type === 'conclude');
			let settled = start;
			for (const operation of operationsOf(reduction).slice(0, claimAt + 1)) {
				const result = applyOperation(settled, operation);
				if (!result.ok) throw new Error('refused');
				settled = result.board;
			}
			for (const board of [start, settled]) {
				for (const tried of tryAll(board, goal)) {
					expectSentence(tried.text, `${mood.name} ${JSON.stringify(tried.operation)}`);
				}
			}
		}
	);

	it('renders every refusal reason, conversion refusal and claim fault with real data', () => {
		const seen = new Set<string>();
		for (const mood of DIRECT_MOODS) {
			const goal = syllogismOf(mood).conclusion;
			const { reduction } = play(mood);
			const boards = [startBoard(syllogismOf(mood))];
			for (const operation of operationsOf(reduction)) {
				const result = applyOperation(boards.at(-1) as Board, operation);
				if (result.ok) boards.push(result.board);
			}
			for (const board of boards) {
				for (const tried of tryAll(board, goal)) {
					const r = tried.refusal;
					if (r === null) continue;
					if (r.reason === 'conversion') seen.add(`conversion:${r.why}`);
					else if (r.reason === 'figure') {
						seen.add(
							r.verdict.reason === 'middle-misplaced'
								? `misplaced:${r.verdict.figure}`
								: `faults:${r.verdict.faults.join('+')}`
						);
					} else seen.add(r.reason);
				}
			}
		}
		for (const expected of [
			'conversion:a-not-simple',
			'conversion:i-not-accidental',
			'conversion:o-not-convertible',
			'premises-settled',
			'no-conclusion',
			'misplaced:2',
			'misplaced:3',
			'misplaced:4'
		]) {
			expect(seen, expected).toContain(expected);
		}
		// The faults of a first-figure claim, one and both together.
		for (const faults of [
			['major-particular'],
			['minor-negative'],
			['major-particular', 'minor-negative']
		] as const) {
			expectSentence(directa.feedback.notLegitimate(faults), faults.join('+'));
		}
		// Real data for both faults: «Algún M es P; Ningún S es M».
		const both = applyOperation(
			{
				major: categorical('I', 'M', 'P'),
				minor: categorical('E', 'S', 'M'),
				perfect: null,
				conclusion: null
			},
			{ type: 'conclude' }
		);
		expect(both.ok).toBe(false);
		if (!both.ok) {
			const text = refusalText(
				both.refusal,
				{ type: 'conclude' },
				startBoard(syllogismOf(moodById('cesare')))
			);
			expect(text).toContain('ni la menor negativa');
		}
	});

	it('says the dead end at once, from a real dead end', () => {
		let count = 0;
		for (const mood of DIRECT_MOODS) {
			const dead = deadEndOf(mood);
			if (dead === null) continue;
			count++;
			expect(dead.feedback.outcome).toBe('dead-end');
			expectSentence(dead.feedback.text, `${mood.name} dead end`);
			if (!dead.result.ok) throw new Error('refused');
			expectSentence(
				hintText(hint(dead.result.board, syllogismOf(mood).conclusion), false),
				`${mood.name} dead-end hint`
			);
		}
		expect(count).toBeGreaterThan(0);
	});

	it('renders the unreachable and no-conclusion verdicts of the check', () => {
		// Camestres, then a Celarent whose conclusion is weakened por accidente.
		const mood = moodById('camestres');
		const goal = syllogismOf(mood).conclusion;
		let board = startBoard(syllogismOf(mood));
		expectSentence(completionText(checkComplete(board, goal), mood, board, goal), 'no-conclusion');
		const operations: Operation[] = [
			{ type: 'convert', target: 'minor', kind: 'simple' },
			{ type: 'transpose' },
			{ type: 'conclude' },
			{ type: 'convert', target: 'conclusion', kind: 'accidental' }
		];
		let last = null;
		for (const operation of operations) {
			const result = applyOperation(board, operation);
			if (!result.ok) throw new Error('refused');
			last = operationFeedback(board, operation, result, goal);
			board = result.board;
		}
		expect(last?.outcome).toBe('dead-end');
		const verdict = checkComplete(board, goal);
		expect(verdict).toEqual({ ok: false, reason: 'unreachable' });
		expectSentence(completionText(verdict, mood, board, goal), 'unreachable');
	});

	it('introduces the traditional reduction after another valid one', () => {
		for (const mood of [moodById('darapti'), moodById('bamalip')]) {
			const traditional = traditionalReduction(mood);
			if (traditional.kind !== 'direct') throw new Error('not direct');
			expectSentence(
				directa.feedback.traditional(mood.id, traditional.reduction.perfect),
				mood.name,
				true
			);
		}
	});

	it('renders the letters of every name', () => {
		for (const mood of MOODS) {
			for (const { letter, meaning } of decodeName(mood)) {
				if (meaning !== null) expectClean(letterText(meaning, mood), `${mood.name} ${letter}`);
			}
		}
	});
});

describe('reducción ad absurdum', () => {
	it.each(ABSURDUM_MOODS.map((m) => [m.name, m] as const))(
		'%s: renders every prompt and every answer of the four steps',
		(_, mood) => {
			const a = absurdumFor(mood);
			const c = a.original.conclusion;
			expectSentence(absurdum.negate.prompt(c), 'negate prompt');
			expectSentence(absurdum.negate.right(a), 'negate right');
			for (const chosen of overTermsOf(c)) {
				if (chosen.species === a.supposition.species) continue;
				expectSentence(absurdum.negate.wrong(chosen, a), `negate wrong ${chosen.species}`);
			}
			expectSentence(absurdum.refute.prompt(a), 'refute prompt');
			expectSentence(absurdum.refute.right(a), 'refute right');
			expectSentence(absurdum.refute.wrong(a.kept, a), 'refute wrong');
			expectSentence(absurdum.place.prompt, 'place prompt');
			expectSentence(absurdum.place.right(a), 'place right');
			expectSentence(absurdum.place.wrong(a), 'place wrong');
			expectSentence(absurdum.contradiction.prompt(a), 'contradiction prompt');
			expectSentence(absurdum.contradiction.right(a), 'contradiction right');
			expectSentence(absurdum.contradiction.wrong(a.kept, a), 'contradiction wrong');
			expectSentence(absurdum.closing(a), 'closing');
			expectSentence(absurdum.noDirect(mood, a), 'no direct');
			expectSentence(absurdum.complete(mood.id), 'complete');
		}
	);

	it('names the relation of each wrong supposition as the square does', () => {
		const a = absurdumFor(moodById('baroco'));
		const [, e, i, o] = overTermsOf(a.original.conclusion);
		expect(absurdum.negate.wrong(e, a)).toContain('subalternante');
		expect(absurdum.negate.wrong(i, a)).toContain('subcontraria');
		expect(absurdum.negate.wrong(o, a)).toContain('conclusión misma');
	});
});

describe('los modos', () => {
	it.each(MOODS.map((m) => [m.name, m] as const))('%s: renders its texts', (_, mood) => {
		const traditional = traditionalReduction(mood);
		expectClean(modos.vowels(mood), mood.name);
		expect(modos.vowels(mood)).toMatch(/^vocales [AEIO]-[AEIO]-[AEIO]$/);
		expectSentence(modos.announce(mood, traditional), mood.name);
		expect(modos.announce(mood, traditional)).toContain(mood.name);
		switch (traditional.kind) {
			case 'perfect':
				expectSentence(modos.perfectNote, mood.name);
				break;
			case 'direct': {
				const { reduction } = traditional;
				expectSentence(modos.reducesTo(mood.id, reduction.perfect), mood.name);
				for (const operation of operationsOf(reduction)) {
					expectClean(stepLabel(operation, reduction.perfect), mood.name);
				}
				break;
			}
			case 'absurdum':
				expectSentence(modos.absurdumSummary(absurdumFor(mood)), mood.name);
				break;
		}
		for (const { meaning } of decodeName(mood)) {
			if (meaning !== null) expectClean(letterText(meaning, mood), mood.name);
		}
	});

	it('has a scheme for every figure', () => {
		for (const f of FIGURES) expectSentence(modos.schemes[f], `scheme ${f}`);
	});
});

// ----- for review: `npx vitest run src/lib/content/reduccion.test.ts --silent=false` -----

const log = (title: string, lines: string[]) =>
	console.log(`\n=== ${title} ===\n${lines.map((l) => `  ${l}`).join('\n')}\n`);

describe('for review', () => {
	it('prints the static labels', () => {
		const lines = [
			...stringsIn(shared).map(([path, text]) => `shared${path}: ${text}`),
			...stringsIn(directa).map(([path, text]) => `directa${path}: ${text}`),
			...stringsIn(absurdum).map(([path, text]) => `absurdum${path}: ${text}`),
			...stringsIn(modos).map(([path, text]) => `modos${path}: ${text}`),
			`shared.figure(2): ${shared.figure(2)}`,
			`shared.rowLabel(minor, selected): ${shared.rowLabel('minor', categorical('E', 'S', 'M'), true)}`,
			`shared.rowLabel(conclusion, null): ${shared.rowLabel('conclusion', null)}`,
			`shared.reconversionArrow(accidental): ${shared.reconversionArrow('accidental')}`,
			`directa.panel.convert(minor): ${directa.panel.convert('minor')}`
		];
		log('Static labels', lines);
		expect(lines.length).toBeGreaterThan(0);
	});

	it('prints the traditional reduction of every direct mood, with hints and checks', () => {
		for (const mood of DIRECT_MOODS) {
			const { steps, hints, checks } = play(mood);
			const s = syllogismOf(mood);
			log(`${mood.name} (${shared.figure(mood.figure)})`, [
				`${quoted(s.major)} · ${quoted(s.minor)} ∴ ${quoted(s.conclusion)}`,
				`hint: ${hints[0]}`,
				...steps.flatMap((step, i) => [
					`${i + 1}. ${step.label}  [${step.outcome}]`,
					`   ${step.feedback}`,
					`   hint: ${hints[i + 1]}`
				]),
				...checks.map((c) => `check: ${c}`)
			]);
		}
		expect(DIRECT_MOODS.length).toBe(13);
	});

	it('prints every refusal and dead end, once each', () => {
		const seen = new Map<string, string>();
		for (const mood of DIRECT_MOODS) {
			const goal = syllogismOf(mood).conclusion;
			const { reduction } = play(mood);
			const boards = [startBoard(syllogismOf(mood))];
			for (const operation of operationsOf(reduction)) {
				const result = applyOperation(boards.at(-1) as Board, operation);
				if (result.ok) boards.push(result.board);
			}
			for (const board of boards) {
				for (const tried of tryAll(board, goal)) {
					if (tried.outcome !== 'refused' && tried.outcome !== 'dead-end') continue;
					const key = tried.refusal
						? JSON.stringify(tried.refusal)
						: `dead-end:${JSON.stringify(tried.operation)}`;
					if (!seen.has(key)) seen.set(key, `[${mood.name}] ${key}\n    ${tried.text}`);
				}
			}
		}
		log('Refusals and dead ends', [...seen.values()]);
		log('Claim faults', [
			directa.feedback.notLegitimate(['major-particular']),
			directa.feedback.notLegitimate(['minor-negative']),
			directa.feedback.notLegitimate(['major-particular', 'minor-negative'])
		]);
		expect(seen.size).toBeGreaterThan(0);
	});

	it('prints the other check verdicts, the traditional intro and the hints', () => {
		const camestres = moodById('camestres');
		const goal = syllogismOf(camestres).conclusion;
		log('Other messages', [
			`no-conclusion: ${directa.feedback.completion['no-conclusion']}`,
			`unreachable: ${directa.feedback.completion.unreachable(categorical('O', 'S', 'P'), goal)}`,
			`degenerate (not a dead end): ${directa.feedback.degenerate(categorical('E', 'P', 'M'), categorical('O', 'M', 'P'))}`,
			`traditional (Darapti): ${directa.feedback.traditional('darapti', 'darii')}`,
			`traditional (Bamalip): ${directa.feedback.traditional('bamalip', 'barbara')}`,
			`solution: ${directa.feedback.solutionShown}`,
			...ALL_OPERATIONS.map((op) => `hint ${JSON.stringify(op)}: ${hintText(op, false)}`),
			`hint complete: ${hintText(null, true)}`,
			`hint dead end: ${hintText(null, false)}`
		]);
		expect(goal).toBeDefined();
	});

	it('prints the letters of every name', () => {
		for (const mood of MOODS) {
			log(
				`Letters of ${mood.name}`,
				decodeName(mood).map(
					({ letter, meaning }) =>
						`${letter}  ${meaning === null ? '—' : letterText(meaning, mood)}`
				)
			);
		}
		expect(MOODS.length).toBe(19);
	});

	it('prints the four steps of Baroco and Bocardo', () => {
		for (const mood of ABSURDUM_MOODS) {
			const a = absurdumFor(mood);
			const c = a.original.conclusion;
			log(`Ad absurdum: ${mood.name}`, [
				`1. ${absurdum.stepNames[0]}`,
				`   prompt: ${absurdum.negate.prompt(c)}`,
				`   right: ${absurdum.negate.right(a)}`,
				...overTermsOf(c)
					.filter((p) => p.species !== a.supposition.species)
					.map((p) => `   wrong ${quoted(p)}: ${absurdum.negate.wrong(p, a)}`),
				`2. ${absurdum.stepNames[1]}`,
				`   prompt: ${absurdum.refute.prompt(a)}`,
				`   right: ${absurdum.refute.right(a)}`,
				`   wrong: ${absurdum.refute.wrong(a.kept, a)}`,
				`3. ${absurdum.stepNames[2]}`,
				`   prompt: ${absurdum.place.prompt}`,
				`   right: ${absurdum.place.right(a)}`,
				`   wrong: ${absurdum.place.wrong(a)}`,
				`4. ${absurdum.stepNames[3]}`,
				`   prompt: ${absurdum.contradiction.prompt(a)}`,
				`   right: ${absurdum.contradiction.right(a)}`,
				`   wrong: ${absurdum.contradiction.wrong(a.kept, a)}`,
				`closing: ${absurdum.closing(a)}`,
				`no direct: ${absurdum.noDirect(mood, a)}`,
				`complete: ${absurdum.complete(mood.id)}`
			]);
			expect(PREMISES).toContain(a.refuted);
		}
	});

	it('prints «Los modos»', () => {
		const lines: string[] = [modos.intro];
		for (const f of FIGURES) {
			lines.push('', modos.figureHeading(f), modos.schemes[f]);
			for (const mood of MOODS.filter((m) => m.figure === f)) {
				const traditional = traditionalReduction(mood);
				if (traditional.kind === 'perfect') lines.push(`${mood.name}: ${modos.perfectNote}`);
				else if (traditional.kind === 'direct') {
					const { reduction } = traditional;
					lines.push(
						`${mood.name}: ${modos.reducesTo(mood.id, reduction.perfect)} ${operationsOf(reduction)
							.map((op) => stepLabel(op, reduction.perfect))
							.join(' → ')}`
					);
				} else {
					lines.push(
						`${mood.name}: ${modos.absurdumOnly}. ${modos.absurdumSummary(absurdumFor(mood))}`
					);
				}
			}
		}
		lines.push('', ...stringsIn(modos.consonants).map(([, text]) => text));
		log('Los modos', lines);
		expect(lines.length).toBeGreaterThan(19);
	});
});
