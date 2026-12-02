<script lang="ts">
	/** A proposition inline, as flowing text, with its two terms set as terms. */
	import { parts } from '#lib/content/reduccion.js';
	import type { Categorical } from '#lib/logic/syllogism.js';
	import Term from './Term.svelte';

	let { proposition }: { proposition: Categorical } = $props();

	const p = $derived(parts(proposition));
</script>

<!-- prettier-ignore -->
<span class="inline">{p.quantifier} <Term term={p.subject} /> {p.copula} <Term term={p.predicate} /></span>

<style>
	.inline {
		font-family: var(--font-serif);
	}
</style>
