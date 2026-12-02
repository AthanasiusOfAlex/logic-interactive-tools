<script lang="ts">
	/** Prose in which the terms S and P are set in italics, as the course does. */
	let { text }: { text: string } = $props();

	// The capture group keeps the terms: odd indices are S or P.
	const parts = $derived(text.split(/(?<!\p{L})([SP])(?!\p{L})/u));
</script>

<!-- prettier-ignore -->
{#each parts as part, i (i)}{#if i % 2 === 1}<span class="term">{part}</span>{:else}{part}{/if}{/each}
