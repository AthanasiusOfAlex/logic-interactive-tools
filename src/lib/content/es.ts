/**
 * Spanish text of the app shell: home, navigation, placeholders.
 * Text that belongs to one tool lives in that tool's own file (cuadro.ts, …).
 */

export type ToolId = 'cuadro' | 'reduccion' | 'resolucion';

export interface ToolText {
	id: ToolId;
	href: `/${string}`;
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
		href: '/cuadro',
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
		href: '/reduccion',
		numeral: 'II',
		short: 'Reducción',
		title: 'La reducción de los modos imperfectos',
		description:
			'Reduce los silogismos de la segunda, la tercera y la cuarta figura a los modos perfectos de la primera.',
		unit: 'Unidad 4 · 4.5',
		available: false
	},
	{
		id: 'resolucion',
		href: '/resolucion',
		numeral: 'III',
		short: 'Resolución',
		title: 'La resolución de silogismos',
		description:
			'Dadas dos premisas, halla la conclusión que se sigue de ellas o reconoce que no hay conclusión.',
		unit: 'Unidad 4 · 4.4',
		available: false
	}
];

export type CuadroModeId = 'explorar' | 'construir' | 'inferir';
export type ReduccionModeId = 'directa' | 'absurdum' | 'modos';

/** A mode of a tool. `Id` defaults to the square's modes, which the existing code relies on. */
export interface ModeText<Id extends string = CuadroModeId> {
	id: Id;
	href: `/${string}`;
	title: string;
	description: string;
	available: boolean;
}

export const cuadroModes: readonly ModeText[] = [
	{
		id: 'construir',
		href: '/cuadro/construir',
		title: 'Construir el cuadro',
		description: 'A partir de una enunciación, forma las otras tres del cuadro.',
		available: true
	},
	{
		id: 'inferir',
		href: '/cuadro/inferir',
		title: 'Inferir valores de verdad',
		description:
			'Conocido el valor de una enunciación, deduce el de las demás o reconoce que queda indeterminado.',
		available: true
	},
	{
		id: 'explorar',
		href: '/cuadro/explorar',
		title: 'Explorar el cuadro',
		description: 'Consulta las relaciones, sus reglas y los valores de verdad según la materia.',
		available: true
	}
];

export const reduccionModes: readonly ModeText<ReduccionModeId>[] = [
	{
		id: 'directa',
		href: '/reduccion/directa',
		title: 'Reducción directa',
		description:
			'Lleva cada modo imperfecto a la primera figura convirtiendo y transponiendo sus premisas.',
		available: false
	},
	{
		id: 'absurdum',
		href: '/reduccion/absurdum',
		title: 'Reducción ad absurdum',
		description:
			'Prueba Baroco y Bocardo suponiendo falsa la conclusión hasta llegar a una contradicción.',
		available: false
	},
	{
		id: 'modos',
		href: '/reduccion/modos',
		title: 'Los modos',
		description:
			'Consulta los diecinueve modos por figura y la reducción de cada uno, paso a paso.',
		available: false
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
