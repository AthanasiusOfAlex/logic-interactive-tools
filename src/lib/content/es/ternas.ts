/**
 * Term triples for concrete syllogisms: three nouns in the roles S, M and P,
 * tagged with how their extensions really stand to one another (triples.ts).
 * The truth of every proposition is computed from the tags, and a mood is
 * proposed only with the triples whose premises and conclusion are true and
 * not understated (`suits`).
 *
 * Rules for the bank:
 *
 *  - Common nouns only, each with one fixed gender, that read naturally as
 *    subject and as predicate in all four species, since the exercises convert
 *    propositions: «Ningún pez es mamífero», «Ningún mamífero es pez». No
 *    adjectives, participles or proper names; a predicate noun keeps its own
 *    gender after a subject of the other one («Todas las ballenas son
 *    mamíferos»), so every pair of a triple is checked for that.
 *  - No feminine noun with a stressed initial a (ave, águila, arpa…).
 *  - Short: one word, two at most, and no form longer than 18 characters, so
 *    that a row of the board fits a phone. Lower case, no article.
 *  - True beyond dispute for a first-year student, and stable: school zoology
 *    and botany, geometry, numbers, the sky. Nothing about groups
 *    of people. Every term has instances, and no two terms of a triple are
 *    coextensive.
 *  - The extensions are the facts about the three terms, never bent to fit a
 *    mood: SM is how S stands to M, MP how M stands to P, SP how S stands to
 *    P; `consistent` holds for each.
 *  - `id`: the three singulars, S-M-P, in kebab case without accents.
 *  - Variety: animals are under half of the bank, and no noun is in more
 *    than three triples.
 *  - Every mood has at least four triples that suit it (ternas.test.ts). The
 *    triples are grouped below by their pattern of extensions, SM/MP/SP, with
 *    the moods each pattern suits.
 *  - No form of the bank occurs in the fixed wording of the tool, because the
 *    UI finds the terms in a message by their forms (ternas.test.ts).
 */

import type { Extension } from '../../logic/triples';
import type { Gender, SpanishNoun, SpanishTriple } from './grammar';

const noun = (sg: string, pl: string, gender: Gender): SpanishNoun => ({ sg, pl, gender });

const triple = (
	S: SpanishNoun,
	M: SpanishNoun,
	P: SpanishNoun,
	SM: Extension,
	MP: Extension,
	SP: Extension
): SpanishTriple => ({
	id: [S, M, P]
		.map((n) => n.sg)
		.join('-')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/ /g, '-'),
	terms: { S, M, P },
	extensions: { SM, MP, SP }
});

// ----- the nouns ---------------------------------------------------------------------

// Animals.
const abeja = noun('abeja', 'abejas', 'f');
const animal = noun('animal', 'animales', 'm');
const animalAcuatico = noun('animal acuático', 'animales acuáticos', 'm');
const animalMarino = noun('animal marino', 'animales marinos', 'm');
const animalVolador = noun('animal volador', 'animales voladores', 'm');
const anfibio = noun('anfibio', 'anfibios', 'm');
const arana = noun('araña', 'arañas', 'f');
const ballena = noun('ballena', 'ballenas', 'f');
const caballo = noun('caballo', 'caballos', 'm');
const carnivoro = noun('carnívoro', 'carnívoros', 'm');
const felino = noun('felino', 'felinos', 'm');
const gato = noun('gato', 'gatos', 'm');
// Some cats are no one's pet, and some pets are birds or fish.
const mascota = noun('mascota', 'mascotas', 'f');
const gorrion = noun('gorrión', 'gorriones', 'm');
const herbivoro = noun('herbívoro', 'herbívoros', 'm');
const insecto = noun('insecto', 'insectos', 'm');
const invertebrado = noun('invertebrado', 'invertebrados', 'm');
const mamifero = noun('mamífero', 'mamíferos', 'm');
const mariposa = noun('mariposa', 'mariposas', 'f');
const molusco = noun('molusco', 'moluscos', 'm');
const murcielago = noun('murciélago', 'murciélagos', 'm');
const pajaro = noun('pájaro', 'pájaros', 'm');
const pez = noun('pez', 'peces', 'm');
const pulpo = noun('pulpo', 'pulpos', 'm');
const rana = noun('rana', 'ranas', 'f');
const reptil = noun('reptil', 'reptiles', 'm');
const trucha = noun('trucha', 'truchas', 'f');
const vertebrado = noun('vertebrado', 'vertebrados', 'm');

// Plants and fruit.
const arbol = noun('árbol', 'árboles', 'm');
const citrico = noun('cítrico', 'cítricos', 'm');
const conifera = noun('conífera', 'coníferas', 'f');
const fruta = noun('fruta', 'frutas', 'f');
const limon = noun('limón', 'limones', 'm');
const manzana = noun('manzana', 'manzanas', 'f');
const naranja = noun('naranja', 'naranjas', 'f');
const olivo = noun('olivo', 'olivos', 'm');
const pino = noun('pino', 'pinos', 'm');
const planta = noun('planta', 'plantas', 'f');
const roble = noun('roble', 'robles', 'm');

// Plane figures and solids.
const circulo = noun('círculo', 'círculos', 'm');
const cono = noun('cono', 'conos', 'm');
const cuadrado = noun('cuadrado', 'cuadrados', 'm');
const cuadrilatero = noun('cuadrilátero', 'cuadriláteros', 'm');
const cubo = noun('cubo', 'cubos', 'm');
const cuerpoRedondo = noun('cuerpo redondo', 'cuerpos redondos', 'm');
const cilindro = noun('cilindro', 'cilindros', 'm');
const esfera = noun('esfera', 'esferas', 'f');
const paralelogramo = noun('paralelogramo', 'paralelogramos', 'm');
const pentagono = noun('pentágono', 'pentágonos', 'm');
const piramide = noun('pirámide', 'pirámides', 'f');
const poliedro = noun('poliedro', 'poliedros', 'm');
const poligono = noun('polígono', 'polígonos', 'm');
const rombo = noun('rombo', 'rombos', 'm');
const triangulo = noun('triángulo', 'triángulos', 'm');

// Numbers. No premise sets the odd or the even numbers beside a sign: no
// student should have to ask whether −3 is odd (the author, 2026-12-04). The
// positive numbers meet the even ones only in a conclusion, which says nothing
// of a negative number. A positive number need not be whole (1/2).
const numeroEntero = noun('número entero', 'números enteros', 'm');
const numeroImpar = noun('número impar', 'números impares', 'm');
const numeroNatural = noun('número natural', 'números naturales', 'm');
const numeroPar = noun('número par', 'números pares', 'm');
const numeroPositivo = noun('número positivo', 'números positivos', 'm');
const numeroPrimo = noun('número primo', 'números primos', 'm');
const numeroRacional = noun('número racional', 'números racionales', 'm');

// The sky.
const astro = noun('astro', 'astros', 'm');
const estrella = noun('estrella', 'estrellas', 'f');
const planeta = noun('planeta', 'planetas', 'm');
// The moons are «astros»; the satellites we launch are not.
const satelite = noun('satélite', 'satélites', 'm');

// ----- the triples -------------------------------------------------------------------

export const ternas: readonly SpanishTriple[] = [
	// within/within/within: S in M, M in P. Barbara.
	triple(pino, conifera, planta, 'within', 'within', 'within'),
	triple(naranja, citrico, fruta, 'within', 'within', 'within'),
	triple(rombo, paralelogramo, cuadrilatero, 'within', 'within', 'within'),
	triple(numeroNatural, numeroEntero, numeroRacional, 'within', 'within', 'within'),

	// within/apart/apart: S in M, M apart from P. Celarent, Cesare.
	triple(pentagono, poligono, circulo, 'within', 'apart', 'apart'),
	triple(cubo, poliedro, esfera, 'within', 'apart', 'apart'),
	triple(cono, cuerpoRedondo, piramide, 'within', 'apart', 'apart'),
	triple(ballena, mamifero, pez, 'within', 'apart', 'apart'),
	triple(abeja, insecto, arana, 'within', 'apart', 'apart'),

	// apart/contains/apart: S apart from M, P in M. Camestres, Camenes.
	triple(cilindro, poliedro, piramide, 'apart', 'contains', 'apart'),
	triple(triangulo, paralelogramo, cuadrado, 'apart', 'contains', 'apart'),
	triple(cubo, cuerpoRedondo, esfera, 'apart', 'contains', 'apart'),
	triple(murcielago, pajaro, gorrion, 'apart', 'contains', 'apart'),

	// overlaps/within/overlaps: M in P, S across both. Darii, Datisi.
	triple(mascota, gato, felino, 'overlaps', 'within', 'overlaps'),
	triple(animalMarino, mamifero, vertebrado, 'overlaps', 'within', 'overlaps'),
	triple(carnivoro, reptil, vertebrado, 'overlaps', 'within', 'overlaps'),
	triple(herbivoro, insecto, invertebrado, 'overlaps', 'within', 'overlaps'),

	// contains/within/contains: M in P, P in S. Darii, Darapti, Dimaris.
	triple(fruta, limon, citrico, 'contains', 'within', 'contains'),
	triple(planta, roble, arbol, 'contains', 'within', 'contains'),
	triple(animal, gato, felino, 'contains', 'within', 'contains'),
	triple(animalAcuatico, trucha, pez, 'contains', 'within', 'contains'),

	// contains/apart/contains: M and P in S, apart from each other.
	// Ferio, Festino, Felapton, Fesapo.
	triple(poligono, triangulo, cuadrilatero, 'contains', 'apart', 'contains'),
	triple(poliedro, cubo, piramide, 'contains', 'apart', 'contains'),
	triple(astro, planeta, estrella, 'contains', 'apart', 'contains'),
	triple(fruta, manzana, citrico, 'contains', 'apart', 'contains'),
	triple(numeroEntero, numeroImpar, numeroPar, 'contains', 'apart', 'contains'),

	// contains/apart/overlaps: M in S, M apart from P, S across P.
	// Ferio, Festino, Felapton, Fesapo.
	triple(herbivoro, caballo, reptil, 'contains', 'apart', 'overlaps'),

	// overlaps/apart/contains: P in S, M across S and apart from P.
	// Ferio, Festino, Ferison, Fresison.
	triple(invertebrado, animalMarino, mariposa, 'overlaps', 'apart', 'contains'),
	triple(animalAcuatico, reptil, ballena, 'overlaps', 'apart', 'contains'),
	triple(astro, satelite, estrella, 'overlaps', 'apart', 'contains'),

	// overlaps/apart/overlaps: M and P apart, S across both.
	// Ferio, Festino, Ferison, Fresison.
	triple(animalMarino, mamifero, pez, 'overlaps', 'apart', 'overlaps'),

	// contains/contains/contains: P in M, M in S. Baroco, Disamis, Bocardo, Bamalip.
	triple(numeroRacional, numeroNatural, numeroPrimo, 'contains', 'contains', 'contains'),
	triple(planta, arbol, olivo, 'contains', 'contains', 'contains'),
	triple(poligono, cuadrilatero, paralelogramo, 'contains', 'contains', 'contains'),
	triple(vertebrado, anfibio, rana, 'contains', 'contains', 'contains'),

	// overlaps/contains/contains: P in M and in S, S across M. Baroco.
	triple(carnivoro, molusco, pulpo, 'overlaps', 'contains', 'contains'),

	// overlaps/contains/overlaps: P in M, S across both. Baroco.
	triple(numeroPositivo, numeroEntero, numeroPar, 'overlaps', 'contains', 'overlaps'),

	// contains/overlaps/contains: M and P in S, across each other. Disamis, Bocardo, Dimaris.
	triple(animal, molusco, herbivoro, 'contains', 'overlaps', 'contains'),

	// contains/overlaps/overlaps: M in S, P across both. Disamis, Bocardo, Dimaris.
	triple(invertebrado, insecto, animalVolador, 'contains', 'overlaps', 'overlaps')
];
