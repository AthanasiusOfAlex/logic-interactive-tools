<script lang="ts">
	import { page } from '$app/state';
	import { link, routeIdOf } from '#lib/i18n/links.js';
	import type { RouteKey } from '#lib/i18n/routes.js';
	import { useContent } from '#lib/content/context.js';
	import LanguageSwitcher from './LanguageSwitcher.svelte';

	const { shell } = useContent();

	// A tool is current on its hub and on its sub-pages.
	function isCurrent(route: RouteKey): boolean {
		const id = page.route.id;
		const tool = routeIdOf(route);
		return id === tool || (id?.startsWith(tool + '/') ?? false);
	}
</script>

<header>
	<div class="bar">
		<a class="wordmark" href={link('')}>{shell.app.name}</a>
		<nav aria-label={shell.app.navLabel}>
			<ul>
				{#each shell.tools as tool (tool.id)}
					<li>
						<a href={link(tool.route)} aria-current={isCurrent(tool.route) ? 'page' : undefined}>
							{tool.short}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
		<LanguageSwitcher />
	</div>
</header>

<style>
	header {
		border-bottom: 1px solid var(--rule);
	}

	.bar {
		max-width: var(--page);
		margin-inline: auto;
		padding: var(--space-2) var(--gutter);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--space-5);
	}

	.wordmark {
		display: inline-flex;
		align-items: center;
		/* The navigation, and the languages after it, go to the far side. */
		margin-inline-end: auto;
		min-height: var(--tap);
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		font-weight: 500;
		color: var(--ink);
		text-decoration: none;
	}

	nav {
		min-width: 0;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding-inline: var(--space-1);
		font-size: var(--text-sm);
		color: var(--ink-soft);
		text-decoration: none;
		border-bottom: 1px solid transparent;
		transition:
			color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}

	li a:hover {
		color: var(--ink);
	}

	li a[aria-current='page'] {
		color: var(--ink);
		border-bottom-color: var(--accent);
	}

	@media (max-width: 34rem) {
		nav {
			/* Under the wordmark; the languages stay beside it, on the first line. */
			order: 1;
			flex-basis: 100%;
			/* Line the first link's text up with the wordmark above it. */
			margin-inline-start: calc(-1 * var(--space-1));
		}

		.wordmark {
			min-height: calc(var(--tap) - var(--space-2));
		}
	}
</style>
