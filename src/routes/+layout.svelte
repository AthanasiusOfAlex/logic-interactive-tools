<script lang="ts">
	import '@fontsource-variable/eb-garamond/wght.css';
	import '@fontsource-variable/eb-garamond/wght-italic.css';
	import '@fontsource-variable/source-sans-3/wght.css';
	import '#lib/styles/tokens.css';
	import '#lib/styles/base.css';
	import type { LayoutProps } from './$types';
	import { setContent } from '#lib/content/context.js';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';

	let { data, children }: LayoutProps = $props();

	// A change of language loads the page anew, so the content is read once.
	// svelte-ignore state_referenced_locally
	const { content } = data;
	setContent(content);
	const { shell } = content;

	// The page that answers an unknown address is built once, in Spanish, and
	// served under every prefix: the document takes the language of its path.
	$effect(() => {
		document.documentElement.lang = data.lang;
	});
</script>

<div class="shell">
	<a class="skip" href="#contenido">{shell.app.skipToContent}</a>
	<SiteHeader />
	<main id="contenido" tabindex="-1">
		{@render children()}
	</main>
	<SiteFooter />
</div>

<style>
	.shell {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}

	main {
		flex: 1;
		width: 100%;
		max-width: var(--page);
		margin-inline: auto;
		padding: var(--space-7) var(--gutter) var(--space-8);
	}

	.skip {
		position: absolute;
		top: var(--space-2);
		left: var(--space-2);
		z-index: 10;
		padding: var(--space-2) var(--space-4);
		background: var(--surface);
		color: var(--ink);
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		transform: translateY(-300%);
		transition: transform var(--fast) var(--ease);
	}

	.skip:focus {
		transform: none;
	}
</style>
