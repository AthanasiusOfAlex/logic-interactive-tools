/**
 * DRAFT wording for the board mock (Phase 2, M2). Written by the arbiter to
 * make the design readable; it is not approved text. M3 replaces all of it
 * with `src/lib/content/reduccion.ts`, and this folder is deleted in M5.
 */

import type { Species } from '#lib/logic/proposition.js';
import type { ConversionKind, ConversionRefusal } from '#lib/logic/conversion.js';
import type { FirstFigureFault, Target } from '#lib/logic/reduction.js';
import type { Categorical, Figure, TermId } from '#lib/logic/syllogism.js';

export const WORDS: Record<Species, { quantifier: string; copula: string }> = {
	A: { quantifier: 'Todo', copula: 'es' },
	E: { quantifier: 'Ningún', copula: 'es' },
	I: { quantifier: 'Algún', copula: 'es' },
	O: { quantifier: 'Algún', copula: 'no es' }
};

export const sentence = (p: Categorical) =>
	`«${WORDS[p.species].quantifier} ${p.subject} ${WORDS[p.species].copula} ${p.predicate}»`;

const ORDINAL: Record<Figure, string> = { 1: '1.ª', 2: '2.ª', 3: '3.ª', 4: '4.ª' };
const PLACES: Record<Figure, string> = {
	1: 'sub-prae',
	2: 'prae-prae',
	3: 'sub-sub',
	4: 'prae-sub'
};
const KIND: Record<ConversionKind, string> = { simple: 'simple', accidental: 'por accidente' };
const THE: Record<Target, string> = {
	major: 'la mayor',
	minor: 'la menor',
	conclusion: 'la conclusión'
};

export const draft = {
	back: 'Reducción',
	title: 'Reducción directa',
	instructions:
		'Lleva el silogismo a la primera figura: convierte y transpón hasta que el medio quede sub-prae, y recupera la conclusión original.',

	figure: (f: Figure) => `${ORDINAL[f]} figura`,
	original: 'Silogismo original',
	working: 'Tu reducción',
	role: { major: 'Mayor', minor: 'Menor', conclusion: 'Concl.' } satisfies Record<Target, string>,
	roleLong: THE,
	noConclusion: 'aún sin conclusión',
	reconverted: 'Conclusión reconvertida',
	kind: KIND,
	terms: { S: 'término menor', M: 'medio', P: 'término mayor' } satisfies Record<TermId, string>,
	goal: 'Meta: primera figura',
	goalPlaces: 'el medio, sub-prae',

	panel: {
		prompt: 'Toca una premisa para convertirla.',
		convert: (t: Target) => `Convertir ${THE[t]}`,
		simple: 'Simplemente',
		accidental: 'Por accidente',
		premises: 'Las premisas',
		transpose: 'Transponer',
		conclude: 'Ya está en primera figura',
		check: 'Comprobar la reducción',
		next: 'Siguiente modo'
	},

	steps: {
		heading: 'Pasos',
		none: 'Todavía no has hecho ningún paso.',
		undo: 'Deshacer',
		restart: 'Empezar de nuevo',
		convert: (t: Target, k: ConversionKind) =>
			`${t === 'conclusion' ? 'Reconvertir' : 'Convertir'} ${THE[t]} (${KIND[k]})`,
		transpose: 'Transponer las premisas',
		conclude: (mood: string) => `Primera figura: ${mood}`
	},

	help: { hint: 'Pista', solution: 'Ver la solución', letters: 'Las letras del nombre' },

	feedback: {
		converted: (t: Target, k: ConversionKind, from: Categorical, to: Categorical) =>
			`Conversión ${KIND[k]} de ${THE[t]}: ${sentence(from)} pasa a ${sentence(to)}.`,
		transposed: 'Premisas transpuestas: la que era la menor es ahora la mayor.',
		deadEnd:
			'La operación es legítima, pero desde aquí ya no se puede llegar a la conclusión original. Deshaz el último paso.',
		refused: {
			'a-not-simple': (p: Categorical) =>
				`La A no se convierte simplemente: de ${sentence(p)} no se sigue «Todo ${p.predicate} es ${p.subject}». Solo admite la conversión por accidente.`,
			'i-not-accidental': () =>
				'La I ya es particular: se convierte simplemente, no por accidente.',
			'o-not-convertible': () => 'La O no se convierte, ni simplemente ni por accidente.'
		} satisfies Record<ConversionRefusal, (p: Categorical) => string>,
		misplaced: (f: Exclude<Figure, 1>) =>
			`El medio aún no está sub-prae: las premisas están en la ${ORDINAL[f]} figura (${PLACES[f]}).`,
		notLegitimate: (faults: FirstFigureFault[]) =>
			`El medio está sub-prae, pero no es un modo legítimo de la primera figura: ${faults
				.map((f) => (f === 'major-particular' ? 'la mayor es particular' : 'la menor es negativa'))
				.join(' y ')}.`,
		concluded: (mood: string, c: Categorical) =>
			`Sí: el medio está sub-prae y las premisas forman ${mood}. Su conclusión es ${sentence(c)}.`,
		needsReconversion: (now: Categorical, goal: Categorical) =>
			`Falta reconvertir la conclusión: ${sentence(now)} no es todavía la conclusión original, ${sentence(goal)}.`,
		complete: (from: string, to: string) => `Reducción completa: ${from} se reduce a ${to}.`,
		hint: (text: string) => `Pista: ${text.charAt(0).toLowerCase()}${text.slice(1)}.`
	},

	letters: {
		perfect: (mood: string) => `modo perfecto: ${mood}`,
		species: (t: Target, s: Species) => `${THE[t]} es ${s}`,
		convert: (t: Target, k: ConversionKind) => `convertir ${THE[t]} (${KIND[k]})`,
		transpose: 'transponer las premisas',
		absurdum: 'solo ad absurdum'
	}
};
