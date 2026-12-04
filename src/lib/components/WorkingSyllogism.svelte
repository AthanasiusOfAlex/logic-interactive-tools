<script lang="ts">
	/**
	 * The rows of the working copy, drawn from a board. The premises and the
	 * conclusion are tiles that select a target; once the conclusion is drawn the
	 * premises settle. A reconverted conclusion hangs, by an arrow that names the
	 * conversion, from the conclusion drawn, and is the row the `conclusion`
	 * target selects. Without `onselect` the rows are read-only: plain rows,
	 * not tiles.
	 */
	import { useContent } from '#lib/content/context.js';
	import {
		drawnConclusion,
		isReconverted,
		reconversionOf,
		type Board,
		type Target
	} from '#lib/logic/reduction.js';
	import { lexicon } from './lexicon.js';
	import Syllogism from './Syllogism.svelte';
	import SyllogismRow from './SyllogismRow.svelte';

	let {
		board,
		selected = null,
		onselect,
		locked = false,
		flash = false,
		idPrefix
	}: {
		board: Board;
		selected?: Target | null;
		/** Makes the rows tiles that select a target; without it the rows are read-only. */
		onselect?: (target: Target | null) => void;
		/** No tile can be selected (the reduction is done). */
		locked?: boolean;
		/** Rows play the «changed» animation when they are created. */
		flash?: boolean;
		/** When given, the tiles get the ids `${idPrefix}-major`, `-minor`, `-conclusion`. */
		idPrefix?: string;
	} = $props();

	const { reduccion } = useContent();

	const { shared } = reduccion;
	const lex = lexicon();
	const ROLES: readonly Target[] = ['major', 'minor', 'conclusion'];

	const settled = $derived(board.conclusion !== null);
	const drawn = $derived(drawnConclusion(board));
	const reconverted = $derived(isReconverted(board));
	const reconversion = $derived(reconversionOf(board));
</script>

<Syllogism size="board">
	{#each ROLES as role (role)}
		{@const p = board[role]}
		{#if p === null}
			<SyllogismRow
				label={shared.roles[role]}
				proposition={null}
				placeholder={shared.noConclusion}
				ruled={role === 'conclusion'}
				data-row={role}
			/>
		{:else}
			{@const moved = role === 'conclusion' && reconverted}
			{#if moved && drawn}
				<SyllogismRow
					label={shared.roles.conclusion}
					proposition={drawn}
					ruled
					data-row="conclusion"
				/>
				<div class="arrow" class:concrete={lex.current !== null}>
					<span class="shaft" aria-hidden="true">↓</span>
					{#if reconversion}<span class="how" aria-hidden="true">
							{shared.conversionKinds[reconversion]}
						</span><span class="visually-hidden">
							{shared.reconversionArrow(reconversion)}
						</span>{/if}
				</div>
			{/if}
			{#key `${p.species}${p.subject}${p.predicate}`}
				{#if onselect}
					<SyllogismRow
						label={moved ? '' : shared.roles[role]}
						over={moved ? shared.reconverted : undefined}
						proposition={p}
						ruled={role === 'conclusion' && !moved}
						selected={selected === role}
						disabled={locked || (settled && role !== 'conclusion')}
						{flash}
						id={idPrefix && `${idPrefix}-${role}`}
						ariaLabel={shared.rowLabel(moved ? 'reconverted' : role, p, false, lex.current)}
						onselect={() => onselect(selected === role ? null : role)}
						data-row={moved ? 'reconverted' : role}
					/>
				{:else}
					<SyllogismRow
						label={moved ? '' : shared.roles[role]}
						over={moved ? shared.reconverted : undefined}
						proposition={p}
						ruled={role === 'conclusion' && !moved}
						{flash}
						id={idPrefix && `${idPrefix}-${role}`}
						data-row={moved ? 'reconverted' : role}
					/>
				{/if}
			{/key}
		{/if}
	{/each}
</Syllogism>

<style>
	/*
	 * A reconverted conclusion is not the conclusion of the first-figure
	 * syllogism: that one stays where it was drawn, and the new proposition
	 * hangs from it by an arrow, under its own name.
	 */
	.arrow {
		display: flex;
		align-items: center;
		gap: 0.5em;
		/* Under the subject of the conclusion drawn. */
		padding-left: calc(var(--role-w) + var(--pad) + 3.9em + 1px);
		line-height: 1;
	}

	/* With nouns: the columns of the syllogism, as the rows (pad and border included). */
	.arrow.concrete {
		display: grid;
		grid-template-columns: subgrid;
		gap: normal;
		align-items: center;
		padding-inline: var(--pad);
		border-inline: 1px solid transparent;
	}

	/* The shaft under the subject, and the name of the conversion just after it, in the same area. */
	.arrow.concrete .shaft,
	.arrow.concrete .how {
		grid-row: 1;
		grid-column: 3 / -1;
	}

	.arrow.concrete .how {
		/* The shaft (1em of the row) and a gap; the name is set smaller, so in rem. */
		padding-left: 1.75rem;
	}

	/* When the rows flow, under the start of the sentence. */
	:global(.syllogism[data-flow]) .arrow.concrete .shaft,
	:global(.syllogism[data-flow]) .arrow.concrete .how {
		grid-column: 2 / -1;
	}

	.shaft {
		width: 1em;
		text-align: center;
		color: var(--ink-soft);
	}

	.how {
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		font-weight: 600;
		color: var(--accent-strong);
	}
</style>
