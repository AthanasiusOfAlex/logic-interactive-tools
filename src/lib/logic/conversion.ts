/**
 * Conversion (course notes 3.6): subject and predicate change places, the
 * quality and the truth are kept.
 *
 *  - simple: the quantity is kept. E and I.
 *  - accidental («por accidente»): universal becomes particular. A; and E too,
 *    a conversion the notes call degenerate: it exists but only weakens.
 *  - O does not convert in either way. Contraposition is not used here.
 */

import type { Species } from './proposition';
import type { Categorical } from './syllogism';

export type ConversionKind = 'simple' | 'accidental';

export const CONVERSION_KINDS: readonly ConversionKind[] = ['simple', 'accidental'];

/** Why a species does not admit a conversion. */
export type ConversionRefusal =
	/** A taken simply would take its predicate universally. */
	| 'a-not-simple'
	/** I is already particular: there is no quantity to lower. */
	| 'i-not-accidental'
	/** O converts neither simply nor por accidente. */
	| 'o-not-convertible';

export type Conversion =
	| {
			ok: true;
			result: Categorical;
			/** True for E por accidente: legitimate, but never useful. */
			degenerate: boolean;
	  }
	| { ok: false; reason: ConversionRefusal };

/** The species each conversion gives; null where the species does not admit it. */
const RESULT: Record<ConversionKind, Record<Species, Species | null>> = {
	simple: { A: null, E: 'E', I: 'I', O: null },
	accidental: { A: 'I', E: 'O', I: null, O: null }
};

function refusalFor(species: Species, kind: ConversionKind): ConversionRefusal {
	if (species === 'O') return 'o-not-convertible';
	return kind === 'simple' ? 'a-not-simple' : 'i-not-accidental';
}

export function convert(p: Categorical, kind: ConversionKind): Conversion {
	const species = RESULT[kind][p.species];
	if (species === null) return { ok: false, reason: refusalFor(p.species, kind) };
	return {
		ok: true,
		result: { species, subject: p.predicate, predicate: p.subject },
		degenerate: kind === 'accidental' && p.species === 'E'
	};
}

/** The conversions a species admits, the useful one first. */
export function conversionsOf(species: Species): ConversionKind[] {
	const probe: Categorical = { species, subject: 'S', predicate: 'P' };
	return CONVERSION_KINDS.filter((kind) => convert(probe, kind).ok);
}
