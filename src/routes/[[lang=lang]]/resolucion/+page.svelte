<script lang="ts">
	import { es, resolucionModes, type ModeText } from '#lib/content/es.js';
	import ToolHub from '#lib/components/ToolHub.svelte';

	/** «El algoritmo» is a page to consult: it keeps no stats. */
	const exercises = resolucionModes.filter(
		(m): m is ModeText<'guiada' | 'resolver'> => m.id !== 'algoritmo'
	);
</script>

<svelte:head>
	<title>{es.resolucion.heading} · {es.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={es.resolucion.eyebrow}
	heading={es.resolucion.heading}
	intro={es.resolucion.intro}
	modesHeading={es.resolucion.modesHeading}
	modes={resolucionModes}
	{exercises}
/>
