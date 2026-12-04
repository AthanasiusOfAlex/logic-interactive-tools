// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
import type { Content } from '#lib/content/types.js';
import type { Lang } from '#lib/i18n/routes.js';

declare global {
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
