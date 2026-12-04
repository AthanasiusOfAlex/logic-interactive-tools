<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import ToolHub from '#lib/components/ToolHub.svelte';
	import type { ModeText } from '#lib/content/types.js';

	const { shell } = useContent();

	/** «El algoritmo» is a page to consult: it keeps no stats. */
	const exercises = shell.resolucionModes.filter(
		(m): m is ModeText<'guiada' | 'resolver'> => m.id !== 'algoritmo'
	);
</script>

<svelte:head>
	<title>{shell.resolucion.heading} · {shell.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={shell.resolucion.eyebrow}
	heading={shell.resolucion.heading}
	intro={shell.resolucion.intro}
	modesHeading={shell.resolucion.modesHeading}
	modes={shell.resolucionModes}
	{exercises}
/>
