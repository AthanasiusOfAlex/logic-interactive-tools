<script lang="ts">
	import { es } from '#lib/content/es.js';
</script>

<footer>
	<div class="inner">
		<p>{es.footer.note}</p>
	</div>
</footer>

<style>
	footer {
		border-top: 1px solid var(--rule);
	}

	.inner {
		max-width: var(--page);
		margin-inline: auto;
		padding: var(--space-5) var(--gutter);
	}

	p {
		font-size: var(--text-xs);
		color: var(--ink-faint);
	}
</style>
