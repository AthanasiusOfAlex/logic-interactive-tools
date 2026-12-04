import { describe, expect, it } from 'vitest';
import { marks, questionsFor } from '#lib/content/es/resolucion.js';
import { CONDITIONS, PAIRS, diagnose, resolvePair, takenAs } from '#lib/logic/resolution.js';
import { TERMS, categorical } from '#lib/logic/syllogism.js';
import {
	BLANK_VIEW,
	EMPTY_DRAFT,
	answerOf,
	builtOf,
	guidedView,
	marksOf,
	settledConditions,
	settledView,
	verdictTone,
	type Draft
} from './resolution-view.js';

const resolutions = PAIRS.map((pair) => ({ id: pair.id, r: resolvePair(pair) }));

describe('guidedView', () => {
	it('shows nothing before the first answer', () => {
		for (const { r } of resolutions) expect(guidedView(r, [], false)).toEqual(BLANK_VIEW);
	});

	it('colours the middle after the first question and every term after the second', () => {
		for (const { r } of resolutions) {
			const first = guidedView(r, ['middle'], false);
			expect(first.known).toEqual([r.middle]);
			expect(first.marked).toBeNull();
			expect(first.conditions).toBeNull();

			const second = guidedView(r, ['middle', 'subject'], false);
			expect(second.known).toEqual(TERMS);
			expect(second.marked).toEqual([]);
			expect(Object.values(second.conditions ?? {})).toEqual([
				'pending',
				'pending',
				'pending',
				'pending'
			]);
		}
	});

	it.each(resolutions)('$id: the conditions settle up to the first that fails', ({ r }) => {
		const ids = questionsFor(r, null).map((q) => q.id);
		const view = guidedView(r, ids, true);
		const firstFailed = CONDITIONS.findIndex((id) => !r.conditions[id].met);
		CONDITIONS.forEach((id, i) => {
			const expected =
				firstFailed === -1 || i < firstFailed ? 'met' : i === firstFailed ? 'failed' : 'pending';
			expect(view.conditions?.[id]).toBe(expected);
		});
		expect(view.marked).toEqual([r.middle, r.majorTerm, r.minorTerm]);
	});

	it.each(resolutions)('$id: nothing shown is taken back by a later answer', ({ r }) => {
		const ids = questionsFor(r, null).map((q) => q.id);
		let before = guidedView(r, [], false);
		for (let n = 1; n <= ids.length; n += 1) {
			const after = guidedView(r, ids.slice(0, n), n === ids.length);
			for (const term of before.known) expect(after.known).toContain(term);
			for (const term of before.marked ?? []) expect(after.marked).toContain(term);
			for (const id of CONDITIONS) {
				const was = before.conditions?.[id] ?? 'pending';
				if (was !== 'pending') expect(after.conditions?.[id]).toBe(was);
			}
			before = after;
		}
	});

	it('marks a term only once its question is answered', () => {
		// Ferio (EI-1): a negative premise, so the major term has its question.
		const r = resolutions.find(({ id }) => id === 'EI-1')!.r;
		const ids = questionsFor(r, null).map((q) => q.id);
		expect(ids).toEqual([
			'middle',
			'subject',
			'negatives',
			'particulars',
			'middleTaken',
			'extremes',
			'quality',
			'quantity'
		]);
		expect(guidedView(r, ids.slice(0, 4), false).marked).toEqual([]);
		expect(guidedView(r, ids.slice(0, 5), false).marked).toEqual([r.middle]);
		expect(guidedView(r, ids.slice(0, 6), false).marked).toEqual([r.middle, r.majorTerm]);
		expect(guidedView(r, ids.slice(0, 7), false).marked).toEqual([r.middle, r.majorTerm]);
		expect(guidedView(r, ids, true).marked).toEqual([r.middle, r.majorTerm, r.minorTerm]);
	});

	it('settles the fourth condition without a question when no premise is negative', () => {
		// Barbara (AA-1).
		const r = resolutions.find(({ id }) => id === 'AA-1')!.r;
		const ids = questionsFor(r, null).map((q) => q.id);
		expect(ids).not.toContain('extremes');
		const at = ids.indexOf('middleTaken');
		expect(guidedView(r, ids.slice(0, at), false).conditions?.extremes).toBe('pending');
		expect(guidedView(r, ids.slice(0, at + 1), false).conditions?.extremes).toBe('met');
	});
});

describe('settledView', () => {
	it.each(resolutions)('$id: shows every term, every mark and every condition', ({ r }) => {
		const view = settledView(r);
		expect(view.known).toEqual(TERMS);
		expect(view.marked).toEqual(TERMS);
		expect(view.conditions).toEqual(settledConditions(r));
		for (const id of CONDITIONS) {
			expect(view.conditions?.[id]).toBe(r.failed.includes(id) ? 'failed' : 'met');
		}
	});
});

describe('marksOf', () => {
	const p = categorical('A', 'M', 'P');

	it('keeps no line without the marks', () => {
		expect(marksOf(p, null, marks)).toBeUndefined();
	});

	it('keeps the line, empty, before a term is marked', () => {
		expect(marksOf(p, [], marks)).toEqual({});
	});

	it('marks a term as it is taken in the proposition', () => {
		expect(marksOf(p, ['M'], marks)).toEqual({ subject: marks.universal });
		expect(marksOf(p, ['S', 'P'], marks)).toEqual({ predicate: marks.particular });
		for (const { r } of resolutions) {
			for (const premise of [r.major, r.minor]) {
				const all = marksOf(premise, TERMS, marks);
				expect(all?.subject).toBe(marks[takenAs(premise, premise.subject)]);
				expect(all?.predicate).toBe(marks[takenAs(premise, premise.predicate)]);
			}
		}
	});
});

describe('the draft of a conclusion', () => {
	const full: Draft = {
		...EMPTY_DRAFT,
		quantifier: 'algun',
		subject: 'S',
		copula: 'negative',
		predicate: 'P'
	};

	it('is incomplete while a piece is missing', () => {
		expect(answerOf(EMPTY_DRAFT)).toBe('incomplete');
		for (const piece of ['quantifier', 'subject', 'copula', 'predicate'] as const) {
			expect(answerOf({ ...full, [piece]: null })).toBe('incomplete');
			expect(builtOf({ ...full, [piece]: null })).toBeNull();
		}
	});

	it('states the four species', () => {
		const species = [
			['todo', 'affirmative', 'A'],
			['ningun', 'affirmative', 'E'],
			['algun', 'affirmative', 'I'],
			['algun', 'negative', 'O']
		] as const;
		for (const [quantifier, copula, expected] of species) {
			const draft = { ...full, quantifier, copula };
			expect(builtOf(draft)).toEqual(categorical(expected, 'S', 'P'));
			expect(answerOf(draft)).toEqual({
				kind: 'conclusion',
				proposition: categorical(expected, 'S', 'P')
			});
		}
	});

	it('turns away «Todo… no es» and «Ningún… no es»', () => {
		for (const quantifier of ['todo', 'ningun'] as const) {
			const draft = { ...full, quantifier };
			expect(answerOf(draft)).toBe('non-canonical');
			expect(builtOf(draft)).toBeNull();
		}
	});

	it('answers «none» only with its reason, whatever the pieces say', () => {
		expect(answerOf({ ...full, none: true })).toBe('incomplete');
		expect(builtOf({ ...full, none: true })).toBeNull();
		expect(answerOf({ ...full, none: true, reason: 'middle' })).toEqual({
			kind: 'none',
			reason: 'middle'
		});
		expect(builtOf({ ...full, none: true, reason: 'middle' })).toBeNull();
	});
});

describe('verdictTone', () => {
	it('is green only for the right answer, and red only for one that does not follow', () => {
		const tones = new Set<string>();
		for (const { r } of resolutions) {
			const answers = [
				...(['A', 'E', 'I', 'O'] as const).flatMap((species) =>
					TERMS.flatMap((subject) =>
						TERMS.filter((predicate) => predicate !== subject).map((predicate) => ({
							kind: 'conclusion' as const,
							proposition: categorical(species, subject, predicate)
						}))
					)
				),
				...CONDITIONS.map((reason) => ({ kind: 'none' as const, reason }))
			];
			for (const answer of answers) {
				const verdict = diagnose(answer, r);
				const tone = verdictTone(verdict);
				tones.add(`${verdict.kind}:${tone}`);
				expect(tone === 'ok').toBe(verdict.kind === 'correct');
				if (verdict.kind === 'weakened' || verdict.kind === 'reversed-follows') {
					expect(tone).toBe('info');
				}
				if (verdict.kind === 'extremes-reversed') {
					expect(tone).toBe(verdict.follows === 'no' ? 'bad' : 'info');
				}
			}
		}
		expect(tones).toContain('correct:ok');
		expect(tones).toContain('weakened:info');
		expect(tones).toContain('reversed-follows:info');
		expect(tones).toContain('extremes-reversed:info');
		expect(tones).toContain('sterile:bad');
	});
});
