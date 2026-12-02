<script lang="ts">
	/** Prose in which the letters S, M and P standing alone are set as terms. */
	import type { TermId } from '#lib/logic/syllogism.js';
	import Term from './Term.svelte';

	let { text }: { text: string } = $props();

	// The capture group keeps the terms: odd indices are S, M or P.
	const parts = $derived(text.split(/(?<!\p{L})([SMP])(?!\p{L})/u));
</script>

<!-- prettier-ignore -->
{#each parts as part, i (i)}{#if i % 2 === 1}<Term term={part as TermId} />{:else}{part}{/if}{/each}
