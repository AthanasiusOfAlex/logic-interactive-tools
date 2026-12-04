/**
 * The pseudo-language of the dev server (`npm run dev:pseudo`): the content of
 * a language with every piece of text between square brackets. On a page of
 * a language that is not written yet it shows what bypasses the content
 * (anything without brackets, the nouns apart), what overflows when the text
 * grows, and that the routes, the links and the error page follow the language.
 *
 * What is not text is kept: the ids by which the components tell things
 * apart, the locale, and the banks, whose nouns the grammar must recognise.
 */

import type { Content } from '../types';

/** The keys whose strings are ids, not text. */
const IDS: ReadonlySet<string> = new Set(['id', 'route', 'answer', 'outcome', 'numeral']);

const bracket = (text: string): string => (text === '' ? text : `[${text}]`);

function walk(value: unknown, key: string | null): unknown {
	if (typeof value === 'string') return key !== null && IDS.has(key) ? value : bracket(value);
	if (typeof value === 'function') {
		const original = value as (...args: unknown[]) => unknown;
		return (...args: unknown[]) => walk(original(...args), key);
	}
	if (Array.isArray(value)) return value.map((item) => walk(item, key));
	if (typeof value === 'object' && value !== null) {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
	}
	return value;
}

export function pseudo(content: Content): Content {
	const marked = walk(content, null) as Content;
	return {
		...marked,
		locale: content.locale,
		terminos: content.terminos,
		ternas: content.ternas,
		silogismo: {
			...marked.silogismo,
			// The subject and the predicate of these parts are roles (S, M, P), not text.
			parts: (p, lexicon) => {
				const { subject, predicate } = content.silogismo.parts(p, lexicon);
				return { ...marked.silogismo.parts(p, lexicon), subject, predicate };
			}
		}
	};
}
