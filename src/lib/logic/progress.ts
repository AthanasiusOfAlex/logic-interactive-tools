/**
 * Progress bookkeeping for the exercises. Pure functions: no browser APIs.
 */

export interface CaseStats {
	attempts: number;
	correct: number;
}

/** Stats of one exercise, by case key. */
export type ExerciseStats = Record<string, CaseStats>;

export type TermsSetting = 'concrete' | 'abstract';

/**
 * The terms of the reduction exercises. «auto»: abstract until every mood of
 * the exercise has been attempted with S, M and P, concrete from then on.
 */
export type ReductionTermsSetting = 'auto' | TermsSetting;

export interface ProgressData {
	version: 1;
	cuadro: { construir: ExerciseStats; inferir: ExerciseStats };
	reduccion: { directa: ExerciseStats; absurdum: ExerciseStats };
	resolucion: { guiada: ExerciseStats; resolver: ExerciseStats };
	settings: { terms: TermsSetting; reduccionTerms: ReductionTermsSetting };
}

export function emptyProgress(): ProgressData {
	return {
		version: 1,
		cuadro: { construir: {}, inferir: {} },
		reduccion: { directa: {}, absurdum: {} },
		resolucion: { guiada: {}, resolver: {} },
		settings: { terms: 'concrete', reduccionTerms: 'auto' }
	};
}

/** Every exercise that keeps stats. The ids are unique across the tools. */
export type ExerciseId = 'construir' | 'inferir' | 'directa' | 'absurdum' | 'guiada' | 'resolver';

export const EXERCISE_IDS: readonly ExerciseId[] = [
	'construir',
	'inferir',
	'directa',
	'absurdum',
	'guiada',
	'resolver'
];

export function statsOf(data: ProgressData, exercise: ExerciseId): ExerciseStats {
	switch (exercise) {
		case 'construir':
		case 'inferir':
			return data.cuadro[exercise];
		case 'directa':
		case 'absurdum':
			return data.reduccion[exercise];
		case 'guiada':
		case 'resolver':
			return data.resolucion[exercise];
	}
}

/** Returns new data in which one exercise has the given stats. */
export function withStats(
	data: ProgressData,
	exercise: ExerciseId,
	stats: ExerciseStats
): ProgressData {
	switch (exercise) {
		case 'construir':
		case 'inferir':
			return { ...data, cuadro: { ...data.cuadro, [exercise]: stats } };
		case 'directa':
		case 'absurdum':
			return { ...data, reduccion: { ...data.reduccion, [exercise]: stats } };
		case 'guiada':
		case 'resolver':
			return { ...data, resolucion: { ...data.resolucion, [exercise]: stats } };
	}
}

/** Returns a new stats object with one more attempt for `key`. */
export function record(
	stats: ExerciseStats,
	key: string,
	firstAttemptCorrect: boolean
): ExerciseStats {
	const prev = stats[key] ?? { attempts: 0, correct: 0 };
	return {
		...stats,
		[key]: {
			attempts: prev.attempts + 1,
			correct: prev.correct + (firstAttemptCorrect ? 1 : 0)
		}
	};
}

/**
 * Relative weight of each case when drawing the next exercise:
 *   never attempted:  2
 *   attempted:        1 + 3 * (1 - correct / attempts)
 * so a case always answered correctly weighs 1 and one always missed weighs 4.
 */
export function weights(stats: ExerciseStats, keys: readonly string[]): Record<string, number> {
	const result: Record<string, number> = {};
	for (const key of keys) {
		const s = stats[key];
		result[key] = !s || s.attempts === 0 ? 2 : 1 + 3 * (1 - s.correct / s.attempts);
	}
	return result;
}

export function summarize(stats: ExerciseStats): { attempts: number; correct: number } {
	let attempts = 0;
	let correct = 0;
	for (const s of Object.values(stats)) {
		attempts += s.attempts;
		correct += s.correct;
	}
	return { attempts, correct };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
	typeof v === 'object' && v !== null && !Array.isArray(v);

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

function sanitizeStats(value: unknown): ExerciseStats {
	const result: ExerciseStats = {};
	if (!isRecord(value)) return result;
	for (const [key, s] of Object.entries(value)) {
		if (!isRecord(s)) continue;
		const { attempts, correct } = s;
		if (isCount(attempts) && isCount(correct) && correct <= attempts) {
			result[key] = { attempts, correct };
		}
	}
	return result;
}

/**
 * Turns whatever was read from storage into valid data, dropping what is
 * malformed. Data stored before a tool existed simply lacks its part, which
 * comes out empty: the version does not change when a tool is added.
 */
export function sanitize(value: unknown): ProgressData {
	const data = emptyProgress();
	if (!isRecord(value) || value.version !== 1) return data;
	if (isRecord(value.cuadro)) {
		data.cuadro.construir = sanitizeStats(value.cuadro.construir);
		data.cuadro.inferir = sanitizeStats(value.cuadro.inferir);
	}
	if (isRecord(value.reduccion)) {
		data.reduccion.directa = sanitizeStats(value.reduccion.directa);
		data.reduccion.absurdum = sanitizeStats(value.reduccion.absurdum);
	}
	if (isRecord(value.resolucion)) {
		data.resolucion.guiada = sanitizeStats(value.resolucion.guiada);
		data.resolucion.resolver = sanitizeStats(value.resolucion.resolver);
	}
	if (isRecord(value.settings)) {
		if (value.settings.terms === 'abstract') data.settings.terms = 'abstract';
		const reduccionTerms = value.settings.reduccionTerms;
		if (reduccionTerms === 'abstract' || reduccionTerms === 'concrete') {
			data.settings.reduccionTerms = reduccionTerms;
		}
	}
	return data;
}
