/**
 * Term triples for concrete syllogisms: three nouns in the roles S, M and P,
 * tagged with how their extensions really stand to one another (triples.ts).
 * The truth of every proposition is computed from the tags, and a mood is
 * proposed only with the triples whose premises and conclusion are true and
 * not understated (`suits`).
 *
 * The bank is made from the Spanish one triple by triple, in the same groups,
 * and changed wherever an English word does not carry the same facts.
 *
 * Rules for the bank:
 *
 *  - Common nouns only, that read naturally as subject and as predicate in all
 *    four species in the plural, since the exercises convert propositions:
 *    “No fish are mammals”, “No mammals are fish”. No adjectives, participles
 *    or proper names.
 *  - Short: one word, two at most, and no form longer than 18 characters, so
 *    that a row of the board fits a phone. Lower case, no article. A noun
 *    whose plural is its singular (fish, trout) is allowed.
 *  - True beyond dispute for a first-year student, and stable: school zoology
 *    and botany, geometry, numbers, the sky. Nothing about groups of people.
 *    Every term has instances, and no two terms of a triple are coextensive.
 *  - The extensions are facts about the three English nouns, checked for the
 *    English words and never bent to fit a mood: SM is how S stands to M, MP
 *    how M stands to P, SP how S stands to P; `consistent` holds for each.
 *    Where everyday English draws a boundary of its own (animal against bird
 *    or fish, a square against a rectangle, whether an oak is always a tree),
 *    the triple avoids it rather than argue it.
 *  - No form hides another inside a triple («number» inside «even number»).
 *  - `id`: the three singulars, S-M-P, in kebab case.
 *  - Variety: animals are under half of the bank, and no noun is in more than
 *    three triples.
 *  - Every mood has at least four triples that suit it, and every pair of
 *    premises of the resolution at least four settings (ternas.test.ts). The
 *    triples are grouped below by their pattern of extensions, SM/MP/SP, with
 *    the moods each pattern suits.
 *  - None of the words of the tool's own vocabulary (term, middle, figure,
 *    mood, premise, conclusion, subject, predicate, square…), and no form of
 *    the bank in the fixed wording of the tool, because the UI finds the terms
 *    in a message by their forms.
 */

import type { Extension } from '../../logic/triples';
import type { EnglishNoun, EnglishTriple } from './nouns';

const noun = (sg: string, pl: string): EnglishNoun => ({ sg, pl });

const triple = (
	S: EnglishNoun,
	M: EnglishNoun,
	P: EnglishNoun,
	SM: Extension,
	MP: Extension,
	SP: Extension
): EnglishTriple => ({
	id: [S, M, P]
		.map((n) => n.sg)
		.join('-')
		.replace(/ /g, '-'),
	terms: { S, M, P },
	extensions: { SM, MP, SP }
});

// ----- the nouns ---------------------------------------------------------------------

// Animals. «Animal» is used only where no student would set it against the
// noun beside it (lion, amphibian, mollusk, herbivore).
const amphibian = noun('amphibian', 'amphibians');
const animal = noun('animal', 'animals');
const aquaticAnimal = noun('aquatic animal', 'aquatic animals');
const bat = noun('bat', 'bats');
const bee = noun('bee', 'bees');
const bird = noun('bird', 'birds');
const butterfly = noun('butterfly', 'butterflies');
const carnivore = noun('carnivore', 'carnivores');
const cat = noun('cat', 'cats');
const cobra = noun('cobra', 'cobras');
const feline = noun('feline', 'felines');
const fish = noun('fish', 'fish');
const flyingAnimal = noun('flying animal', 'flying animals');
const frog = noun('frog', 'frogs');
const herbivore = noun('herbivore', 'herbivores');
const horse = noun('horse', 'horses');
const insect = noun('insect', 'insects');
const invertebrate = noun('invertebrate', 'invertebrates');
const lion = noun('lion', 'lions');
const mammal = noun('mammal', 'mammals');
const mollusk = noun('mollusk', 'mollusks');
const octopus = noun('octopus', 'octopuses');
// Some cats are no one's pet, and some pets are birds or fish.
const pet = noun('pet', 'pets');
const reptile = noun('reptile', 'reptiles');
const seaAnimal = noun('sea animal', 'sea animals');
const snake = noun('snake', 'snakes');
const sparrow = noun('sparrow', 'sparrows');
const spider = noun('spider', 'spiders');
const trout = noun('trout', 'trout');
const vertebrate = noun('vertebrate', 'vertebrates');
const whale = noun('whale', 'whales');

// Plants. Every beech and every fir is a tree; not every oak or pine is one.
const beech = noun('beech', 'beeches');
const conifer = noun('conifer', 'conifers');
const fir = noun('fir', 'firs');
const moss = noun('moss', 'mosses');
const pine = noun('pine', 'pines');
const plant = noun('plant', 'plants');
const tree = noun('tree', 'trees');

// Plane figures and solids. No «square»: it names the first tool, and many
// students would deny that a square is a rectangle.
const circle = noun('circle', 'circles');
const cube = noun('cube', 'cubes');
const cylinder = noun('cylinder', 'cylinders');
const parallelogram = noun('parallelogram', 'parallelograms');
const pentagon = noun('pentagon', 'pentagons');
const polygon = noun('polygon', 'polygons');
const polyhedron = noun('polyhedron', 'polyhedra');
const pyramid = noun('pyramid', 'pyramids');
const quadrilateral = noun('quadrilateral', 'quadrilaterals');
const rectangle = noun('rectangle', 'rectangles');
const sphere = noun('sphere', 'spheres');
const triangle = noun('triangle', 'triangles');

// Numbers. No premise sets the odd or the even numbers beside a sign: no
// student should have to ask whether −3 is odd (the author, 2026-12-04). The
// positive numbers meet the even ones only in a conclusion, which says nothing
// of a negative number. A positive number need not be whole (1/2).
const evenNumber = noun('even number', 'even numbers');
const integer = noun('integer', 'integers');
const naturalNumber = noun('natural number', 'natural numbers');
const negativeNumber = noun('negative number', 'negative numbers');
const oddNumber = noun('odd number', 'odd numbers');
const positiveNumber = noun('positive number', 'positive numbers');
const primeNumber = noun('prime number', 'prime numbers');
const rationalNumber = noun('rational number', 'rational numbers');

// The sky.
const celestialBody = noun('celestial body', 'celestial bodies');
const comet = noun('comet', 'comets');
const planet = noun('planet', 'planets');
// The moons are celestial bodies; the satellites we launch are not.
const satellite = noun('satellite', 'satellites');
const star = noun('star', 'stars');

// ----- the triples -------------------------------------------------------------------

export const ternas: readonly EnglishTriple[] = [
	// within/within/within: S in M, M in P. Barbara.
	triple(pine, conifer, plant, 'within', 'within', 'within'),
	triple(sparrow, bird, vertebrate, 'within', 'within', 'within'),
	triple(rectangle, parallelogram, quadrilateral, 'within', 'within', 'within'),
	triple(naturalNumber, integer, rationalNumber, 'within', 'within', 'within'),

	// within/apart/apart: S in M, M apart from P. Celarent, Cesare.
	triple(pentagon, polygon, circle, 'within', 'apart', 'apart'),
	triple(cube, polyhedron, sphere, 'within', 'apart', 'apart'),
	triple(primeNumber, naturalNumber, negativeNumber, 'within', 'apart', 'apart'),
	triple(whale, mammal, fish, 'within', 'apart', 'apart'),
	triple(bee, insect, spider, 'within', 'apart', 'apart'),

	// apart/contains/apart: S apart from M, P in M. Camestres, Camenes.
	triple(cylinder, polyhedron, pyramid, 'apart', 'contains', 'apart'),
	triple(triangle, parallelogram, rectangle, 'apart', 'contains', 'apart'),
	triple(moss, tree, fir, 'apart', 'contains', 'apart'),
	triple(bat, bird, sparrow, 'apart', 'contains', 'apart'),

	// overlaps/within/overlaps: M in P, S across both. Darii, Datisi.
	triple(pet, cat, feline, 'overlaps', 'within', 'overlaps'),
	triple(seaAnimal, mammal, vertebrate, 'overlaps', 'within', 'overlaps'),
	triple(carnivore, reptile, vertebrate, 'overlaps', 'within', 'overlaps'),
	triple(herbivore, insect, invertebrate, 'overlaps', 'within', 'overlaps'),

	// contains/within/contains: M in P, P in S. Darii, Darapti, Dimaris.
	triple(carnivore, cobra, snake, 'contains', 'within', 'contains'),
	triple(plant, beech, tree, 'contains', 'within', 'contains'),
	triple(animal, lion, feline, 'contains', 'within', 'contains'),
	triple(aquaticAnimal, trout, fish, 'contains', 'within', 'contains'),

	// contains/apart/contains: M and P in S, apart from each other.
	// Ferio, Festino, Felapton, Fesapo.
	triple(polygon, triangle, quadrilateral, 'contains', 'apart', 'contains'),
	triple(polyhedron, cube, pyramid, 'contains', 'apart', 'contains'),
	triple(celestialBody, planet, star, 'contains', 'apart', 'contains'),
	triple(celestialBody, comet, star, 'contains', 'apart', 'contains'),
	triple(integer, oddNumber, evenNumber, 'contains', 'apart', 'contains'),

	// contains/apart/overlaps: M in S, M apart from P, S across P.
	// Ferio, Festino, Felapton, Fesapo.
	triple(herbivore, horse, reptile, 'contains', 'apart', 'overlaps'),

	// overlaps/apart/contains: P in S, M across S and apart from P.
	// Ferio, Festino, Ferison, Fresison.
	triple(invertebrate, seaAnimal, butterfly, 'overlaps', 'apart', 'contains'),
	triple(aquaticAnimal, reptile, whale, 'overlaps', 'apart', 'contains'),
	triple(celestialBody, satellite, star, 'overlaps', 'apart', 'contains'),

	// overlaps/apart/overlaps: M and P apart, S across both.
	// Ferio, Festino, Ferison, Fresison.
	triple(seaAnimal, mammal, fish, 'overlaps', 'apart', 'overlaps'),

	// contains/contains/contains: P in M, M in S. Baroco, Disamis, Bocardo, Bamalip.
	triple(rationalNumber, naturalNumber, primeNumber, 'contains', 'contains', 'contains'),
	triple(plant, tree, fir, 'contains', 'contains', 'contains'),
	triple(polygon, quadrilateral, parallelogram, 'contains', 'contains', 'contains'),
	triple(animal, amphibian, frog, 'contains', 'contains', 'contains'),

	// overlaps/contains/contains: P in M and in S, S across M. Baroco.
	triple(carnivore, mollusk, octopus, 'overlaps', 'contains', 'contains'),

	// overlaps/contains/overlaps: P in M, S across both. Baroco.
	triple(positiveNumber, integer, evenNumber, 'overlaps', 'contains', 'overlaps'),

	// contains/overlaps/contains: M and P in S, across each other. Disamis, Bocardo, Dimaris.
	triple(animal, mollusk, herbivore, 'contains', 'overlaps', 'contains'),

	// contains/overlaps/overlaps: M in S, P across both. Disamis, Bocardo, Dimaris.
	triple(invertebrate, insect, flyingAnimal, 'contains', 'overlaps', 'overlaps')
];
