<script lang="ts">
	/**
	 * One question of a guided exercise and its answers. An option shows its
	 * `label`, or its `proposition` as a sentence. A `tried` option (already
	 * answered wrongly) stays in the page and can keep focus, but it is inert:
	 * `aria-disabled`, dimmed, and its clicks are ignored. The question element
	 * takes `questionId` and `tabindex="-1"`, so the page can move focus to it.
	 * Extra attributes go to the section.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Categorical } from '#lib/logic/syllogism.js';
	import ActionButton from './ActionButton.svelte';
	import CategoricalSentence from './CategoricalSentence.svelte';
	import TermProse from './TermProse.svelte';

	/** An answer; the page passes objects of this shape. */
	interface QuestionOption {
		id: string;
		label?: string;
		proposition?: Categorical;
		tried?: boolean;
	}

	let {
		eyebrow,
		question,
		options,
		onchoose,
		questionId,
		...rest
	}: {
		eyebrow: string;
		question: string;
		options: readonly QuestionOption[];
		onchoose: (id: string) => void;
		questionId?: string;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> = $props();

	function choose(option: QuestionOption) {
		if (option.tried) return;
		onchoose(option.id);
	}
</script>

<section class="panel" {...rest}>
	<p class="eyebrow">{eyebrow}</p>
	<p class="question" id={questionId} tabindex="-1">
		<TermProse text={question} />
	</p>
	<div class="options">
		{#each options as option (option.id)}
			<span class="option" class:tried={option.tried}>
				<ActionButton
					variant="secondary"
					aria-disabled={option.tried ? 'true' : undefined}
					onclick={() => choose(option)}
				>
					{#if option.proposition}
						<CategoricalSentence proposition={option.proposition} />
					{:else}
						{option.label}
					{/if}
				</ActionButton>
			</span>
		{/each}
	</div>
</section>

<style>
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	.question {
		margin-bottom: var(--space-2);
		font-size: var(--text-base);
	}

	/* Two per row when there is room, one per row when not. */
	.options {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		gap: var(--space-2);
	}

	.option {
		display: flex;
		min-width: 0;
	}

	/* An answer already tried: still focusable, but dimmed and inert (pointer-events is inherited). */
	.tried {
		opacity: 0.45;
		pointer-events: none;
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-3);
		}
	}
</style>
