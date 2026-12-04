/** Spanish text of the progress feature. */

const exercises = (n: number) => (n === 1 ? '1 ejercicio' : `${n} ejercicios`);
const corrects = (n: number) => (n === 1 ? '1 correcto' : `${n} correctos`);

export const progreso = {
	heading: 'Tu progreso',
	summary: (attempts: number, correct: number): string =>
		attempts === 0
			? 'Todavía no has hecho ningún ejercicio.'
			: `${exercises(attempts)}, ${corrects(correct)} al primer intento`,
	deviceNote: 'El progreso se guarda solo en este dispositivo.',
	reset: 'Borrar el progreso',
	confirm: '¿Borrar todo el progreso de este dispositivo?',
	confirmYes: 'Sí, borrar',
	confirmNo: 'Cancelar',
	done: 'Progreso borrado.'
} as const;
