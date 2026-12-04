<script lang="ts">
	/**
	 * The panel of the free mode while the student answers: a conclusion built
	 * from four pieces, or «No hay conclusión» with the condition that fails.
	 * Controlled: the page owns the draft, and every change goes out through
	 * `onchange` as a new object. «Comprobar» only calls `oncheck`; the page
	 * handles a non-canonical build itself. Extra attributes go to the section.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import {
		COPULA_CHOICES,
		QUANTIFIER_CHOICES,
		type CopulaChoice,
		type QuantifierChoice
	} from '#lib/logic/render.js';
	import { CONDITIONS } from '#lib/logic/resolution.js';
	import { TERMS, type TermId } from '#lib/logic/syllogism.js';
	import ActionButton from './ActionButton.svelte';
	import { lexicon } from './lexicon.js';
	import PieceChoice from './PieceChoice.svelte';
	import { answerOf, builtOf, type Draft } from './resolution-view.js';

	let {
		draft,
		onchange,
		oncheck,
		...rest
	}: {
		draft: Draft;
		onchange: (draft: Draft) => void;
		oncheck: () => void;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children' | 'onchange'> = $props();

	const { locale, resolucion, silogismo } = useContent();
	const { builder } = resolucion.resolver;
	const { faults } = resolucion.shared.conditions;

	const lex = lexicon();
	const whyId = $props.id();

	const built = $derived(builtOf(draft));
	const canCheck = $derived(answerOf(draft) !== 'incomplete');

	/** How a term is written in the pieces: its singular noun, or its letter. */
	function nounOf(term: TermId): string {
		return lex.current ? lex.current.terms[term].sg : term;
	}

	/** The sentence while it is built: the pieces chosen so far, the others blank. */
	const preview = $derived.by(() => {
		if (built) return silogismo.sentence(built, lex.current);
		return [
			draft.quantifier ? builder.quantifiers[draft.quantifier] : builder.blank,
			draft.subject ? nounOf(draft.subject) : builder.blank,
			draft.copula ? builder.copulas[draft.copula] : builder.blank,
			draft.predicate ? nounOf(draft.predicate) : builder.blank
		].join(' ');
	});

	/** The terms in alphabetical order, so that the order gives no role away. */
	const nouns = $derived.by(() => {
		const options = TERMS.map((term) => ({ value: term, text: nounOf(term) }));
		return lex.current ? options.sort((a, b) => a.text.localeCompare(b.text, locale)) : options;
	});

	const quantifiers = QUANTIFIER_CHOICES.map((value) => ({
		value,
		text: builder.quantifiers[value]
	}));
	const copulas = COPULA_CHOICES.map((value) => ({ value, text: builder.copulas[value] }));

	function pickSubject(value: string) {
		const subject = value as TermId;
		onchange({
			...draft,
			subject,
			predicate: draft.predicate === subject ? null : draft.predicate
		});
	}

	function pickPredicate(value: string) {
		const predicate = value as TermId;
		onchange({
			...draft,
			predicate,
			subject: draft.subject === predicate ? null : draft.subject
		});
	}

	// ----- the reasons: a radiogroup with a roving tabindex, as in PieceChoice -----

	let reasonButtons: HTMLButtonElement[] = $state([]);
	const reasonIndex = $derived(draft.reason === null ? -1 : CONDITIONS.indexOf(draft.reason));
	/** The reason that takes part in the tab order; arrow keys override it. */
	let focusIndex = $derived(reasonIndex >= 0 ? reasonIndex : 0);

	function onReasonKeydown(event: KeyboardEvent, index: number) {
		const last = CONDITIONS.length - 1;
		let next: number;
		switch (event.key) {
			case 'ArrowRight':
			case 'ArrowDown':
				next = index === last ? 0 : index + 1;
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
				next = index === 0 ? last : index - 1;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = last;
				break;
			default:
				return;
		}
		event.preventDefault();
		focusIndex = next;
		reasonButtons[next]?.focus();
	}
</script>

<section class="panel" {...rest}>
	<p class="eyebrow">{builder.heading}</p>
	{#if draft.none}
		<p class="preview quiet">{builder.none}</p>
		<p class="question" id={whyId}>{builder.why}</p>
		<div class="reasons" role="radiogroup" aria-labelledby={whyId}>
			{#each CONDITIONS as id, i (id)}
				<button
					bind:this={reasonButtons[i]}
					type="button"
					role="radio"
					class="reason"
					aria-checked={draft.reason === id}
					tabindex={i === focusIndex ? 0 : -1}
					onclick={() => {
						focusIndex = i;
						onchange({ ...draft, reason: id });
					}}
					onkeydown={(event) => onReasonKeydown(event, i)}
				>
					{faults[id]}
				</button>
			{/each}
		</div>
	{:else}
		<p class="preview" class:quiet={!built}>{preview}</p>
		<div class="pieces">
			<PieceChoice
				label={builder.quantifier}
				options={quantifiers}
				value={draft.quantifier}
				onchange={(value) => onchange({ ...draft, quantifier: value as QuantifierChoice })}
			/>
			<PieceChoice
				label={builder.subject}
				options={nouns}
				value={draft.subject}
				onchange={pickSubject}
			/>
			<PieceChoice
				label={builder.copula}
				options={copulas}
				value={draft.copula}
				onchange={(value) => onchange({ ...draft, copula: value as CopulaChoice })}
			/>
			<PieceChoice
				label={builder.predicate}
				options={nouns}
				value={draft.predicate}
				onchange={pickPredicate}
			/>
		</div>
	{/if}
	<div class="buttons">
		<ActionButton variant="primary" disabled={!canCheck} onclick={oncheck}>
			{builder.check}
		</ActionButton>
		<!-- The same element in both states, so that it keeps the focus across the switch. -->
		<ActionButton
			variant="secondary"
			onclick={() => onchange({ ...draft, none: !draft.none, reason: null })}
		>
			{draft.none ? builder.back : builder.none}
		</ActionButton>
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

	.preview {
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-snug);
	}

	.preview.quiet {
		color: var(--ink-faint);
	}

	.pieces {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
	}

	.question {
		font-size: var(--text-base);
	}

	.reasons {
		display: grid;
		gap: var(--space-2);
	}

	.reason {
		min-height: var(--tap);
		padding: var(--space-2) var(--space-3);
		font: inherit;
		font-size: var(--text-sm);
		text-align: left;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.reason[aria-checked='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-weight: 600;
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
