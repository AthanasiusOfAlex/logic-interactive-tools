/**
 * Term pairs for concrete exercises on the square of opposition, made from the
 * Spanish bank pair by pair.
 *
 * Each pair is tagged with its materia (course notes 3.2 and 3.5 §4), and the
 * exercise generator states only truth values that the materia really gives:
 *
 *  - necessary: the predicate belongs to the subject per se (A and I true);
 *  - impossible: the predicate is repugnant to the subject per se (E and O true);
 *  - contingent: the predicate belongs per accidens to some and not to others
 *    (I and O true, A and E false).
 *
 * Every subject exists (the universal presupposes that its subject exists).
 * The sentences use the plural of the subject; the predicate is written as it
 * follows «are»: an adjective, or a plural noun without article. Nationalities
 * take their capital; every other form is lower case.
 */

import type { EnglishPair } from './nouns';

export const terminos: readonly EnglishPair[] = [
	// ----- Necessary matter: the predicate belongs to the subject per se -------
	{
		id: 'men-mortal',
		subject: { sg: 'man', pl: 'men' },
		predicate: 'mortal',
		materia: 'necessary'
	},
	{
		id: 'athenians-greeks',
		subject: { sg: 'Athenian', pl: 'Athenians' },
		predicate: 'Greeks',
		materia: 'necessary'
	},
	{
		id: 'virtues-good',
		subject: { sg: 'virtue', pl: 'virtues' },
		predicate: 'good',
		materia: 'necessary'
	},
	{
		id: 'dogs-animals',
		subject: { sg: 'dog', pl: 'dogs' },
		predicate: 'animals',
		materia: 'necessary'
	},
	{
		id: 'whales-mammals',
		subject: { sg: 'whale', pl: 'whales' },
		predicate: 'mammals',
		materia: 'necessary'
	},
	{
		id: 'bees-insects',
		subject: { sg: 'bee', pl: 'bees' },
		predicate: 'insects',
		materia: 'necessary'
	},
	{
		id: 'snakes-reptiles',
		subject: { sg: 'snake', pl: 'snakes' },
		predicate: 'reptiles',
		materia: 'necessary'
	},
	{
		id: 'squares-quadrilaterals',
		subject: { sg: 'square', pl: 'squares' },
		predicate: 'quadrilaterals',
		materia: 'necessary'
	},
	{
		id: 'spheres-round',
		subject: { sg: 'sphere', pl: 'spheres' },
		predicate: 'round',
		materia: 'necessary'
	},
	{
		id: 'multiples-of-four-even',
		subject: { sg: 'multiple of four', pl: 'multiples of four' },
		predicate: 'even',
		materia: 'necessary'
	},

	// ----- Impossible matter: the predicate is repugnant to the subject per se --
	{
		id: 'men-winged',
		subject: { sg: 'man', pl: 'men' },
		predicate: 'winged',
		materia: 'impossible'
	},
	{
		id: 'vices-virtues',
		subject: { sg: 'vice', pl: 'vices' },
		predicate: 'virtues',
		materia: 'impossible'
	},
	{
		id: 'dogs-cats',
		subject: { sg: 'dog', pl: 'dogs' },
		predicate: 'cats',
		materia: 'impossible'
	},
	{
		id: 'fish-mammals',
		subject: { sg: 'fish', pl: 'fish' },
		predicate: 'mammals',
		materia: 'impossible'
	},
	{
		id: 'bats-birds',
		subject: { sg: 'bat', pl: 'bats' },
		predicate: 'birds',
		materia: 'impossible'
	},
	{
		id: 'butterflies-birds',
		subject: { sg: 'butterfly', pl: 'butterflies' },
		predicate: 'birds',
		materia: 'impossible'
	},
	{
		id: 'plants-animals',
		subject: { sg: 'plant', pl: 'plants' },
		predicate: 'animals',
		materia: 'impossible'
	},
	{
		id: 'circles-squares',
		subject: { sg: 'circle', pl: 'circles' },
		predicate: 'squares',
		materia: 'impossible'
	},
	// «curved», not «curves»: in geometry a straight line may count as a curve.
	{
		id: 'straight-lines-curved',
		subject: { sg: 'straight line', pl: 'straight lines' },
		predicate: 'curved',
		materia: 'impossible'
	},
	{
		id: 'even-numbers-odd',
		subject: { sg: 'even number', pl: 'even numbers' },
		predicate: 'odd',
		materia: 'impossible'
	},

	// ----- Contingent matter: the predicate belongs per accidens to some -------
	{
		id: 'philosophers-greeks',
		subject: { sg: 'philosopher', pl: 'philosophers' },
		predicate: 'Greeks',
		materia: 'contingent'
	},
	{
		id: 'athenians-philosophers',
		subject: { sg: 'Athenian', pl: 'Athenians' },
		predicate: 'philosophers',
		materia: 'contingent'
	},
	{
		id: 'men-sitting',
		subject: { sg: 'man', pl: 'men' },
		predicate: 'sitting',
		materia: 'contingent'
	},
	{
		id: 'doors-open',
		subject: { sg: 'door', pl: 'doors' },
		predicate: 'open',
		materia: 'contingent'
	},
	{
		id: 'cats-white',
		subject: { sg: 'cat', pl: 'cats' },
		predicate: 'white',
		materia: 'contingent'
	},
	{
		id: 'roses-red',
		subject: { sg: 'rose', pl: 'roses' },
		predicate: 'red',
		materia: 'contingent'
	},
	{
		id: 'apples-green',
		subject: { sg: 'apple', pl: 'apples' },
		predicate: 'green',
		materia: 'contingent'
	},
	{
		id: 'pine-trees-tall',
		subject: { sg: 'pine tree', pl: 'pine trees' },
		predicate: 'tall',
		materia: 'contingent'
	},
	{
		id: 'rivers-navigable',
		subject: { sg: 'river', pl: 'rivers' },
		predicate: 'navigable',
		materia: 'contingent'
	},
	{
		id: 'cities-coastal',
		subject: { sg: 'city', pl: 'cities' },
		predicate: 'coastal',
		materia: 'contingent'
	}
];
