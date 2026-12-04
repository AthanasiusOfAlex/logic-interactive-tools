/**
 * Term pairs for concrete exercises on the square of opposition.
 *
 * Each pair is tagged with its materia (course notes 3.2 and 3.5 §4), and the
 * exercise generator states only truth values that the materia really gives:
 *
 *  - necessary: the predicate belongs to the subject per se (A and I true);
 *  - impossible: the predicate is repugnant to the subject per se (E and O true);
 *  - contingent: the predicate belongs per accidens to some and not to others
 *    (I and O true, A and E false).
 *
 * Every subject exists (the universal implies that its subject exists), and
 * predicate forms agree with the subject and take no article.
 */

import type { TermPair } from '../../logic/render';

export const terminos: readonly TermPair[] = [
	// ----- Necessary matter: the predicate belongs to the subject per se -------
	{
		id: 'hombres-mortales',
		subject: { sg: 'hombre', pl: 'hombres', gender: 'm' },
		predicate: { sg: 'mortal', pl: 'mortales' },
		materia: 'necessary'
	},
	{
		id: 'atenienses-griegos',
		subject: { sg: 'ateniense', pl: 'atenienses', gender: 'm' },
		predicate: { sg: 'griego', pl: 'griegos' },
		materia: 'necessary'
	},
	{
		id: 'virtudes-buenas',
		subject: { sg: 'virtud', pl: 'virtudes', gender: 'f' },
		predicate: { sg: 'buena', pl: 'buenas' },
		materia: 'necessary'
	},
	{
		id: 'perros-animales',
		subject: { sg: 'perro', pl: 'perros', gender: 'm' },
		predicate: { sg: 'animal', pl: 'animales' },
		materia: 'necessary'
	},
	{
		id: 'ballenas-mamiferos',
		subject: { sg: 'ballena', pl: 'ballenas', gender: 'f' },
		predicate: { sg: 'mamífero', pl: 'mamíferos' },
		materia: 'necessary'
	},
	{
		id: 'abejas-insectos',
		subject: { sg: 'abeja', pl: 'abejas', gender: 'f' },
		predicate: { sg: 'insecto', pl: 'insectos' },
		materia: 'necessary'
	},
	{
		id: 'serpientes-reptiles',
		subject: { sg: 'serpiente', pl: 'serpientes', gender: 'f' },
		predicate: { sg: 'reptil', pl: 'reptiles' },
		materia: 'necessary'
	},
	{
		id: 'cuadrados-cuadrilateros',
		subject: { sg: 'cuadrado', pl: 'cuadrados', gender: 'm' },
		predicate: { sg: 'cuadrilátero', pl: 'cuadriláteros' },
		materia: 'necessary'
	},
	{
		id: 'esferas-redondas',
		subject: { sg: 'esfera', pl: 'esferas', gender: 'f' },
		predicate: { sg: 'redonda', pl: 'redondas' },
		materia: 'necessary'
	},
	{
		id: 'multiplos-de-cuatro-pares',
		subject: { sg: 'múltiplo de cuatro', pl: 'múltiplos de cuatro', gender: 'm' },
		predicate: { sg: 'par', pl: 'pares' },
		materia: 'necessary'
	},

	// ----- Impossible matter: the predicate is repugnant to the subject per se --
	{
		id: 'hombres-alados',
		subject: { sg: 'hombre', pl: 'hombres', gender: 'm' },
		predicate: { sg: 'alado', pl: 'alados' },
		materia: 'impossible'
	},
	{
		id: 'vicios-virtudes',
		subject: { sg: 'vicio', pl: 'vicios', gender: 'm' },
		predicate: { sg: 'virtud', pl: 'virtudes' },
		materia: 'impossible'
	},
	{
		id: 'perros-gatos',
		subject: { sg: 'perro', pl: 'perros', gender: 'm' },
		predicate: { sg: 'gato', pl: 'gatos' },
		materia: 'impossible'
	},
	{
		id: 'peces-mamiferos',
		subject: { sg: 'pez', pl: 'peces', gender: 'm' },
		predicate: { sg: 'mamífero', pl: 'mamíferos' },
		materia: 'impossible'
	},
	{
		id: 'murcielagos-aves',
		subject: { sg: 'murciélago', pl: 'murciélagos', gender: 'm' },
		predicate: { sg: 'ave', pl: 'aves' },
		materia: 'impossible'
	},
	{
		id: 'mariposas-aves',
		subject: { sg: 'mariposa', pl: 'mariposas', gender: 'f' },
		predicate: { sg: 'ave', pl: 'aves' },
		materia: 'impossible'
	},
	{
		id: 'plantas-animales',
		subject: { sg: 'planta', pl: 'plantas', gender: 'f' },
		predicate: { sg: 'animal', pl: 'animales' },
		materia: 'impossible'
	},
	{
		id: 'circulos-cuadrados',
		subject: { sg: 'círculo', pl: 'círculos', gender: 'm' },
		predicate: { sg: 'cuadrado', pl: 'cuadrados' },
		materia: 'impossible'
	},
	{
		id: 'rectas-curvas',
		subject: { sg: 'recta', pl: 'rectas', gender: 'f' },
		predicate: { sg: 'curva', pl: 'curvas' },
		materia: 'impossible'
	},
	{
		id: 'numeros-pares-impares',
		subject: { sg: 'número par', pl: 'números pares', gender: 'm' },
		predicate: { sg: 'impar', pl: 'impares' },
		materia: 'impossible'
	},

	// ----- Contingent matter: the predicate belongs per accidens to some -------
	{
		id: 'filosofos-griegos',
		subject: { sg: 'filósofo', pl: 'filósofos', gender: 'm' },
		predicate: { sg: 'griego', pl: 'griegos' },
		materia: 'contingent'
	},
	{
		id: 'atenienses-filosofos',
		subject: { sg: 'ateniense', pl: 'atenienses', gender: 'm' },
		predicate: { sg: 'filósofo', pl: 'filósofos' },
		materia: 'contingent'
	},
	{
		id: 'hombres-sentados',
		subject: { sg: 'hombre', pl: 'hombres', gender: 'm' },
		predicate: { sg: 'sentado', pl: 'sentados' },
		copula: 'estar',
		materia: 'contingent'
	},
	{
		id: 'puertas-abiertas',
		subject: { sg: 'puerta', pl: 'puertas', gender: 'f' },
		predicate: { sg: 'abierta', pl: 'abiertas' },
		copula: 'estar',
		materia: 'contingent'
	},
	{
		id: 'gatos-blancos',
		subject: { sg: 'gato', pl: 'gatos', gender: 'm' },
		predicate: { sg: 'blanco', pl: 'blancos' },
		materia: 'contingent'
	},
	{
		id: 'rosas-rojas',
		subject: { sg: 'rosa', pl: 'rosas', gender: 'f' },
		predicate: { sg: 'roja', pl: 'rojas' },
		materia: 'contingent'
	},
	{
		id: 'manzanas-verdes',
		subject: { sg: 'manzana', pl: 'manzanas', gender: 'f' },
		predicate: { sg: 'verde', pl: 'verdes' },
		materia: 'contingent'
	},
	{
		id: 'pinos-altos',
		subject: { sg: 'pino', pl: 'pinos', gender: 'm' },
		predicate: { sg: 'alto', pl: 'altos' },
		materia: 'contingent'
	},
	{
		id: 'rios-navegables',
		subject: { sg: 'río', pl: 'ríos', gender: 'm' },
		predicate: { sg: 'navegable', pl: 'navegables' },
		materia: 'contingent'
	},
	{
		id: 'ciudades-costeras',
		subject: { sg: 'ciudad', pl: 'ciudades', gender: 'f' },
		predicate: { sg: 'costera', pl: 'costeras' },
		materia: 'contingent'
	}
];
