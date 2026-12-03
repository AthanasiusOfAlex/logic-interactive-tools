import {
	emptyProgress,
	record,
	sanitize,
	statsOf,
	summarize,
	weights,
	withStats,
	type ExerciseId,
	type ProgressData,
	type ReductionTermsSetting,
	type TermsSetting
} from '#lib/logic/progress.js';

const STORAGE_KEY = 'logica-interactiva:v1';

/** Shared progress, kept in localStorage when it is available. Browser only. */
class ProgressStore {
	data = $state<ProgressData>(emptyProgress());
	/** False until load() has run in the browser. */
	ready = $state(false);

	load() {
		if (this.ready) return;
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			this.data = sanitize(raw === null ? null : JSON.parse(raw));
		} catch {
			this.data = emptyProgress();
		}
		this.ready = true;
	}

	record(exercise: ExerciseId, key: string, firstAttemptCorrect: boolean) {
		const stats = record(statsOf(this.data, exercise), key, firstAttemptCorrect);
		this.data = withStats(this.data, exercise, stats);
		this.save();
	}

	setTerms(mode: TermsSetting) {
		this.data.settings.terms = mode;
		this.save();
	}

	setReduccionTerms(mode: ReductionTermsSetting) {
		this.data.settings.reduccionTerms = mode;
		this.save();
	}

	/** Clears the stats and keeps the settings. */
	reset() {
		const settings = this.data.settings;
		this.data = { ...emptyProgress(), settings };
		this.save();
	}

	/** The stats of one exercise, by case key. */
	statsFor(exercise: ExerciseId) {
		return statsOf(this.data, exercise);
	}

	weightsFor(exercise: ExerciseId, keys: readonly string[]) {
		return weights(statsOf(this.data, exercise), keys);
	}

	summary(exercise: ExerciseId) {
		return summarize(statsOf(this.data, exercise));
	}

	private save() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
		} catch {
			// Storage is missing or blocked: progress stays in memory.
		}
	}
}

export const progress = new ProgressStore();
