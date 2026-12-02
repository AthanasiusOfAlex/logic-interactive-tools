<script lang="ts">
	/** The two quiet links under the panel: a hint, and the solution. */
	import type { HTMLAttributes } from 'svelte/elements';
	import { reduccion } from '#lib/content/reduccion.js';
	import ActionButton from './ActionButton.svelte';

	let {
		onhint,
		onsolution,
		...rest
	}: {
		onhint: () => void;
		onsolution: () => void;
	} & Omit<HTMLAttributes<HTMLParagraphElement>, 'class' | 'children'> = $props();

	const { help } = reduccion.directa;
</script>

<p class="help" {...rest}>
	<ActionButton variant="link" onclick={onhint}>{help.hint}</ActionButton>
	<ActionButton variant="link" onclick={onsolution}>{help.solution}</ActionButton>
</p>

<style>
	.help {
		display: flex;
		gap: var(--space-5);
		margin-top: calc(-1 * var(--space-2));
		padding-inline: var(--space-4);
	}
</style>
