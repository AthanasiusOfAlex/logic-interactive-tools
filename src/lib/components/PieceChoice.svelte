<script lang="ts">
	let {
		label,
		options,
		value,
		onchange,
		disabled = false
	}: {
		label: string;
		/** `label`, when given, is what a screen reader hears in place of a short `text`. */
		options: readonly { value: string; text: string; label?: string }[];
		value: string | null;
		onchange: (value: string) => void;
		disabled?: boolean;
	} = $props();

	const labelId = $props.id();
	let chips: HTMLButtonElement[] = $state([]);

	const selectedIndex = $derived(options.findIndex((o) => o.value === value));
	/**
	 * The chip that takes part in the tab order (roving tabindex). It follows the
	 * value when that changes from outside, and arrow keys override it.
	 */
	let focusIndex = $derived(selectedIndex >= 0 ? selectedIndex : 0);

	function onkeydown(event: KeyboardEvent, index: number) {
		const last = options.length - 1;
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
		chips[next]?.focus();
	}
</script>

<div class="group">
	<span class="eyebrow" id={labelId}>{label}</span>
	<div class="chips" role="radiogroup" aria-labelledby={labelId}>
		{#each options as option, i (option.value)}
			<button
				bind:this={chips[i]}
				type="button"
				role="radio"
				class="chip"
				aria-checked={option.value === value}
				aria-label={option.label}
				tabindex={i === focusIndex ? 0 : -1}
				{disabled}
				onclick={() => {
					focusIndex = i;
					onchange(option.value);
				}}
				onkeydown={(event) => onkeydown(event, i)}
			>
				{option.text}
			</button>
		{/each}
	</div>
</div>

<style>
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: var(--tap);
		min-width: var(--tap);
		padding: 0 var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule-strong);
		border-radius: var(--radius-pill);
		color: var(--ink);
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
		line-height: var(--leading-tight);
		white-space: nowrap;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
		transition:
			border-color var(--fast) var(--ease),
			background-color var(--fast) var(--ease);
	}

	.chip:focus-visible {
		border-radius: var(--radius-pill);
	}

	@media (hover: hover) {
		.chip:hover:not(:disabled) {
			border-color: var(--accent);
		}
	}

	.chip[aria-checked='true'] {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.chip:disabled {
		cursor: default;
		color: var(--ink-faint);
	}
</style>
