<script lang="ts">
	import { page } from '$app/state';
	import { href, keyOf } from '#lib/i18n/links.js';
	import { LANGS } from '#lib/i18n/routes.js';
	import { languages } from '#lib/content/shared/languages.js';
	import { useContent } from '#lib/content/context.js';

	const { shell } = useContent();

	// The same page in the other language; from the error page, its home.
	const key = $derived(keyOf(page.route.id) ?? '');
</script>

<!-- Nothing while there is one language. A link loads the page anew: the
     content of a language is read once (content/context.ts). -->
{#if LANGS.length > 1}
	<nav aria-label={shell.app.langLabel}>
		<ul>
			{#each LANGS as lang (lang)}
				<li>
					<a
						href={href(key, lang)}
						hreflang={lang}
						{lang}
						aria-label={languages[lang].name}
						aria-current={lang === page.data.lang ? 'true' : undefined}
						data-sveltekit-reload
					>
						{languages[lang].short}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<style>
	nav {
		/* A hairline sets the languages apart from the tools. */
		margin-inline-start: calc(-1 * var(--space-2));
		padding-inline-start: var(--space-3);
		border-inline-start: 1px solid var(--rule);
	}

	ul {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2rem;
		min-height: var(--tap);
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.06em;
		color: var(--ink-faint);
		text-decoration: none;
		border-bottom: 1px solid transparent;
		transition:
			color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}

	a:hover {
		color: var(--ink);
	}

	a[aria-current='true'] {
		color: var(--ink);
		border-bottom-color: var(--accent);
	}

	@media (max-width: 34rem) {
		nav {
			margin-inline-start: 0;
			padding-inline-start: 0;
			border-inline-start: 0;
		}

		a {
			min-height: calc(var(--tap) - var(--space-2));
		}
	}
</style>
