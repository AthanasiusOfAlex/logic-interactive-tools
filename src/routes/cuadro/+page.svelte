<script lang="ts">
	import { es, cuadroModes, type ModeText } from '#lib/content/es.js';
	import ToolHub from '#lib/components/ToolHub.svelte';

	/** «Explorar el cuadro» is not an exercise: it keeps no stats. */
	const exercises = cuadroModes.filter(
		(m): m is ModeText<'construir' | 'inferir'> => m.id !== 'explorar'
	);
</script>

<svelte:head>
	<title>{es.cuadro.heading} · {es.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={es.cuadro.eyebrow}
	heading={es.cuadro.heading}
	intro={es.cuadro.intro}
	modesHeading={es.cuadro.modesHeading}
	modes={cuadroModes}
	{exercises}
/>
