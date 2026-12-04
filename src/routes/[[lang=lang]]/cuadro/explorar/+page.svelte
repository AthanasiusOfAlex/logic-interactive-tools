<script lang="ts">
	import { useContent } from '#lib/content/context.js';
	import { othersOf, type Species } from '#lib/logic/proposition.js';
	import { partsOf } from '#lib/logic/render.js';
	import {
		EDGES,
		MATERIAS,
		truthInMateria,
		type Materia,
		type Relation
	} from '#lib/logic/square.js';
	import Square from '#lib/components/Square.svelte';
	import SquareCorner from '#lib/components/SquareCorner.svelte';
	import Proposition from '#lib/components/Proposition.svelte';
	import TruthBadge from '#lib/components/TruthBadge.svelte';
	import ExerciseHeader from '#lib/components/ExerciseHeader.svelte';
	import EulerDiagram from '#lib/components/EulerDiagram.svelte';
	import TermText from '#lib/components/TermText.svelte';

	const { shell, cuadro } = useContent();

	const mode = shell.cuadroModes.find((m) => m.id === 'explorar')!;
	const quotes = cuadro.ui.quotes;
	const materiaLabelId = 'explorar-materia';

	/** One thing at a time is selected: a relation or a species. */
	type Selection = { kind: 'relation'; relation: Relation } | { kind: 'species'; species: Species };

	let selection = $state<Selection | null>(null);
	let materia = $state<Materia | null>(null);

	const selectedSpecies = $derived(selection?.kind === 'species' ? selection.species : null);
	const selectedRelation = $derived(selection?.kind === 'relation' ? selection.relation : null);

	function selectSpecies(s: Species) {
		selection = selectedSpecies === s ? null : { kind: 'species', species: s };
	}

	function selectRelation(relation: Relation) {
		selection = selectedRelation === relation ? null : { kind: 'relation', relation };
	}

	const activeEdges = $derived.by((): (readonly [Species, Species])[] => {
		if (selectedRelation) {
			return EDGES.filter((e) => e.relation === selectedRelation).map((e) => [e.a, e.b] as const);
		}
		if (selectedSpecies) {
			const s = selectedSpecies;
			return EDGES.filter((e) => e.a === s || e.b === s).map((e) => [e.a, e.b] as const);
		}
		return [];
	});

	const materiaChoices: readonly { value: Materia | null; text: string }[] = [
		{ value: null, text: cuadro.explore.noMateria },
		...MATERIAS.map((m) => ({ value: m, text: cuadro.explore.materiaOptions[m] }))
	];
</script>

<svelte:head>
	<title>{mode.title} · {shell.app.name}</title>
</svelte:head>

<div class="page">
	<ExerciseHeader title={cuadro.explore.heading} instructions={cuadro.explore.intro} />

	<div class="materia">
		<span class="eyebrow" id={materiaLabelId}>{cuadro.explore.materiaLabel}</span>
		<div class="segmented" role="group" aria-labelledby={materiaLabelId}>
			{#each materiaChoices as choice (choice.value ?? 'none')}
				<button
					type="button"
					aria-pressed={materia === choice.value}
					onclick={() => (materia = choice.value)}
				>
					{choice.text}
				</button>
			{/each}
		</div>
	</div>

	<Square
		{activeEdges}
		onedge={(e: { relation: Relation }) => selectRelation(e.relation)}
		pressed={selectedRelation}
	>
		{#snippet corner(s: Species)}
			<SquareCorner
				species={s}
				tone={selectedSpecies === s ? 'selected' : 'plain'}
				label={cuadro.ui.corner(s)}
				onclick={() => selectSpecies(s)}
			>
				<Proposition parts={partsOf(s, null)} terms={null} size="corner" />
				{#snippet footer()}
					<span class="slot">
						{#if materia}<TruthBadge value={truthInMateria(materia, s)} />{/if}
					</span>
				{/snippet}
			</SquareCorner>
		{/snippet}
	</Square>

	{#if materia}
		<section class="materia-note">
			<p>{cuadro.materia[materia].description}</p>
			<p class="example">
				<span class="eyebrow">{cuadro.explore.exampleLabel}</span>
				<span class="example-pair">{cuadro.materia[materia].example}</span>
			</p>
		</section>
	{/if}

	<section class="detail" aria-live="polite">
		{#if selectedRelation}
			{@const r = cuadro.relations[selectedRelation]}
			<h2><span class="cap">{r.plural}</span></h2>
			<p class="pairs">{r.pairs}</p>
			<p class="definition">{r.definition}</p>
			<ul class="rules">
				{#each r.rules as rule (rule)}
					<li>{rule}</li>
				{/each}
			</ul>
			{#if 'note' in r && r.note}
				<p class="quiet">{r.note}</p>
			{/if}
		{:else if selectedSpecies}
			{@const s = selectedSpecies}
			<h2 class="species-heading">
				<span class="badge" aria-hidden="true">{s}</span>
				<span class="cap">{cuadro.species[s].name}</span>
			</h2>
			<p class="form">
				{quotes.open}<Proposition parts={partsOf(s, null)} terms={null} />{quotes.close}
			</p>
			<div class="euler">
				<figure>
					<EulerDiagram species={s} />
					<figcaption><TermText text={cuadro.explore.eulerShading} /></figcaption>
				</figure>
				<div class="reading">
					<p><TermText text={cuadro.explore.euler[s]} /></p>
					<ul class="relations">
						{#each othersOf(s) as other (other)}
							<li>{cuadro.explore.relationLine(other, s)}</li>
						{/each}
					</ul>
				</div>
			</div>
		{:else}
			<p class="prompt">{cuadro.explore.prompt}</p>
		{/if}
	</section>

	<details>
		<summary>{cuadro.explore.existentialImportTitle}</summary>
		<p><TermText text={cuadro.explore.existentialImport} /></p>
	</details>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		max-width: 44rem;
		margin-inline: auto;
	}

	/* Materia selector */

	.materia {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.segmented {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
		gap: 3px;
		padding: 3px;
		border: 1px solid var(--rule-strong);
		border-radius: calc(var(--tap) / 2 + 3px);
		background: var(--surface);
	}

	.segmented button {
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--ink-soft);
		font-size: var(--text-sm);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}

	.segmented button[aria-pressed='true'] {
		background: var(--accent-soft);
		color: var(--accent-strong);
	}

	.segmented button:focus-visible {
		border-radius: var(--radius-pill);
	}

	/* Corner footers keep their height with or without a badge. */
	.slot {
		display: flex;
		align-items: center;
		min-height: 1.5rem;
	}

	/* Materia description */

	.materia-note {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding-left: var(--space-4);
		border-left: 2px solid var(--rule-strong);
		color: var(--ink-soft);
	}

	.example {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-2);
	}

	.example-pair {
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		color: var(--ink);
	}

	/* Detail panel */

	.detail {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding: var(--space-5);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
		/* Room for the prompt and most of a relation, to limit jumps. */
		min-height: 9rem;
	}

	.cap {
		display: inline-block;
	}

	.cap::first-letter {
		text-transform: uppercase;
	}

	.pairs {
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		color: var(--ink-soft);
	}

	.rules,
	.relations {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		margin: 0;
		padding-left: var(--space-5);
	}

	.rules li::marker,
	.relations li::marker {
		color: var(--ink-faint);
	}

	.quiet,
	.prompt {
		color: var(--ink-soft);
	}

	.quiet {
		font-size: var(--text-sm);
	}

	.species-heading {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.badge {
		display: inline-grid;
		place-items: center;
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius-sm);
		background: var(--paper);
		color: var(--accent);
		font-family: var(--font-serif);
		font-weight: 500;
		line-height: 1;
	}

	.form {
		font-family: var(--font-serif);
		font-size: var(--text-proposition);
	}

	.euler {
		display: grid;
		gap: var(--space-5);
		align-items: center;
	}

	figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
	}

	figcaption {
		max-width: 16rem;
		font-size: var(--text-xs);
		color: var(--ink-faint);
		text-align: center;
	}

	.reading {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	@media (min-width: 40rem) {
		.euler {
			grid-template-columns: 15rem 1fr;
		}
	}

	@media (max-width: 30rem) {
		.detail {
			padding: var(--space-4);
		}
	}

	/* Existential import */

	details {
		border-top: 1px solid var(--rule);
		padding-top: var(--space-3);
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap);
		font-family: var(--font-serif);
		font-size: var(--text-lg);
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::before {
		content: '›';
		display: inline-block;
		width: 1em;
		color: var(--accent);
		font-family: var(--font-sans);
		transition: transform var(--fast) var(--ease);
	}

	details[open] summary::before {
		transform: rotate(90deg);
	}

	details p {
		max-width: var(--measure);
		padding-bottom: var(--space-3);
		color: var(--ink-soft);
	}
</style>
