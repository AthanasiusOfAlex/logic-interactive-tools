/**
 * The square of opposition (course notes 3.5): relations between the four
 * species, inference of truth values by form alone, and truth by materia.
 */

import { qualityOf, quantityOf, othersOf, speciesOf, type Species } from './proposition';

export type Relation = 'contradictory' | 'contrary' | 'subcontrary' | 'subalternation';

export const RELATIONS: readonly Relation[] = [
	'contradictory',
	'contrary',
	'subcontrary',
	'subalternation'
];

/** The six edges of the square, each listed once. */
export const EDGES: readonly { a: Species; b: Species; relation: Relation }[] = [
	{ a: 'A', b: 'E', relation: 'contrary' },
	{ a: 'I', b: 'O', relation: 'subcontrary' },
	{ a: 'A', b: 'I', relation: 'subalternation' },
	{ a: 'E', b: 'O', relation: 'subalternation' },
	{ a: 'A', b: 'O', relation: 'contradictory' },
	{ a: 'E', b: 'I', relation: 'contradictory' }
];

/** Every pair of distinct species stands in exactly one relation. */
export function relationBetween(a: Species, b: Species): Relation {
	if (a === b) throw new Error(`No relation between ${a} and itself`);
	const sameQuantity = quantityOf(a) === quantityOf(b);
	const sameQuality = qualityOf(a) === qualityOf(b);
	if (!sameQuantity && !sameQuality) return 'contradictory';
	if (sameQuality) return 'subalternation';
	return quantityOf(a) === 'universal' ? 'contrary' : 'subcontrary';
}

/**
 * The species that stands in the given relation to this one, or null when
 * there is none (a particular has no contrary; a universal has no subcontrary).
 */
export function related(species: Species, relation: Relation): Species | null {
	return othersOf(species).find((other) => relationBetween(species, other) === relation) ?? null;
}

/** Within a subalternation, the universal is the subalternant. */
export type SubalternRole = 'subalternant' | 'subalternate';

export function subalternRole(species: Species): SubalternRole {
	return quantityOf(species) === 'universal' ? 'subalternant' : 'subalternate';
}

/** What two species differ in. Useful for explaining how to get from one to the other. */
export function differences(a: Species, b: Species): { quantity: boolean; quality: boolean } {
	return {
		quantity: quantityOf(a) !== quantityOf(b),
		quality: qualityOf(a) !== qualityOf(b)
	};
}

export type TruthValue = 'V' | 'F';
/** 'ind' is the course's «indeterminado»: the form alone does not settle it. */
export type Inferred = TruthValue | 'ind';

/**
 * The single rule that licenses (or blocks) an inference. Each one maps to a
 * sentence of the course notes; the Spanish text is in es.ts.
 */
export type RuleId =
	| 'contradictory' // one true, the other false: the value flips
	| 'contrary-from-true' // cannot both be true: V -> F
	| 'contrary-from-false' // can both be false: F -> indeterminado
	| 'subcontrary-from-false' // cannot both be false: F -> V
	| 'subcontrary-from-true' // can both be true: V -> indeterminado
	| 'descent-from-true' // truth descends: universal V -> particular V
	| 'descent-from-false' // falsity does not descend: universal F -> indeterminado
	| 'ascent-from-false' // falsity ascends: particular F -> universal F
	| 'ascent-from-true'; // truth does not ascend: particular V -> indeterminado

export interface Inference {
	value: Inferred;
	relation: Relation;
	rule: RuleId;
}

const flip = (value: TruthValue): TruthValue => (value === 'V' ? 'F' : 'V');

/**
 * Given that `given` has truth value `value`, what follows for `target`?
 * One direct relation always connects the two, so one rule always suffices.
 */
export function infer(given: Species, value: TruthValue, target: Species): Inference {
	const relation = relationBetween(given, target);
	switch (relation) {
		case 'contradictory':
			return { value: flip(value), relation, rule: 'contradictory' };
		case 'contrary':
			return value === 'V'
				? { value: 'F', relation, rule: 'contrary-from-true' }
				: { value: 'ind', relation, rule: 'contrary-from-false' };
		case 'subcontrary':
			return value === 'F'
				? { value: 'V', relation, rule: 'subcontrary-from-false' }
				: { value: 'ind', relation, rule: 'subcontrary-from-true' };
		case 'subalternation':
			if (subalternRole(given) === 'subalternant') {
				return value === 'V'
					? { value: 'V', relation, rule: 'descent-from-true' }
					: { value: 'ind', relation, rule: 'descent-from-false' };
			}
			return value === 'F'
				? { value: 'F', relation, rule: 'ascent-from-false' }
				: { value: 'ind', relation, rule: 'ascent-from-true' };
	}
}

/** Inference for each of the three other species. */
export function inferAll(given: Species, value: TruthValue): Partial<Record<Species, Inference>> {
	const result: Partial<Record<Species, Inference>> = {};
	for (const target of othersOf(given)) result[target] = infer(given, value, target);
	return result;
}

/** Materia of a subject/predicate pair (course notes 3.2 and 3.5 §4). */
export type Materia = 'necessary' | 'impossible' | 'contingent';

export const MATERIAS: readonly Materia[] = ['necessary', 'impossible', 'contingent'];

/**
 * In necessary matter the predicate belongs to every subject; in impossible
 * matter to none; in contingent matter to some and not to others.
 */
export function truthInMateria(materia: Materia, species: Species): TruthValue {
	const affirmativeHolds: Record<Materia, Record<'universal' | 'particular', boolean>> = {
		necessary: { universal: true, particular: true },
		impossible: { universal: false, particular: false },
		contingent: { universal: false, particular: true }
	};
	// The negative of each quantity is the contradictory of the affirmative of
	// the other quantity, so it is true exactly when that affirmative is false.
	const quantity = quantityOf(species);
	if (qualityOf(species) === 'affirmative') {
		return affirmativeHolds[materia][quantity] ? 'V' : 'F';
	}
	const contradictory = speciesOf(
		quantity === 'universal' ? 'particular' : 'universal',
		'affirmative'
	);
	return affirmativeHolds[materia][quantityOf(contradictory)] ? 'F' : 'V';
}

/** The materias in which the given species has the given value. Never empty. */
export function materiasWhere(species: Species, value: TruthValue): Materia[] {
	return MATERIAS.filter((materia) => truthInMateria(materia, species) === value);
}
