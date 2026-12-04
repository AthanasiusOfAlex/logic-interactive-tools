/**
 * The content of the language of the page, passed down by context. The root
 * layout sets it from what its `load` returned; every component reads it with
 * `useContent()` while it is created:
 *
 *     const { shell, reduccion } = useContent();
 *
 * The content never changes under a component: a change of language loads
 * the page anew. So it is a plain object, read once, and safe to destructure.
 * (A plain module, so that typed lint can follow the import.)
 */
import { getContext, setContext } from 'svelte';
import type { Content } from './types.js';

const KEY = Symbol('content');

/** Called by the root layout while it is created. */
export function setContent(content: Content): void {
	setContext(KEY, content);
}

/** The content of the language of the page. Call it while a component is created. */
export function useContent(): Content {
	const content = getContext<Content | undefined>(KEY);
	if (content === undefined) throw new Error('useContent() needs the root layout above it');
	return content;
}
