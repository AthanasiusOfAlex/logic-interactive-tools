/** English text of the progress feature. */

import type { Progreso } from '../types';

const exercises = (n: number) => (n === 1 ? '1 exercise' : `${n} exercises`);
// «correct» does not change with the number.
const corrects = (n: number) => `${n} correct`;

export const progreso: Progreso = {
	heading: 'Your progress',
	summary: (attempts: number, correct: number): string =>
		attempts === 0
			? 'You have not done any exercises yet.'
			: `${exercises(attempts)}, ${corrects(correct)} on the first attempt`,
	deviceNote: 'Progress is saved only on this device.',
	reset: 'Clear progress',
	confirm: 'Clear all progress on this device?',
	confirmYes: 'Yes, clear it',
	confirmNo: 'Cancel',
	done: 'Progress cleared.'
};
