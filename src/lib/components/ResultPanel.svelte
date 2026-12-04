<script lang="ts">
	/**
	 * The panel of an exercise that is over: the content the page puts in (the
	 * closing sentence, or the solution step by step), then «Siguiente
	 * silogismo» and, when `onrestart` is given, the link «Empezar de nuevo».
	 * Extra attributes go to the section.
	 */
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import ActionButton from './ActionButton.svelte';

	let {
		onnext,
		nextId,
		onrestart,
		children,
		...rest
	}: {
		onnext: () => void;
		/** Id of the «Siguiente silogismo» button, so the page can move the focus to it. */
		nextId?: string;
		/** When given, a link «Empezar de nuevo» follows the button. */
		onrestart?: () => void;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> = $props();

	const { resolucion } = useContent();
	const { shared } = resolucion;
</script>

<section class="panel" {...rest}>
	{@render children?.()}
	<div class="buttons">
		<ActionButton variant="primary" id={nextId} onclick={onnext}>
			{shared.next}
		</ActionButton>
		{#if onrestart}
			<ActionButton variant="link" onclick={onrestart}>{shared.restart}</ActionButton>
		{/if}
	</div>
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-4);
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-3);
		}
	}
</style>
