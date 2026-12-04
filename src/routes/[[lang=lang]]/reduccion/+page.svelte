<script lang="ts">
	import { es, reduccionModes, type ModeText } from '#lib/content/es.js';
	import ToolHub from '#lib/components/ToolHub.svelte';

	/** «Los modos» is a page to consult: it keeps no stats. */
	const exercises = reduccionModes.filter(
		(m): m is ModeText<'directa' | 'absurdum'> => m.id !== 'modos'
	);
</script>

<svelte:head>
	<title>{es.reduccion.heading} · {es.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={es.reduccion.eyebrow}
	heading={es.reduccion.heading}
	intro={es.reduccion.intro}
	modesHeading={es.reduccion.modesHeading}
	modes={reduccionModes}
	{exercises}
/>
