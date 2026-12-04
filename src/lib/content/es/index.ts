/** The Spanish content, assembled: the original, from which the other languages are made. */

import type { Content } from '../types';
import { cuadro } from './cuadro';
import { grammar } from './grammar';
import { progreso } from './progreso';
import {
	completionText,
	hintText,
	letterText,
	operationFeedback,
	reduccion,
	refusalText,
	stepLabel
} from './reduccion';
import {
	conditionDetail,
	guidedClosing,
	hintTexts,
	marks,
	questionsFor,
	resolucion,
	solutionSteps,
	verdictText
} from './resolucion';
import { cuadroModes, es as shell, reduccionModes, resolucionModes, tools } from './shell';
import { figureLabel, ordinals, parts, piece, quoted, sentence, termName } from './silogismo';
import { terminos } from './terminos';
import { ternas } from './ternas';

export const es: Content = {
	locale: 'es',
	shell: { ...shell, tools, cuadroModes, reduccionModes, resolucionModes },
	progreso,
	cuadro: { ...cuadro, grammar },
	silogismo: { parts, sentence, quoted, termName, piece, ordinals, figureLabel },
	reduccion: {
		...reduccion,
		letterText,
		stepLabel,
		refusalText,
		operationFeedback,
		completionText,
		hintText
	},
	resolucion: {
		...resolucion,
		marks,
		conditionDetail,
		questionsFor,
		guidedClosing,
		verdictText,
		hintTexts,
		solutionSteps
	},
	terminos,
	ternas
};
