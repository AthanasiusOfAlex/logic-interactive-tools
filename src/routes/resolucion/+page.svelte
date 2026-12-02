<script lang="ts">
	import { es, tools } from '#lib/content/es.js';
	import Placeholder from '#lib/components/Placeholder.svelte';

	const tool = tools.find((t) => t.id === 'resolucion')!;
</script>

<svelte:head>
	<title>{tool.title} · {es.app.name}</title>
</svelte:head>

<Placeholder eyebrow={tool.unit} title={tool.title} />
