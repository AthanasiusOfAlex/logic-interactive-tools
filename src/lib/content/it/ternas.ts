/**
 * Term triples for concrete syllogisms in Italian: three nouns in the roles
 * S, M and P, tagged with how their extensions really stand to one another
 * (triples.ts). The truth of every proposition is computed from the tags, and
 * a mood is proposed only with the triples whose premises and conclusion are
 * true and not understated (`suits`). The bank follows the Spanish one triple
 * by triple, except where an Italian word does not carry the Spanish fact.
 *
 * Rules for the bank:
 *
 *  - Common nouns only, each with one fixed gender, that read naturally as
 *    subject and as predicate in all four species, since the exercises convert
 *    propositions: «Nessun pesce è mammifero», «Nessun mammifero è pesce». No
 *    adjectives, participles or proper names; a predicate noun keeps its own
 *    gender after a subject of the other one («Tutte le balene sono
 *    mammiferi»), so every pair of a triple is checked for that.
 *  - No feminine noun that begins with a vowel (ape, aquila, oca, isola, erba,
 *    arancia…): it would take «Nessun'», with no space, and break the four
 *    slots of a proposition. `nessun` refuses one.
 *  - Short: one word, two at most, and no form longer than 18 characters, so
 *    that a row of the board fits a phone. Lower case, no article.
 *  - True beyond dispute for a first-year student, and stable: school zoology
 *    and botany, geometry, numbers, the sky. Nothing about groups of people.
 *    Every term has instances, and no two terms of a triple are coextensive.
 *  - The extensions are facts about the three Italian nouns, checked for the
 *    Italian words and never carried over from the Spanish unchecked, nor
 *    bent to fit a mood: SM is how S stands to M, MP how M stands to P, SP how
 *    S stands to P; `consistent` holds for each. A noun whose boundary is in
 *    doubt is left out: «agrume» names the plant as well as the fruit, and
 *    «carnivoro» also the order of mammals.
 *  - `id`: the three singulars, S-M-P, in kebab case without accents.
 *  - Variety: animals are under half of the bank, and no noun is in more
 *    than three triples.
 *  - Every mood has at least four triples that suit it, and every pair of
 *    premises at least four settings (ternas.test.ts). The triples are grouped
 *    below by their pattern of extensions, SM/MP/SP, with the moods each
 *    pattern suits.
 *  - No form of the bank occurs in the fixed wording of the tool, because the
 *    UI finds the terms in a message by their forms; so no word of the tool's
 *    own vocabulary is a term (termine, medio, figura, modo, premessa…).
 */

import type { Extension } from '../../logic/triples';
import type { Gender, ItalianNoun, ItalianTriple } from './nouns';

const noun = (sg: string, pl: string, gender: Gender): ItalianNoun => ({ sg, pl, gender });

const triple = (
	S: ItalianNoun,
	M: ItalianNoun,
	P: ItalianNoun,
	SM: Extension,
	MP: Extension,
	SP: Extension
): ItalianTriple => ({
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

// Animals. «Uccello» is every bird: Italian has no second word, as the
// Spanish has «ave» beside «pájaro».
const animale = noun('animale', 'animali', 'm');
// «Animale domestico» is the pet and the tame animal alike; it stands only
// beside nouns of which both readings say the same (the wild cat, the lion).
const animaleDomestico = noun('animale domestico', 'animali domestici', 'm');
const animaleAcquatico = noun('animale acquatico', 'animali acquatici', 'm');
const animaleMarino = noun('animale marino', 'animali marini', 'm');
const animaleVolante = noun('animale volante', 'animali volanti', 'm');
const anfibio = noun('anfibio', 'anfibi', 'm');
const balena = noun('balena', 'balene', 'f');
const cavallo = noun('cavallo', 'cavalli', 'm');
const erbivoro = noun('erbivoro', 'erbivori', 'm');
const farfalla = noun('farfalla', 'farfalle', 'f');
const felino = noun('felino', 'felini', 'm');
const gatto = noun('gatto', 'gatti', 'm');
const insetto = noun('insetto', 'insetti', 'm');
const invertebrato = noun('invertebrato', 'invertebrati', 'm');
const mammifero = noun('mammifero', 'mammiferi', 'm');
const mollusco = noun('mollusco', 'molluschi', 'm');
const passero = noun('passero', 'passeri', 'm');
const pesce = noun('pesce', 'pesci', 'm');
const pipistrello = noun('pipistrello', 'pipistrelli', 'm');
const polpo = noun('polpo', 'polpi', 'm');
const predatore = noun('predatore', 'predatori', 'm');
const ragno = noun('ragno', 'ragni', 'm');
const rana = noun('rana', 'rane', 'f');
const rettile = noun('rettile', 'rettili', 'm');
const trota = noun('trota', 'trote', 'f');
const uccello = noun('uccello', 'uccelli', 'm');
const vertebrato = noun('vertebrato', 'vertebrati', 'm');
const vespa = noun('vespa', 'vespe', 'f');

// Plants. No fruit: «frutto» is wider than the Spanish «fruta», and the names
// of the fruits (limone, agrume, mandarino) are also the names of the plants.
const albero = noun('albero', 'alberi', 'm');
const conifera = noun('conifera', 'conifere', 'f');
const faggio = noun('faggio', 'faggi', 'm');
const olivo = noun('olivo', 'olivi', 'm');
const pianta = noun('pianta', 'piante', 'f');
const pino = noun('pino', 'pini', 'm');

// Plane figures and solids.
const cerchio = noun('cerchio', 'cerchi', 'm');
const cilindro = noun('cilindro', 'cilindri', 'm');
const cono = noun('cono', 'coni', 'm');
const corpoRotondo = noun('corpo rotondo', 'corpi rotondi', 'm');
const cubo = noun('cubo', 'cubi', 'm');
const parallelogramma = noun('parallelogramma', 'parallelogrammi', 'm');
const pentagono = noun('pentagono', 'pentagoni', 'm');
const piramide = noun('piramide', 'piramidi', 'f');
const poliedro = noun('poliedro', 'poliedri', 'm');
const poligono = noun('poligono', 'poligoni', 'm');
const quadrato = noun('quadrato', 'quadrati', 'm');
const quadrilatero = noun('quadrilatero', 'quadrilateri', 'm');
const rombo = noun('rombo', 'rombi', 'm');
const sfera = noun('sfera', 'sfere', 'f');
const solido = noun('solido', 'solidi', 'm');
const triangolo = noun('triangolo', 'triangoli', 'm');

// Numbers. No premise sets the odd or the even numbers beside a sign: no
// student should have to ask whether −3 is odd (the author, 2026-12-04). The
// positive numbers meet the even ones only in a conclusion, which says nothing
// of a negative number. A positive number need not be whole (1/2).
const numeroDispari = noun('numero dispari', 'numeri dispari', 'm');
const numeroIntero = noun('numero intero', 'numeri interi', 'm');
const numeroNaturale = noun('numero naturale', 'numeri naturali', 'm');
const numeroPari = noun('numero pari', 'numeri pari', 'm');
const numeroPositivo = noun('numero positivo', 'numeri positivi', 'm');
const numeroPrimo = noun('numero primo', 'numeri primi', 'm');
const numeroRazionale = noun('numero razionale', 'numeri razionali', 'm');

// The sky.
const corpoCeleste = noun('corpo celeste', 'corpi celesti', 'm');
const pianeta = noun('pianeta', 'pianeti', 'm');
// The moons are celestial bodies; the satellites we launch are not.
const satellite = noun('satellite', 'satelliti', 'm');
const stella = noun('stella', 'stelle', 'f');

// ----- the triples -------------------------------------------------------------------

export const ternas: readonly ItalianTriple[] = [
	// within/within/within: S in M, M in P. Barbara.
	triple(pino, conifera, pianta, 'within', 'within', 'within'),
	triple(cono, corpoRotondo, solido, 'within', 'within', 'within'),
	triple(rombo, parallelogramma, quadrilatero, 'within', 'within', 'within'),
	triple(numeroNaturale, numeroIntero, numeroRazionale, 'within', 'within', 'within'),

	// within/apart/apart: S in M, M apart from P. Celarent, Cesare.
	triple(pentagono, poligono, cerchio, 'within', 'apart', 'apart'),
	triple(cubo, poliedro, sfera, 'within', 'apart', 'apart'),
	triple(cono, corpoRotondo, piramide, 'within', 'apart', 'apart'),
	triple(balena, mammifero, pesce, 'within', 'apart', 'apart'),
	triple(vespa, insetto, ragno, 'within', 'apart', 'apart'),

	// apart/contains/apart: S apart from M, P in M. Camestres, Camenes.
	triple(cilindro, poliedro, piramide, 'apart', 'contains', 'apart'),
	triple(triangolo, parallelogramma, quadrato, 'apart', 'contains', 'apart'),
	triple(cubo, corpoRotondo, sfera, 'apart', 'contains', 'apart'),
	triple(pipistrello, uccello, passero, 'apart', 'contains', 'apart'),

	// overlaps/within/overlaps: M in P, S across both. Darii, Datisi.
	triple(animaleDomestico, gatto, felino, 'overlaps', 'within', 'overlaps'),
	triple(animaleMarino, mammifero, vertebrato, 'overlaps', 'within', 'overlaps'),
	triple(predatore, rettile, vertebrato, 'overlaps', 'within', 'overlaps'),
	triple(erbivoro, insetto, invertebrato, 'overlaps', 'within', 'overlaps'),

	// contains/within/contains: M in P, P in S. Darii, Darapti, Dimaris.
	triple(animale, passero, uccello, 'contains', 'within', 'contains'),
	triple(pianta, faggio, albero, 'contains', 'within', 'contains'),
	triple(animale, gatto, felino, 'contains', 'within', 'contains'),
	triple(animaleAcquatico, trota, pesce, 'contains', 'within', 'contains'),

	// contains/apart/contains: M and P in S, apart from each other.
	// Ferio, Festino, Felapton, Fesapo.
	triple(poligono, triangolo, quadrilatero, 'contains', 'apart', 'contains'),
	triple(poliedro, cubo, piramide, 'contains', 'apart', 'contains'),
	triple(corpoCeleste, pianeta, stella, 'contains', 'apart', 'contains'),
	triple(albero, faggio, olivo, 'contains', 'apart', 'contains'),
	triple(numeroIntero, numeroDispari, numeroPari, 'contains', 'apart', 'contains'),

	// contains/apart/overlaps: M in S, M apart from P, S across P.
	// Ferio, Festino, Felapton, Fesapo.
	triple(erbivoro, cavallo, rettile, 'contains', 'apart', 'overlaps'),

	// overlaps/apart/contains: P in S, M across S and apart from P.
	// Ferio, Festino, Ferison, Fresison.
	triple(invertebrato, animaleMarino, farfalla, 'overlaps', 'apart', 'contains'),
	triple(animaleAcquatico, rettile, balena, 'overlaps', 'apart', 'contains'),
	triple(corpoCeleste, satellite, stella, 'overlaps', 'apart', 'contains'),

	// overlaps/apart/overlaps: M and P apart, S across both.
	// Ferio, Festino, Ferison, Fresison.
	triple(animaleMarino, mammifero, pesce, 'overlaps', 'apart', 'overlaps'),

	// contains/contains/contains: P in M, M in S. Baroco, Disamis, Bocardo, Bamalip.
	triple(numeroRazionale, numeroNaturale, numeroPrimo, 'contains', 'contains', 'contains'),
	triple(pianta, albero, olivo, 'contains', 'contains', 'contains'),
	triple(poligono, quadrilatero, parallelogramma, 'contains', 'contains', 'contains'),
	triple(vertebrato, anfibio, rana, 'contains', 'contains', 'contains'),

	// overlaps/contains/contains: P in M and in S, S across M. Baroco.
	triple(predatore, mollusco, polpo, 'overlaps', 'contains', 'contains'),

	// overlaps/contains/overlaps: P in M, S across both. Baroco.
	triple(numeroPositivo, numeroIntero, numeroPari, 'overlaps', 'contains', 'overlaps'),

	// contains/overlaps/contains: M and P in S, across each other. Disamis, Bocardo, Dimaris.
	triple(animale, mollusco, erbivoro, 'contains', 'overlaps', 'contains'),

	// contains/overlaps/overlaps: M in S, P across both. Disamis, Bocardo, Dimaris.
	triple(invertebrato, insetto, animaleVolante, 'contains', 'overlaps', 'overlaps')
];
