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
	 */
	import type { Snippet } from 'svelte';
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
</script>

<div class="syllogism" class:board={size === 'board'} class:tagged>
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
</style>
