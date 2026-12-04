<script lang="ts">
	/**
	 * A proposition inline, as flowing text, with its two terms set as terms:
	 * the letters, or the nouns of the lexicon of the page.
	 */
	import { useContent } from '#lib/content/context.js';
	import type { Categorical } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';
	import Term from './Term.svelte';

	let { proposition }: { proposition: Categorical } = $props();

	const { silogismo } = useContent();

	const lex = lexicon();
	const p = $derived(silogismo.parts(proposition, lex.current));
	const concrete = $derived(lex.current !== null);
</script>

<!-- prettier-ignore -->
<span class="inline">{p.quantifier} <Term term={p.subject} text={concrete ? p.subjectText : undefined} /> {p.copula} <Term term={p.predicate} text={concrete ? p.predicateText : undefined} /></span>

<style>
	.inline {
		font-family: var(--font-serif);
	}
</style>
