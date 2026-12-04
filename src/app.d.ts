// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Content } from '#lib/content/types.js';
import type { Lang } from '#lib/i18n/routes.js';

declare global {
	/** Whether the build carries the language (vite.config.ts). */
	const __RELEASED_EN__: boolean;
	const __RELEASED_IT__: boolean;

	namespace App {
		// interface Error {}
		// interface Locals {}
		interface PageData {
			lang: Lang;
			content: Content;
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
