/**
 * English text of the app shell: home, navigation, placeholders.
 * Text that belongs to one tool lives in that tool's own file (cuadro.ts, …).
 */

import type { ModeText, ReduccionModeId, ResolucionModeId, ShellText, ToolText } from '../types';

export const tools: readonly ToolText[] = [
	{
		id: 'cuadro',
		route: 'cuadro',
		numeral: 'I',
		short: 'Square',
		title: 'The square of opposition',
		description:
			'Form the four enunciations of the square from one of them, and infer the truth value of the others.',
		unit: 'Unit 3 · 3.5',
		available: true
	},
	{
		id: 'reduccion',
		route: 'reduccion',
		numeral: 'II',
		short: 'Reduction',
		title: 'The reduction of the imperfect moods',
		description:
			'Reduce the syllogisms of the second, third, and fourth figures to the perfect moods of the first.',
		unit: 'Unit 4 · 4.5',
		available: true
	},
	{
		id: 'resolucion',
		route: 'resolucion',
		numeral: 'III',
		short: 'Solving',
		title: 'Solving syllogisms',
		description:
			'Given two premises, find the conclusion that follows from them, or recognize that no conclusion follows.',
		unit: 'Unit 4 · 4.4',
		available: true
	}
];

export const cuadroModes: readonly ModeText[] = [
	{
		id: 'construir',
		route: 'cuadro/construir',
		title: 'Build the square',
		description: 'From one enunciation, form the other three of the square.',
		available: true
	},
	{
		id: 'inferir',
		route: 'cuadro/inferir',
		title: 'Infer truth values',
		description:
			'Given the value of one enunciation, deduce the value of the others, or recognize that it remains undetermined.',
		available: true
	},
	{
		id: 'explorar',
		route: 'cuadro/explorar',
		title: 'Explore the square',
		description:
			'Look up the relations, their rules, and the truth values according to the matter.',
		available: true
	}
];

export const reduccionModes: readonly ModeText<ReduccionModeId>[] = [
	{
		id: 'directa',
		route: 'reduccion/directa',
		title: 'Direct reduction',
		description:
			'Bring each imperfect mood to the first figure by converting and transposing its premises.',
		available: true
	},
	{
		id: 'absurdum',
		route: 'reduccion/absurdum',
		title: 'Reduction ad absurdum',
		description:
			'Prove Baroco and Bocardo by supposing the conclusion false until a contradiction is reached.',
		available: true
	},
	{
		id: 'modos',
		route: 'reduccion/modos',
		title: 'The moods',
		description:
			'Look up the nineteen moods by figure, and the reduction of each one, step by step.',
		available: true
	}
];

export const resolucionModes: readonly ModeText<ResolucionModeId>[] = [
	{
		id: 'guiada',
		route: 'resolucion/guiada',
		title: 'Guided solving',
		description: 'Find the conclusion of two premises step by step, with a question at each step.',
		available: true
	},
	{
		id: 'resolver',
		route: 'resolucion/resolver',
		title: 'Solve',
		description:
			'Form the conclusion of two premises, or recognize that there is none and say which condition fails.',
		available: true
	},
	{
		id: 'algoritmo',
		route: 'resolucion/algoritmo',
		title: 'The algorithm',
		description:
			'Look up the four steps and the four conditions, and explore the sixty-four pairs of premises.',
		available: true
	}
];

/** The table of the shell (the Spanish names it `es`). */
export const shell: ShellText = {
	app: {
		name: 'Interactive Logic',
		skipToContent: 'Skip to content',
		navLabel: 'Tools',
		langLabel: 'Language'
	},
	home: {
		eyebrow: 'Aristotelian logic',
		heading: 'Interactive Logic',
		intro:
			'Three tools to practice what you study in the course: the square of opposition, the reduction of syllogisms to the first figure, and the solving of syllogisms from their premises.',
		toolsHeading: 'Tools'
	},
	status: {
		open: 'Open',
		comingSoon: 'Coming soon'
	},
	cuadro: {
		eyebrow: 'Unit 3 · 3.5',
		heading: 'The square of opposition',
		intro:
			'The square relates the four species of enunciation (A, E, I, O) to one another, and lets you find the value of one from the value of another.',
		modesHeading: 'Exercises'
	},
	reduccion: {
		eyebrow: 'Unit 4 · 4.5',
		heading: 'The reduction of the imperfect moods',
		intro:
			'To reduce an imperfect mood is to transform it, with the same terms, into a mood of the first figure that gives the same conclusion, or one equivalent to it by conversion. Thirteen moods are reduced directly; Baroco and Bocardo, only ad absurdum.',
		modesHeading: 'Exercises and reference'
	},
	resolucion: {
		eyebrow: 'Unit 4 · 4.4',
		heading: 'Solving syllogisms',
		intro:
			'To solve a syllogism is to find the conclusion that follows from two given premises, or to recognize that none follows. You do not need to know the moods: a procedure of four steps, with the general rules of the syllogism, is enough.',
		modesHeading: 'Exercises and reference'
	},
	placeholder: {
		heading: 'In preparation',
		body: 'This part is not available yet.',
		back: 'Back to the start'
	},
	error: {
		notFoundTitle: 'Page not found',
		notFoundBody: 'The page you are looking for does not exist or has moved.',
		otherTitle: 'Something went wrong',
		otherBody: 'This page could not be shown. Please try again in a moment.',
		back: 'Back to the start'
	},
	footer: {
		note: 'Support material for the Logic course.'
	}
};
