<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import type { Inferred } from '#lib/logic/square.js';

	const { cuadro } = useContent();

	let { value, size = 'sm' }: { value: Inferred; size?: 'sm' | 'md' } = $props();
</script>

<!--
	The three values differ in fill and border style, not only in colour:
	V solid ink, F outlined, Ind. dashed. Green and red stay reserved.
-->
<span
	class="badge {size}"
	class:v={value === 'V'}
	class:f={value === 'F'}
	class:ind={value === 'ind'}
>
	<span aria-hidden="true">{cuadro.truth[value].short}</span><span class="visually-hidden">
		{cuadro.truth[value].label}
	</span>
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.25em;
		padding: 0.125rem var(--space-2);
		border: 1px solid transparent;
		border-radius: var(--radius-pill);
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		font-weight: 600;
		line-height: var(--leading-tight);
		white-space: nowrap;
	}

	.md {
		padding: 0.1875rem var(--space-3);
		font-size: var(--text-sm);
	}

	.v {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}

	.f {
		background: var(--surface);
		border-color: var(--ink);
		color: var(--ink);
	}

	.ind {
		background: var(--open-soft);
		border: 1px dashed var(--open);
		color: var(--open);
	}
</style>
