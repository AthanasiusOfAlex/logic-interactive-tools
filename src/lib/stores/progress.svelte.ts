import {
	emptyProgress,
	record,
	sanitize,
	summarize,
	weights,
	type ProgressData,
	type TermsSetting
} from '#lib/logic/progress.js';

const STORAGE_KEY = 'logica-interactiva:v1';

type Exercise = 'construir' | 'inferir';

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

	record(exercise: Exercise, key: string, firstAttemptCorrect: boolean) {
		this.data.cuadro[exercise] = record(this.data.cuadro[exercise], key, firstAttemptCorrect);
		this.save();
	}

	setTerms(mode: TermsSetting) {
		this.data.settings.terms = mode;
		this.save();
	}

	/** Clears the stats and keeps the terms setting. */
	reset() {
		const terms = this.data.settings.terms;
		this.data = emptyProgress();
		this.data.settings.terms = terms;
		this.save();
	}

	weightsFor(exercise: Exercise, keys: readonly string[]) {
		return weights(this.data.cuadro[exercise], keys);
	}

	summary(exercise: Exercise) {
		return summarize(this.data.cuadro[exercise]);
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
