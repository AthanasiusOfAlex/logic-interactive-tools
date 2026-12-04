import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { localizedEntries } from './src/lib/i18n/routes.ts';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// 404.html makes Cloudflare answer unknown URLs with a real 404
			// instead of falling back to the home page.
			adapter: adapter({ fallback: '404.html' }),
			// '*' is every page reachable by links; the translated paths are not
			// linked from a Spanish page, so they are listed.
			prerender: { entries: ['*', ...localizedEntries()] }
		})
	],
	test: {
		environment: 'node',
		include: ['src/**/*.{test,spec}.ts'],
		passWithNoTests: true
	}
});
