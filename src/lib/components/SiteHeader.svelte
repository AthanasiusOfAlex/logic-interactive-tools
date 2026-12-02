<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { RouteId } from '$app/types';
	import { es, tools } from '#lib/content/es.js';

	function isCurrent(href: string): boolean {
		const path = page.url.pathname;
		return path === href || path.startsWith(href + '/');
	}
</script>

<header>
	<div class="bar">
		<a class="wordmark" href={resolve('/')}>{es.app.name}</a>
		<nav aria-label={es.app.navLabel}>
			<ul>
				{#each tools as tool (tool.id)}
					<li>
						<a
							href={resolve(tool.href as RouteId)}
							aria-current={isCurrent(tool.href) ? 'page' : undefined}
						>
							{tool.short}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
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
		justify-content: space-between;
		column-gap: var(--space-5);
	}

	.wordmark {
		display: inline-flex;
		align-items: center;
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
			flex-basis: 100%;
			/* Line the first link's text up with the wordmark above it. */
			margin-inline-start: calc(-1 * var(--space-1));
		}

		.wordmark {
			min-height: calc(var(--tap) - var(--space-2));
		}
	}
</style>
