<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import ToolHub from '#lib/components/ToolHub.svelte';
	import type { ModeText } from '#lib/content/types.js';

	const { shell } = useContent();

	/** «Los modos» is a page to consult: it keeps no stats. */
	const exercises = shell.reduccionModes.filter(
		(m): m is ModeText<'directa' | 'absurdum'> => m.id !== 'modos'
	);
</script>

<svelte:head>
	<title>{shell.reduccion.heading} · {shell.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={shell.reduccion.eyebrow}
	heading={shell.reduccion.heading}
	intro={shell.reduccion.intro}
	modesHeading={shell.reduccion.modesHeading}
	modes={shell.reduccionModes}
	{exercises}
/>
