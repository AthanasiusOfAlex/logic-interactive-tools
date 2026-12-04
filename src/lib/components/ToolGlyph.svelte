<script lang="ts">
	import type { ToolId } from '#lib/content/types.js';

	let { tool }: { tool: ToolId } = $props();
</script>

<svg
	viewBox="0 0 48 48"
	width="48"
	height="48"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	{#if tool === 'cuadro'}
		<rect x="9" y="9" width="30" height="30" />
		<path d="M9 9 L39 39 M39 9 L9 39" />
		<g fill="currentColor" stroke="none">
			<circle cx="9" cy="9" r="2.5" />
			<circle cx="39" cy="9" r="2.5" />
			<circle cx="9" cy="39" r="2.5" />
			<circle cx="39" cy="39" r="2.5" />
		</g>
	{:else if tool === 'reduccion'}
		<path d="M5 15 H17 M5 33 H17" />
		<path d="M21 24 H31 M27 20 L31 24 L27 28" />
		<path d="M35 24 H45" />
	{:else}
		<path d="M10 11 H38 M10 19 H38" />
		<path d="M6 26 H42" />
		<g fill="currentColor" stroke="none">
			<circle cx="10" cy="37" r="1.6" />
			<circle cx="16" cy="37" r="1.6" />
			<circle cx="13" cy="42" r="1.6" />
		</g>
		<path d="M22 39.5 H38" />
	{/if}
</svg>
