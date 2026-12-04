/**
 * The four species of categorical enunciation (course notes 3.3).
 *
 * Identifiers are English; every label a student reads lives in src/lib/content/.
 */

export type Species = 'A' | 'E' | 'I' | 'O';
export type Quantity = 'universal' | 'particular';
export type Quality = 'affirmative' | 'negative';

/** Reading order of the square: A and E on top, I and O below. */
export const SPECIES: readonly Species[] = ['A', 'E', 'I', 'O'];

const QUANTITY: Record<Species, Quantity> = {
	A: 'universal',
	E: 'universal',
	I: 'particular',
	O: 'particular'
};

const QUALITY: Record<Species, Quality> = {
	A: 'affirmative',
	E: 'negative',
	I: 'affirmative',
	O: 'negative'
};

export function quantityOf(species: Species): Quantity {
	return QUANTITY[species];
}

export function qualityOf(species: Species): Quality {
	return QUALITY[species];
}

export function speciesOf(quantity: Quantity, quality: Quality): Species {
	if (quantity === 'universal') return quality === 'affirmative' ? 'A' : 'E';
	return quality === 'affirmative' ? 'I' : 'O';
}

/** The three species other than the given one, in reading order. */
export function othersOf(species: Species): Species[] {
	return SPECIES.filter((s) => s !== species);
}

/** Position in the square: universals on the top row, affirmatives on the left. */
export interface Corner {
	row: 0 | 1;
	col: 0 | 1;
}

export function cornerOf(species: Species): Corner {
	return {
		row: quantityOf(species) === 'universal' ? 0 : 1,
		col: qualityOf(species) === 'affirmative' ? 0 : 1
	};
}
