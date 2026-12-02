<script lang="ts">
	/** One of the terms S, M, P: italic and bold, as in the course, in the colour of its figures. */
	import type { TermId } from '#lib/logic/syllogism.js';

	let { term }: { term: TermId } = $props();
</script>

<span class="t t-{term}">{term}</span>

<style>
	.t {
		font-family: var(--font-serif);
		font-style: italic;
		font-weight: 700;
	}

	.t-S {
		color: var(--term-s);
	}
	.t-M {
		color: var(--term-m);
	}
	.t-P {
		color: var(--term-p);
	}
</style>
