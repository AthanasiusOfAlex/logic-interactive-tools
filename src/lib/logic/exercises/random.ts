/**
 * Random choice for the exercise generators, seedable so that exercises can
 * be reproduced in tests.
 */

/** Returns a number in [0, 1). */
export type Rng = () => number;

/** Small seedable generator. */
export function mulberry32(seed: number): Rng {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function pick<T>(items: readonly T[], rng: Rng): T {
	if (items.length === 0) throw new Error('Cannot pick from an empty list');
	return items[Math.floor(rng() * items.length)];
}

export function pickWeighted<T>(items: readonly T[], weight: (item: T) => number, rng: Rng): T {
	const weights = items.map((item) => Math.max(0, weight(item)));
	const total = weights.reduce((sum, w) => sum + w, 0);
	if (total <= 0) return pick(items, rng);
	let roll = rng() * total;
	for (let i = 0; i < items.length; i++) {
		roll -= weights[i];
		if (roll < 0) return items[i];
	}
	return items[items.length - 1];
}
