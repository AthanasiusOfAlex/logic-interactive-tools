<script lang="ts">
	/**
	 * One row of a syllogism, in columns: role, quantifier, subject, copula,
	 * predicate. With `onselect` the row is a tile (a toggle button). With
	 * `ruled` the line of the syllogism is drawn over it. Extra attributes
	 * (`data-row`) go to the row itself.
	 *
	 * With the nouns of a lexicon the columns are those of the enclosing
	 * `Syllogism` (a subgrid), so they line up across its rows whatever the
	 * length of the words; when they cannot fit, the syllogism sets
	 * `data-flow` and the proposition flows as a sentence after its role.
	 *
	 * With `marks` each noun carries, on a small line under it, how the term is
	 * taken there (the resolution of syllogisms); a place without a mark yet
	 * keeps the line, so the row does not grow when the mark comes.
	 */
	import type { HTMLAttributes } from 'svelte/elements';
	import { useContent } from '#lib/content/context.js';
	import type { Categorical, Place } from '#lib/logic/syllogism.js';
	import { lexicon } from './lexicon.js';
	import { syllogismLayout } from './syllogism-layout.js';
	import Term from './Term.svelte';

	/** How a term is taken where it stands: the short mark, and what a screen reader hears. */
	interface Mark {
		short: string;
		full: string;
		universal: boolean;
	}

	let {
		label,
		proposition,
		placeholder,
		marks,
		ruled = false,
		tag,
		over,
		marked = false,
		onselect,
		selected = false,
		disabled = false,
		flash = false,
		ariaLabel,
		id,
		...rest
	}: {
		/** The role column; may be empty. */
		label: string;
		proposition: Categorical | null;
		/** Shown in place of a missing proposition. */
		placeholder?: string;
		/** How the subject and the predicate are taken; `{}` keeps the line for them. */
		marks?: Partial<Record<Place, Mark>>;
		/** Draws the line of the syllogism over this row. */
		ruled?: boolean;
		/** A small second line under the proposition. */
		tag?: string;
		/** A small label above, across the row, in place of the role. */
		over?: string;
		/** The dashed box of a premise that is refuted. */
		marked?: boolean;
		onselect?: () => void;
		selected?: boolean;
		/** A tile that has settled: it reads as a plain row. */
		disabled?: boolean;
		/** Plays the «changed» animation when the row is created. */
		flash?: boolean;
		ariaLabel?: string;
		id?: string;
	} & Omit<HTMLAttributes<HTMLElement>, 'class' | 'children' | 'id'> = $props();

	const { silogismo } = useContent();

	const layout = syllogismLayout();
	const card = $derived(layout.size === 'board');
	const tiles = $derived(card && !layout.tagged);
	const lex = lexicon();
	const concrete = $derived(lex.current !== null);
	const words = $derived(proposition && silogismo.parts(proposition, lex.current));
</script>

{#snippet taken(mark: Mark | undefined)}
	<span class="mark" class:universal={mark?.universal}>
		{#if mark}
			<span aria-hidden="true">{mark.short}</span><span class="visually-hidden">
				({mark.full})
			</span>
		{:else}&nbsp;{/if}
	</span>
{/snippet}

{#snippet cells()}
	{#if over}
		<span class="over">{over}</span>
		<span></span>
	{:else}
		<span class="role">{label}</span>
	{/if}
	{#if words && concrete}
		<!-- Spaces between the cells: ignored in the grid, needed when the sentence flows. -->
		<span class="prop">
			<span class="q">{words.quantifier}</span>
			<span class="tw" class:stack={marks}>
				<Term term={words.subject} text={words.subjectText} />{#if marks}{@render taken(
						marks.subject
					)}{/if}
			</span>
			<span class="c">{words.copula}</span>
			<span class="tw" class:stack={marks}>
				<Term term={words.predicate} text={words.predicateText} />{#if marks}{@render taken(
						marks.predicate
					)}{/if}
			</span>
		</span>
	{:else if words}
		<span class="q">{words.quantifier}</span><span class="tc">
			<Term term={words.subject} />
		</span><span class="c">{words.copula}</span><span class="tc">
			<Term term={words.predicate} />
		</span>
	{:else}
		<span class="pending">{placeholder}</span>
	{/if}
	{#if tag}<span class="tag">{tag}</span>{/if}
{/snippet}

{#if ruled}<div class="rule" class:card class:tagged={layout.tagged} class:concrete></div>{/if}
{#if onselect}
	<button
		type="button"
		{id}
		class="row tile"
		class:card
		class:concrete
		class:tiles
		class:empty={!words}
		class:marked
		class:moved={over}
		class:changed={flash}
		aria-pressed={selected}
		aria-label={ariaLabel}
		{disabled}
		onclick={onselect}
		{...rest}
	>
		{@render cells()}
	</button>
{:else}
	<div
		{id}
		class="row"
		class:card
		class:concrete
		class:tiles
		class:empty={!words}
		class:marked
		class:moved={over}
		class:changed={flash}
		aria-label={ariaLabel}
		{...rest}
	>
		{@render cells()}
	</div>
{/if}

<style>
	.row {
		display: grid;
		grid-template-columns: var(--role-w) 3.3em 1em 2.4em 1em;
		column-gap: 0.3em;
		align-items: baseline;
		padding: var(--space-1) var(--pad);
		font: inherit;
		color: var(--ink);
		text-align: left;
	}

	.role {
		font-family: var(--font-sans);
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	.q {
		text-align: right;
	}

	.c {
		text-align: center;
		white-space: nowrap;
	}

	.tc {
		text-align: center;
	}

	/* ----- rows with nouns: the columns of the syllogism ----- */

	.row.concrete {
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
	}

	.prop {
		display: contents;
	}

	/*
	 * Each cell on one line: a quantifier or a term broken inside its column
	 * reads badly, so when the columns do not fit the sentence flows instead.
	 */
	.prop > * {
		white-space: nowrap;
	}

	/* The nouns read from the left. */
	.tw {
		text-align: left;
	}

	/* A noun over the mark of how it is taken; the row keeps the baseline of the noun. */
	.stack {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
		vertical-align: baseline;
	}

	.mark {
		font-family: var(--font-sans);
		font-size: 0.6875rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		white-space: nowrap;
		color: var(--ink-faint);
	}

	.mark.universal {
		color: var(--ink);
	}

	/* A tile stays centred in its height, but a sentence of two lines hangs from its role. */
	.row.tiles.concrete {
		align-items: baseline;
		align-content: center;
	}

	.row.tiles.concrete > :not(.role),
	.row.tiles.concrete .prop > * {
		line-height: var(--leading-snug);
	}

	/* No room for the columns: the proposition flows after its role. */
	:global(.syllogism[data-flow]) .prop {
		display: block;
		grid-column: 2 / -1;
	}

	:global(.syllogism[data-flow]) .prop > * {
		white-space: normal;
	}

	.rule.concrete {
		grid-column: 2 / 6;
		width: auto;
		margin-left: 0;
	}

	.rule.concrete.card {
		grid-column: 1 / -1;
	}

	:global(.syllogism[data-flow]) .rule.concrete {
		grid-column: 2 / -1;
	}

	/* The line over the conclusion, under the proposition only. */
	.rule {
		width: calc(7.7em + 0.9em);
		margin-left: calc(var(--role-w) + 0.3em + var(--pad));
		border-top: 1.5px solid var(--ink-soft);
	}

	.rule.tagged {
		margin-block: var(--space-1);
	}

	/* In a card the line is a divider across the card. */
	.rule.card {
		width: auto;
		margin: var(--space-1) 0;
	}

	/* ----- rows of a card ----- */

	.row.card {
		border: 1px solid transparent;
		border-radius: var(--radius);
	}

	.row.tiles {
		min-height: var(--tap);
		align-items: center;
	}

	.row.tiles > :not(.role) {
		/* Centred rows: keep the words on one baseline. */
		line-height: 1;
	}

	/* A tile is told from a settled row by its ground; its border shows when it is hovered or selected. */
	button.tile {
		width: 100%;
		background: var(--paper);
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			border-color var(--fast) var(--ease),
			background-color var(--fast) var(--ease);
	}

	button.tile:focus-visible {
		border-radius: var(--radius);
	}

	@media (hover: hover) {
		button.tile:hover:not(:disabled) {
			border-color: var(--accent);
		}
	}

	button.tile[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	button.tile[aria-pressed='true'] .role,
	button.tile[aria-pressed='true'] .over {
		color: var(--accent-strong);
	}

	/* Settled tiles stay readable; they only stop being tiles. */
	button.tile:disabled {
		border-color: transparent;
		background: transparent;
		cursor: default;
	}

	.changed {
		animation: changed 900ms var(--ease);
	}

	@keyframes changed {
		from {
			background-color: var(--accent-soft);
			border-color: var(--accent);
		}
	}

	/* A row under its own name, above it. */
	.row.tiles.moved {
		row-gap: var(--space-1);
		padding-block: var(--space-2);
	}

	.over {
		grid-column: 1 / -1;
		font-family: var(--font-sans);
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.09em;
		text-transform: uppercase;
		color: var(--ink-faint);
	}

	/* No proposition yet. */
	.row.empty {
		border: 1px dashed var(--rule-strong);
		background: var(--surface-sunk);
	}

	.pending {
		grid-column: 2 / -1;
		font-family: var(--font-sans);
		font-size: var(--text-sm);
		color: var(--ink-faint);
	}

	/* ----- tagged rows (ad absurdum) ----- */

	.tag {
		grid-column: 2 / -1;
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}

	.marked {
		margin-inline: calc(-1 * var(--space-2));
		padding-inline: var(--space-2);
		border: 1px dashed var(--open);
		border-radius: var(--radius-sm);
		background: var(--open-soft);
	}

	.marked .tag {
		color: var(--open);
		font-weight: 600;
	}
</style>
