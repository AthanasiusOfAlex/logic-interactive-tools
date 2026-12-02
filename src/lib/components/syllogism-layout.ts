/**
 * How a `Syllogism` sets its rows, passed down to each `SyllogismRow` by
 * context. (A plain module, so that typed lint can follow the import.)
 */
import { getContext, setContext } from 'svelte';

export type SyllogismSize = 'text' | 'board';

export interface SyllogismLayout {
	readonly size: SyllogismSize;
	readonly tagged: boolean;
}

const KEY = Symbol('syllogism-layout');

export function setSyllogismLayout(layout: SyllogismLayout): void {
	setContext(KEY, layout);
}

/** The layout of the enclosing syllogism; a row outside one is set as text. */
export function syllogismLayout(): SyllogismLayout {
	return getContext<SyllogismLayout | undefined>(KEY) ?? { size: 'text', tagged: false };
}
