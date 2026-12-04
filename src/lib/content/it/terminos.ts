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
 * predicate forms agree with the subject in gender and number and take no
 * article («Nessun cane è gatto»). No feminine subject begins with a vowel:
 * «Nessun'ape» has no space (GLOSSARY.md). The copula is always «essere», so
 * every predicate must read well after «è» and «sono».
 *
 * Made from the Spanish bank pair by pair; the one departure is
 * «formiche-insetti», for the Spanish «abejas-insectos» («ape» is feminine and
 * begins with a vowel).
 */

import type { ItalianPair } from './nouns';

export const terminos: readonly ItalianPair[] = [
	// ----- Necessary matter: the predicate belongs to the subject per se -------
	{
		id: 'uomini-mortali',
		subject: { sg: 'uomo', pl: 'uomini', gender: 'm' },
		predicate: { sg: 'mortale', pl: 'mortali' },
		materia: 'necessary'
	},
	{
		id: 'ateniesi-greci',
		subject: { sg: 'ateniese', pl: 'ateniesi', gender: 'm' },
		predicate: { sg: 'greco', pl: 'greci' },
		materia: 'necessary'
	},
	{
		id: 'virtu-buone',
		subject: { sg: 'virtù', pl: 'virtù', gender: 'f' },
		predicate: { sg: 'buona', pl: 'buone' },
		materia: 'necessary'
	},
	{
		id: 'cani-animali',
		subject: { sg: 'cane', pl: 'cani', gender: 'm' },
		predicate: { sg: 'animale', pl: 'animali' },
		materia: 'necessary'
	},
	{
		id: 'balene-mammiferi',
		subject: { sg: 'balena', pl: 'balene', gender: 'f' },
		predicate: { sg: 'mammifero', pl: 'mammiferi' },
		materia: 'necessary'
	},
	{
		id: 'formiche-insetti',
		subject: { sg: 'formica', pl: 'formiche', gender: 'f' },
		predicate: { sg: 'insetto', pl: 'insetti' },
		materia: 'necessary'
	},
	{
		id: 'serpenti-rettili',
		subject: { sg: 'serpente', pl: 'serpenti', gender: 'm' },
		predicate: { sg: 'rettile', pl: 'rettili' },
		materia: 'necessary'
	},
	{
		id: 'quadrati-quadrilateri',
		subject: { sg: 'quadrato', pl: 'quadrati', gender: 'm' },
		predicate: { sg: 'quadrilatero', pl: 'quadrilateri' },
		materia: 'necessary'
	},
	{
		id: 'sfere-rotonde',
		subject: { sg: 'sfera', pl: 'sfere', gender: 'f' },
		predicate: { sg: 'rotonda', pl: 'rotonde' },
		materia: 'necessary'
	},
	{
		id: 'multipli-di-quattro-pari',
		subject: { sg: 'multiplo di quattro', pl: 'multipli di quattro', gender: 'm' },
		predicate: { sg: 'pari', pl: 'pari' },
		materia: 'necessary'
	},

	// ----- Impossible matter: the predicate is repugnant to the subject per se --
	{
		id: 'uomini-alati',
		subject: { sg: 'uomo', pl: 'uomini', gender: 'm' },
		predicate: { sg: 'alato', pl: 'alati' },
		materia: 'impossible'
	},
	{
		id: 'vizi-virtu',
		subject: { sg: 'vizio', pl: 'vizi', gender: 'm' },
		predicate: { sg: 'virtù', pl: 'virtù' },
		materia: 'impossible'
	},
	{
		id: 'cani-gatti',
		subject: { sg: 'cane', pl: 'cani', gender: 'm' },
		predicate: { sg: 'gatto', pl: 'gatti' },
		materia: 'impossible'
	},
	{
		id: 'pesci-mammiferi',
		subject: { sg: 'pesce', pl: 'pesci', gender: 'm' },
		predicate: { sg: 'mammifero', pl: 'mammiferi' },
		materia: 'impossible'
	},
	{
		id: 'pipistrelli-uccelli',
		subject: { sg: 'pipistrello', pl: 'pipistrelli', gender: 'm' },
		predicate: { sg: 'uccello', pl: 'uccelli' },
		materia: 'impossible'
	},
	{
		id: 'farfalle-uccelli',
		subject: { sg: 'farfalla', pl: 'farfalle', gender: 'f' },
		predicate: { sg: 'uccello', pl: 'uccelli' },
		materia: 'impossible'
	},
	{
		id: 'piante-animali',
		subject: { sg: 'pianta', pl: 'piante', gender: 'f' },
		predicate: { sg: 'animale', pl: 'animali' },
		materia: 'impossible'
	},
	{
		id: 'cerchi-quadrati',
		subject: { sg: 'cerchio', pl: 'cerchi', gender: 'm' },
		predicate: { sg: 'quadrato', pl: 'quadrati' },
		materia: 'impossible'
	},
	{
		id: 'rette-curve',
		subject: { sg: 'retta', pl: 'rette', gender: 'f' },
		predicate: { sg: 'curva', pl: 'curve' },
		materia: 'impossible'
	},
	{
		id: 'numeri-pari-dispari',
		subject: { sg: 'numero pari', pl: 'numeri pari', gender: 'm' },
		predicate: { sg: 'dispari', pl: 'dispari' },
		materia: 'impossible'
	},

	// ----- Contingent matter: the predicate belongs per accidens to some -------
	{
		id: 'filosofi-greci',
		subject: { sg: 'filosofo', pl: 'filosofi', gender: 'm' },
		predicate: { sg: 'greco', pl: 'greci' },
		materia: 'contingent'
	},
	{
		id: 'ateniesi-filosofi',
		subject: { sg: 'ateniese', pl: 'ateniesi', gender: 'm' },
		predicate: { sg: 'filosofo', pl: 'filosofi' },
		materia: 'contingent'
	},
	{
		id: 'uomini-seduti',
		subject: { sg: 'uomo', pl: 'uomini', gender: 'm' },
		predicate: { sg: 'seduto', pl: 'seduti' },
		materia: 'contingent'
	},
	{
		id: 'porte-aperte',
		subject: { sg: 'porta', pl: 'porte', gender: 'f' },
		predicate: { sg: 'aperta', pl: 'aperte' },
		materia: 'contingent'
	},
	{
		id: 'gatti-bianchi',
		subject: { sg: 'gatto', pl: 'gatti', gender: 'm' },
		predicate: { sg: 'bianco', pl: 'bianchi' },
		materia: 'contingent'
	},
	{
		id: 'rose-rosse',
		subject: { sg: 'rosa', pl: 'rose', gender: 'f' },
		predicate: { sg: 'rossa', pl: 'rosse' },
		materia: 'contingent'
	},
	{
		id: 'mele-verdi',
		subject: { sg: 'mela', pl: 'mele', gender: 'f' },
		predicate: { sg: 'verde', pl: 'verdi' },
		materia: 'contingent'
	},
	{
		id: 'pini-alti',
		subject: { sg: 'pino', pl: 'pini', gender: 'm' },
		predicate: { sg: 'alto', pl: 'alti' },
		materia: 'contingent'
	},
	{
		id: 'fiumi-navigabili',
		subject: { sg: 'fiume', pl: 'fiumi', gender: 'm' },
		predicate: { sg: 'navigabile', pl: 'navigabili' },
		materia: 'contingent'
	},
	{
		id: 'citta-costiere',
		subject: { sg: 'città', pl: 'città', gender: 'f' },
		predicate: { sg: 'costiera', pl: 'costiere' },
		materia: 'contingent'
	}
];
