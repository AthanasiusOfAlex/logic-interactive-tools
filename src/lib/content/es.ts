/**
 * Spanish text of the app shell: home, navigation, placeholders.
 * Text that belongs to one tool lives in that tool's own file (cuadro.ts, …).
 */

import type { RouteKey } from '#lib/i18n/routes.js';

export type ToolId = 'cuadro' | 'reduccion' | 'resolucion';

export interface ToolText {
	id: ToolId;
	route: RouteKey;
	numeral: string;
	/** Short name for the navigation bar. */
	short: string;
	title: string;
	description: string;
	/** Where the course notes treat it. */
	unit: string;
	available: boolean;
}

export const tools: readonly ToolText[] = [
	{
		id: 'cuadro',
		route: 'cuadro',
		numeral: 'I',
		short: 'Cuadro',
		title: 'El cuadro de oposiciones',
		description:
			'Forma las cuatro enunciaciones del cuadro a partir de una de ellas e infiere el valor de verdad de las demás.',
		unit: 'Unidad 3 · 3.5',
		available: true
	},
	{
		id: 'reduccion',
		route: 'reduccion',
		numeral: 'II',
		short: 'Reducción',
		title: 'La reducción de los modos imperfectos',
		description:
			'Reduce los silogismos de la segunda, la tercera y la cuarta figura a los modos perfectos de la primera.',
		unit: 'Unidad 4 · 4.5',
		available: true
	},
	{
		id: 'resolucion',
		route: 'resolucion',
		numeral: 'III',
		short: 'Resolución',
		title: 'La resolución de silogismos',
		description:
			'Dadas dos premisas, halla la conclusión que se sigue de ellas o reconoce que no hay conclusión.',
		unit: 'Unidad 4 · 4.4',
		available: true
	}
];

export type CuadroModeId = 'explorar' | 'construir' | 'inferir';
export type ReduccionModeId = 'directa' | 'absurdum' | 'modos';
export type ResolucionModeId = 'guiada' | 'resolver' | 'algoritmo';

/** A mode of a tool. `Id` defaults to the square's modes, which the existing code relies on. */
export interface ModeText<Id extends string = CuadroModeId> {
	id: Id;
	route: RouteKey;
	title: string;
	description: string;
	available: boolean;
}

export const cuadroModes: readonly ModeText[] = [
	{
		id: 'construir',
		route: 'cuadro/construir',
		title: 'Construir el cuadro',
		description: 'A partir de una enunciación, forma las otras tres del cuadro.',
		available: true
	},
	{
		id: 'inferir',
		route: 'cuadro/inferir',
		title: 'Inferir valores de verdad',
		description:
			'Conocido el valor de una enunciación, deduce el de las demás o reconoce que queda indeterminado.',
		available: true
	},
	{
		id: 'explorar',
		route: 'cuadro/explorar',
		title: 'Explorar el cuadro',
		description: 'Consulta las relaciones, sus reglas y los valores de verdad según la materia.',
		available: true
	}
];

export const reduccionModes: readonly ModeText<ReduccionModeId>[] = [
	{
		id: 'directa',
		route: 'reduccion/directa',
		title: 'Reducción directa',
		description:
			'Lleva cada modo imperfecto a la primera figura convirtiendo y transponiendo sus premisas.',
		available: true
	},
	{
		id: 'absurdum',
		route: 'reduccion/absurdum',
		title: 'Reducción ad absurdum',
		description:
			'Prueba Baroco y Bocardo suponiendo falsa la conclusión hasta llegar a una contradicción.',
		available: true
	},
	{
		id: 'modos',
		route: 'reduccion/modos',
		title: 'Los modos',
		description:
			'Consulta los diecinueve modos por figura y la reducción de cada uno, paso a paso.',
		available: true
	}
];

export const resolucionModes: readonly ModeText<ResolucionModeId>[] = [
	{
		id: 'guiada',
		route: 'resolucion/guiada',
		title: 'Resolución guiada',
		description: 'Halla la conclusión de dos premisas paso a paso, con una pregunta en cada paso.',
		available: true
	},
	{
		id: 'resolver',
		route: 'resolucion/resolver',
		title: 'Resolver',
		description:
			'Forma la conclusión de dos premisas, o reconoce que no la hay y di qué condición falla.',
		available: true
	},
	{
		id: 'algoritmo',
		route: 'resolucion/algoritmo',
		title: 'El algoritmo',
		description:
			'Consulta los cuatro pasos y las cuatro condiciones, y explora los sesenta y cuatro pares de premisas.',
		available: true
	}
];

export const es = {
	app: {
		name: 'Lógica interactiva',
		skipToContent: 'Saltar al contenido',
		navLabel: 'Herramientas'
	},
	home: {
		eyebrow: 'Lógica aristotélica',
		heading: 'Lógica interactiva',
		intro:
			'Tres herramientas para ejercitar lo que se estudia en el curso: el cuadro de oposiciones, la reducción de los silogismos a la primera figura y la resolución de silogismos a partir de sus premisas.',
		toolsHeading: 'Herramientas'
	},
	status: {
		open: 'Abrir',
		comingSoon: 'Próximamente'
	},
	cuadro: {
		eyebrow: 'Unidad 3 · 3.5',
		heading: 'El cuadro de oposiciones',
		intro:
			'El cuadro relaciona entre sí las cuatro especies de enunciación (A, E, I, O) y permite descubrir el valor de una a partir del valor de otra.',
		modesHeading: 'Ejercicios'
	},
	reduccion: {
		eyebrow: 'Unidad 4 · 4.5',
		heading: 'La reducción de los modos imperfectos',
		intro:
			'Reducir un modo imperfecto es transformarlo, con los mismos términos, en un modo de la primera figura que dé la misma conclusión o una equivalente por conversión. Trece modos se reducen directamente; Baroco y Bocardo, solo ad absurdum.',
		modesHeading: 'Ejercicios y consulta'
	},
	resolucion: {
		eyebrow: 'Unidad 4 · 4.4',
		heading: 'La resolución de silogismos',
		intro:
			'Resolver un silogismo es hallar la conclusión que se sigue de dos premisas dadas, o reconocer que no se sigue ninguna. No hace falta saber los modos: basta un procedimiento de cuatro pasos, con las reglas generales del silogismo.',
		modesHeading: 'Ejercicios y consulta'
	},
	placeholder: {
		heading: 'En preparación',
		body: 'Esta parte todavía no está disponible.',
		back: 'Volver al inicio'
	},
	error: {
		notFoundTitle: 'Página no encontrada',
		notFoundBody: 'La página que buscas no existe o ha cambiado de lugar.',
		otherTitle: 'Algo ha fallado',
		otherBody: 'No se ha podido mostrar esta página. Vuelve a intentarlo dentro de un momento.',
		back: 'Volver al inicio'
	},
	footer: {
		note: 'Material de apoyo para el curso de Lógica.'
	}
} as const;
