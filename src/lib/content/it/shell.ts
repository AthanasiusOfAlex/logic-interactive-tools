/**
 * Italian text of the app shell: home, navigation, placeholders.
 * Text that belongs to one tool lives in that tool's own file (cuadro.ts, …).
 */

import type { ModeText, ReduccionModeId, ResolucionModeId, ShellText, ToolText } from '../types';

export const tools: readonly ToolText[] = [
	{
		id: 'cuadro',
		route: 'cuadro',
		numeral: 'I',
		short: 'Quadrato',
		title: 'Il quadrato delle opposizioni',
		description:
			'Forma le quattro enunciazioni del quadrato a partire da una di esse e inferisci il valore di verità delle altre.',
		unit: 'Unità 3 · 3.5',
		available: true
	},
	{
		id: 'reduccion',
		route: 'reduccion',
		numeral: 'II',
		short: 'Riduzione',
		title: 'La riduzione dei modi imperfetti',
		description:
			'Riduci i sillogismi della seconda, della terza e della quarta figura ai modi perfetti della prima.',
		unit: 'Unità 4 · 4.5',
		available: true
	},
	{
		id: 'resolucion',
		route: 'resolucion',
		numeral: 'III',
		short: 'Risoluzione',
		title: 'La risoluzione dei sillogismi',
		description:
			"Date due premesse, trova la conclusione che ne segue o riconosci che non c'è conclusione.",
		unit: 'Unità 4 · 4.4',
		available: true
	}
];

export const cuadroModes: readonly ModeText[] = [
	{
		id: 'construir',
		route: 'cuadro/construir',
		title: 'Costruire il quadrato',
		description: "A partire da un'enunciazione, forma le altre tre del quadrato.",
		available: true
	},
	{
		id: 'inferir',
		route: 'cuadro/inferir',
		title: 'Inferire i valori di verità',
		description:
			"Noto il valore di un'enunciazione, deduci quello delle altre o riconosci che resta indeterminato.",
		available: true
	},
	{
		id: 'explorar',
		route: 'cuadro/explorar',
		title: 'Esplorare il quadrato',
		description: 'Consulta le relazioni, le loro regole e i valori di verità secondo la materia.',
		available: true
	}
];

export const reduccionModes: readonly ModeText<ReduccionModeId>[] = [
	{
		id: 'directa',
		route: 'reduccion/directa',
		title: 'Riduzione diretta',
		description:
			'Porta ogni modo imperfetto alla prima figura convertendo e trasponendo le sue premesse.',
		available: true
	},
	{
		id: 'absurdum',
		route: 'reduccion/absurdum',
		title: 'Riduzione ad absurdum',
		description:
			'Dimostra Baroco e Bocardo supponendo falsa la conclusione fino a giungere a una contraddizione.',
		available: true
	},
	{
		id: 'modos',
		route: 'reduccion/modos',
		title: 'I modi',
		description:
			'Consulta i diciannove modi per figura e la riduzione di ciascuno, passo per passo.',
		available: true
	}
];

export const resolucionModes: readonly ModeText<ResolucionModeId>[] = [
	{
		id: 'guiada',
		route: 'resolucion/guiada',
		title: 'Risoluzione guidata',
		description:
			'Trova la conclusione di due premesse passo per passo, con una domanda a ogni passo.',
		available: true
	},
	{
		id: 'resolver',
		route: 'resolucion/resolver',
		title: 'Risolvere',
		description:
			"Forma la conclusione di due premesse, o riconosci che non c'è e indica quale condizione non è soddisfatta.",
		available: true
	},
	{
		id: 'algoritmo',
		route: 'resolucion/algoritmo',
		title: "L'algoritmo",
		description:
			'Consulta i quattro passi e le quattro condizioni, ed esplora le sessantaquattro coppie di premesse.',
		available: true
	}
];

export const shell: ShellText = {
	app: {
		name: 'Logica interattiva',
		skipToContent: 'Vai al contenuto',
		navLabel: 'Strumenti',
		langLabel: 'Lingua'
	},
	home: {
		eyebrow: 'Logica aristotelica',
		heading: 'Logica interattiva',
		intro:
			'Tre strumenti per esercitarsi su ciò che si studia nel corso: il quadrato delle opposizioni, la riduzione dei sillogismi alla prima figura e la risoluzione dei sillogismi a partire dalle loro premesse.',
		toolsHeading: 'Strumenti'
	},
	status: {
		open: 'Apri',
		comingSoon: 'Prossimamente'
	},
	cuadro: {
		eyebrow: 'Unità 3 · 3.5',
		heading: 'Il quadrato delle opposizioni',
		intro:
			"Il quadrato mette in relazione tra loro le quattro specie di enunciazione (A, E, I, O) e permette di scoprire il valore di una a partire dal valore di un'altra.",
		modesHeading: 'Esercizi'
	},
	reduccion: {
		eyebrow: 'Unità 4 · 4.5',
		heading: 'La riduzione dei modi imperfetti',
		intro:
			'Ridurre un modo imperfetto è trasformarlo, con gli stessi termini, in un modo della prima figura che dia la stessa conclusione o una equivalente per conversione. Tredici modi si riducono direttamente; Baroco e Bocardo, solo ad absurdum.',
		modesHeading: 'Esercizi e consultazione'
	},
	resolucion: {
		eyebrow: 'Unità 4 · 4.4',
		heading: 'La risoluzione dei sillogismi',
		intro:
			'Risolvere un sillogismo è trovare la conclusione che segue da due premesse date, o riconoscere che non ne segue nessuna. Non occorre conoscere i modi: basta un procedimento in quattro passi, con le regole generali del sillogismo.',
		modesHeading: 'Esercizi e consultazione'
	},
	placeholder: {
		heading: 'In preparazione',
		body: 'Questa parte non è ancora disponibile.',
		back: "Torna all'inizio"
	},
	error: {
		notFoundTitle: 'Pagina non trovata',
		notFoundBody: 'La pagina che cerchi non esiste o è stata spostata.',
		otherTitle: 'Qualcosa non ha funzionato',
		otherBody: 'Non è stato possibile mostrare questa pagina. Riprova tra un momento.',
		back: "Torna all'inizio"
	},
	footer: {
		note: 'Materiale di supporto per il corso di Logica.'
	}
};
