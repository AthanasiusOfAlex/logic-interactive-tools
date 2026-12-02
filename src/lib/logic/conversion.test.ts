import { describe, expect, it } from 'vitest';
import { convert, conversionsOf } from './conversion';
import { categorical } from './syllogism';
import type { Species } from './proposition';

const on = (species: Species) => categorical(species, 'S', 'P');

describe('convert', () => {
	it('simple: E and I convert, A and O are refused', () => {
		expect(convert(on('A'), 'simple')).toEqual({ ok: false, reason: 'a-not-simple' });
		expect(convert(on('E'), 'simple')).toEqual({
			ok: true,
			result: categorical('E', 'P', 'S'),
			degenerate: false
		});
		expect(convert(on('I'), 'simple')).toEqual({
			ok: true,
			result: categorical('I', 'P', 'S'),
			degenerate: false
		});
		expect(convert(on('O'), 'simple')).toEqual({ ok: false, reason: 'o-not-convertible' });
	});

	it('accidental: A gives I, E gives O (degenerate), I and O are refused', () => {
		expect(convert(on('A'), 'accidental')).toEqual({
			ok: true,
			result: categorical('I', 'P', 'S'),
			degenerate: false
		});
		expect(convert(on('E'), 'accidental')).toEqual({
			ok: true,
			result: categorical('O', 'P', 'S'),
			degenerate: true
		});
		expect(convert(on('I'), 'accidental')).toEqual({ ok: false, reason: 'i-not-accidental' });
		expect(convert(on('O'), 'accidental')).toEqual({ ok: false, reason: 'o-not-convertible' });
	});

	it('simple conversion twice gives back the original', () => {
		for (const species of ['E', 'I'] as const) {
			const first = convert(on(species), 'simple');
			if (!first.ok) throw new Error('refused');
			const second = convert(first.result, 'simple');
			expect(second.ok && second.result, species).toEqual(on(species));
		}
	});
});

describe('conversionsOf', () => {
	it('lists what each species admits', () => {
		expect(conversionsOf('A')).toEqual(['accidental']);
		expect(conversionsOf('E')).toEqual(['simple', 'accidental']);
		expect(conversionsOf('I')).toEqual(['simple']);
		expect(conversionsOf('O')).toEqual([]);
	});
});
