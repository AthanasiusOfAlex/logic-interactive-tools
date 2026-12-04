<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import type { Snippet } from 'svelte';
	import type { Species } from '#lib/logic/proposition.js';
	import { EDGES, type Relation } from '#lib/logic/square.js';

	const { cuadro } = useContent();

	type Edge = { a: Species; b: Species; relation: Relation };

	let {
		corner,
		activeEdges = [],
		onedge,
		pressed = null
	}: {
		/** Content of each corner cell. */
		corner: Snippet<[Species]>;
		/** Edges to highlight; the order within each pair does not matter. */
		activeEdges?: readonly (readonly [Species, Species])[];
		/** When provided, each relation label is a button. */
		onedge?: (edge: Edge) => void;
		/** With `onedge`: the relation whose labels show as pressed. */
		pressed?: Relation | null;
	} = $props();

	function edge(a: Species, b: Species): Edge {
		return EDGES.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))!;
	}

	function isActive(e: Edge): boolean {
		return activeEdges.some(([x, y]) => (x === e.a && y === e.b) || (x === e.b && y === e.a));
	}

	const top = edge('A', 'E');
	const bottom = edge('I', 'O');
	const left = edge('A', 'I');
	const right = edge('E', 'O');
	const diagAO = edge('A', 'O');
	const diagEI = edge('E', 'I');
</script>

{#snippet label(e: Edge, active: boolean, extra = '')}
	{#if onedge}
		<button
			type="button"
			class="label {extra}"
			class:active
			aria-pressed={pressed === e.relation}
			onclick={() => onedge(e)}
		>
			{cuadro.relations[e.relation].plural}
		</button>
	{:else}
		<span class="label {extra}" class:active>{cuadro.relations[e.relation].plural}</span>
	{/if}
{/snippet}

{#snippet side(e: Edge, extra: string)}
	{@const active = isActive(e)}
	<div class="edge side {extra}" class:active>
		<span class="vline" aria-hidden="true">
			<span class="stem"></span>
			<svg class="head" width="9" height="8" viewBox="0 0 9 8"><path d="M0 0 L4.5 8 L9 0 Z" /></svg>
		</span>
		{@render label(e, active, extra)}
	</div>
{/snippet}

<div class="square" role="group" aria-label={cuadro.ui.figureLabel}>
	<div class="cell">{@render corner('A')}</div>

	<div class="edge across contrary" class:active={isActive(top)}>
		<span class="hline" aria-hidden="true"></span>
		{@render label(top, isActive(top))}
	</div>

	<div class="cell">{@render corner('E')}</div>

	{@render side(left, 'left')}

	<div class="edge cross">
		<svg class="diagonals" aria-hidden="true">
			<line class:active={isActive(diagAO)} x1="0" y1="0" x2="100%" y2="100%" />
			<line class:active={isActive(diagEI)} x1="100%" y1="0" x2="0" y2="100%" />
		</svg>
		{@render label(diagAO, isActive(diagAO) || isActive(diagEI))}
	</div>

	{@render side(right, 'right')}

	<div class="cell">{@render corner('I')}</div>

	<div class="edge across subcontrary" class:active={isActive(bottom)}>
		<span class="hline" aria-hidden="true"></span>
		{@render label(bottom, isActive(bottom))}
	</div>

	<div class="cell">{@render corner('O')}</div>
</div>

<style>
	.square {
		/* Wide enough for «subcontrarias» with some line on each side. */
		--gap-x: clamp(6.25rem, 2.5rem + 10vw, 8.5rem);
		/* Tall enough for a rotated «subalternas», its line and arrowhead. */
		--gap-y: clamp(7.5rem, 5rem + 6vw, 9rem);

		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--gap-x) minmax(0, 1fr);
		/* Indefinite height: the two 1fr rows take the height of the taller one. */
		grid-template-rows: 1fr var(--gap-y) 1fr;
		width: 100%;
		max-width: 44rem;
		margin-inline: auto;
	}

	.cell {
		display: flex;
		min-width: 0;
	}

	.edge {
		position: relative;
		display: grid;
		place-items: center;
		min-width: 0;
		color: var(--rule-strong);
	}

	.edge.active,
	.edge .active {
		color: var(--accent);
	}

	/* Horizontal edges: contrarias (solid) and subcontrarias (dotted). */

	.hline {
		position: absolute;
		inset-inline: 0;
		top: 50%;
		border-top: 1px solid currentColor;
	}

	.active .hline {
		border-top-width: 2px;
	}

	.subcontrary .hline {
		border-top: 2px dotted currentColor;
	}

	.subcontrary.active .hline {
		border-top-width: 3px;
	}

	/* Vertical edges: subalternas, with the arrow pointing down. */

	.vline {
		position: absolute;
		inset-block: 0;
		left: 50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform: translateX(-50%);
	}

	.stem {
		flex: 1;
		border-left: 1px solid currentColor;
	}

	.active .stem {
		border-left-width: 2px;
	}

	.head {
		flex: none;
		fill: currentColor;
	}

	.active .head {
		width: 11px;
		height: 10px;
	}

	/* Diagonals: contradictorias, dashed, from corner to corner of the centre cell. */

	.diagonals {
		position: absolute;
		/* Meet the cards just inside their rounded corners. */
		inset: 3px;
		width: calc(100% - 6px);
		height: calc(100% - 6px);
		max-width: none;
		overflow: visible;
	}

	.diagonals line {
		stroke: var(--rule-strong);
		stroke-width: 1;
		stroke-dasharray: 6 4;
	}

	.diagonals line.active {
		stroke: var(--accent);
		stroke-width: 2;
	}

	/* Labels sit on their line, on the paper, so the line seems to pass behind. */

	.label {
		position: relative;
		z-index: 1;
		margin: 0;
		padding: 0 var(--space-1);
		border: 0;
		border-radius: var(--radius-sm);
		background: var(--paper);
		font-family: var(--font-sans);
		font-size: var(--text-xs);
		line-height: var(--leading-tight);
		letter-spacing: 0.01em;
		white-space: nowrap;
		color: var(--ink-soft);
	}

	.label.active {
		color: var(--accent);
		font-weight: 600;
	}

	button.label {
		cursor: pointer;
		text-decoration: underline;
		text-decoration-color: var(--rule-strong);
		text-underline-offset: 0.2em;
	}

	/* Enlarge the tap area without moving the word. */
	button.label::after {
		content: '';
		position: absolute;
		inset: calc(var(--space-2) * -1);
	}

	.label.left,
	.label.right {
		writing-mode: vertical-rl;
		padding: var(--space-1) 0;
	}

	.label.left {
		transform: rotate(180deg);
	}

	@media (max-width: 22.4rem) {
		.square {
			--gap-x: 5.25rem;
			--gap-y: 7rem;
		}

		.label {
			padding-inline: 0.125rem;
			font-size: calc(var(--text-xs) * 0.92);
		}

		.label.left,
		.label.right {
			padding: 0.125rem 0;
		}
	}
</style>
