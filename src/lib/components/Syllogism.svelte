<script lang="ts">
	/**
	 * The container of the rows of a syllogism. It sets the serif and the
	 * columns (`--role-w`, `--pad`) that its rows read.
	 *  - `text`: the printed look of the original syllogism;
	 *  - `board`: the working copy, larger from 54rem, with padded tile rows and
	 *    the rule as a divider across the card.
	 * `tagged` (ad absurdum): the rows carry tags on a second line, so the rule
	 * gets room above and below; at board size the rows are then set as text
	 * rather than as tiles.
	 *
	 * With the nouns of a lexicon the container is the grid of the columns
	 * (role, quantifier, subject, copula, predicate, and a filler), and each
	 * row is a subgrid of it, so that the middle term can be read down a
	 * column. When even with the nouns wrapped the columns do not fit, it sets
	 * `data-flow`, and the rows write their proposition as a sentence.
	 */
	import type { Snippet } from 'svelte';
	import { lexicon } from './lexicon.js';
	import { setSyllogismLayout, type SyllogismSize } from './syllogism-layout.js';

	let {
		size = 'text',
		tagged = false,
		children
	}: { size?: SyllogismSize; tagged?: boolean; children: Snippet } = $props();

	setSyllogismLayout({
		get size() {
			return size;
		},
		get tagged() {
			return tagged;
		}
	});

	const lex = lexicon();
	const concrete = $derived(lex.current !== null);

	let element: HTMLDivElement | undefined = $state();

	/*
	 * Whether the columns fit is measured, not guessed: the rows are set in
	 * columns, and if the grid is wider than the box they flow. This runs in a
	 * resize or mutation callback, before the page is painted.
	 */
	$effect(() => {
		const el = element;
		if (!concrete || !el) return;
		const fit = () => {
			delete el.dataset.flow;
			if (el.scrollWidth > el.clientWidth + 1) el.dataset.flow = '';
		};
		let width = -1;
		const resized = new ResizeObserver((entries) => {
			const w = entries[0].contentRect.width;
			if (w === width) return;
			width = w;
			fit();
		});
		resized.observe(el);
		const changed = new MutationObserver(fit);
		changed.observe(el, { childList: true, subtree: true, characterData: true });
		void document.fonts?.ready.then(fit);
		return () => {
			resized.disconnect();
			changed.disconnect();
			delete el.dataset.flow;
		};
	});
</script>

<div
	bind:this={element}
	class="syllogism"
	class:board={size === 'board'}
	class:tagged
	class:concrete
>
	{@render children()}
</div>

<style>
	.syllogism {
		--role-w: 3.25rem;
		--pad: 0px;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-snug);
	}

	.board {
		--pad: var(--space-2);
		gap: var(--space-2);
	}

	@media (min-width: 54rem) {
		.board {
			--role-w: 3.75rem;
			--pad: var(--space-3);
			font-size: 1.625rem;
		}
	}

	.board.tagged {
		--pad: 0px;
	}

	/* ----- with nouns: the grid of the columns ----- */

	.concrete {
		display: grid;
		grid-template-columns: var(--role-w) auto auto auto auto minmax(0, 1fr);
		column-gap: 0.3em;
		row-gap: var(--space-1);
	}

	.concrete > :global(*) {
		grid-column: 1 / -1;
	}

	.concrete.board {
		row-gap: var(--space-2);
	}

	/*
	 * Side by side, the original and the board were sized for letters. Words
	 * need less: at this size the longest sentences of the bank sit on one line
	 * in the working card once the page is at its full width, and most do in
	 * the narrower original; the others flow.
	 */
	@media (min-width: 54rem) {
		.concrete,
		.concrete.board {
			font-size: 1.0625rem;
		}
	}
</style>
