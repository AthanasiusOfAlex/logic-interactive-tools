/** Italian text of the progress feature. */

import type { Progreso } from '../types';

const exercises = (n: number) => (n === 1 ? '1 esercizio' : `${n} esercizi`);
const corrects = (n: number) => (n === 1 ? '1 corretto' : `${n} corretti`);

export const progreso: Progreso = {
	heading: 'Il tuo progresso',
	summary: (attempts: number, correct: number): string =>
		attempts === 0
			? 'Non hai ancora fatto nessun esercizio.'
			: `${exercises(attempts)}, ${corrects(correct)} al primo tentativo`,
	deviceNote: 'Il progresso è salvato solo su questo dispositivo.',
	reset: 'Cancella il progresso',
	confirm: 'Cancellare tutto il progresso di questo dispositivo?',
	confirmYes: 'Sì, cancella',
	confirmNo: 'Annulla',
	done: 'Progresso cancellato.'
};
