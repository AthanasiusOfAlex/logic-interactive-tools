<script lang="ts">
	import { useContent } from '#lib/content/context.js';

	const { shell } = useContent();
</script>

<footer>
	<div class="inner">
		<p>{shell.footer.note}</p>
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
