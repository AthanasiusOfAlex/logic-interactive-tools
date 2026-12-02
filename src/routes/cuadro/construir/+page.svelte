<script lang="ts">
	import { es, cuadroModes } from '#lib/content/es.js';
	import Placeholder from '#lib/components/Placeholder.svelte';

	const mode = cuadroModes.find((m) => m.id === 'construir')!;
</script>

<svelte:head>
	<title>{mode.title} · {es.app.name}</title>
</svelte:head>

<Placeholder eyebrow={es.cuadro.heading} title={mode.title} />
