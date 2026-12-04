<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import ToolHub from '#lib/components/ToolHub.svelte';
	import type { ModeText } from '#lib/content/types.js';

	const { shell } = useContent();

	/** «Explorar el cuadro» is not an exercise: it keeps no stats. */
	const exercises = shell.cuadroModes.filter(
		(m): m is ModeText<'construir' | 'inferir'> => m.id !== 'explorar'
	);
</script>

<svelte:head>
	<title>{shell.cuadro.heading} · {shell.app.name}</title>
</svelte:head>

<ToolHub
	eyebrow={shell.cuadro.eyebrow}
	heading={shell.cuadro.heading}
	intro={shell.cuadro.intro}
	modesHeading={shell.cuadro.modesHeading}
	modes={shell.cuadroModes}
	{exercises}
/>
