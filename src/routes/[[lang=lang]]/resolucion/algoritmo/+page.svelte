<script lang="ts">
	/*
	 * «El algoritmo»: the four steps of the resolution of a syllogism, its four
	 * conditions, how a term is taken and what to watch, written with S, M and P;
	 * then an explorer of the sixty-four pairs of premises. A page to consult:
	 * nothing is recorded and nothing is drawn at random. No lexicon is set, so
	 * every component writes the terms as S, M and P in their colours.
	 */
	import { useContent } from '#lib/content/context.js';
	import { SPECIES, type Species } from '#lib/logic/proposition.js';
	import { CONDITIONS, pairById, pairId, resolvePair } from '#lib/logic/resolution.js';
	import { FIGURES, type Figure } from '#lib/logic/syllogism.js';
	import ConditionList from '#lib/components/ConditionList.svelte';
	import FeedbackLine from '#lib/components/FeedbackLine.svelte';
	import PageIntro from '#lib/components/PageIntro.svelte';
	import PremisesCard from '#lib/components/PremisesCard.svelte';
	import PieceChoice from '#lib/components/PieceChoice.svelte';
	import { settledConditions } from '#lib/components/resolution-view.js';
	import ResolutionSteps from '#lib/components/ResolutionSteps.svelte';
	import TermProse from '#lib/components/TermProse.svelte';

	const { resolucion, shell, silogismo } = useContent();
	const { algoritmo } = resolucion;
	const { conditions, taking, tips, explorer } = algoritmo;
	const labels = resolucion.shared.conditions.labels;
	const tool = shell.tools.find((t) => t.id === 'resolucion')!;

	/** The step under whose body the four conditions are set (the second, from 0). */
	const CONDITIONS_STEP = 1;

	const speciesOptions = SPECIES.map((s) => ({ value: s, text: s, label: explorer.species[s] }));
	const figureOptions = FIGURES.map((f) => ({
		value: String(f),
		text: silogismo.ordinals[f],
		label: silogismo.figureLabel(f)
	}));

	// The pair shown: Barbara at first.
	let major = $state<Species>('A');
	let minor = $state<Species>('A');
	let figure = $state<Figure>(1);

	const r = $derived(resolvePair(pairById(pairId(major, minor, figure))));

	function speciesOf(value: string): Species | undefined {
		return SPECIES.find((s) => s === value);
	}

	function figureOf(value: string): Figure | undefined {
		return FIGURES.find((f) => String(f) === value);
	}
</script>

<svelte:head>
	<title>{algoritmo.title} · {shell.app.name}</title>
</svelte:head>

<div class="page">
	<PageIntro
		back={{ route: 'resolucion', label: tool.short }}
		title={algoritmo.title}
		lead={algoritmo.lead}
	/>

	<!-- The four steps; the conditions under the second. -->
	<section class="reading" aria-labelledby="algoritmo-steps" data-part="steps">
		<h2 id="algoritmo-steps">{algoritmo.stepsHeading}</h2>
		<ol class="steps">
			{#each algoritmo.steps as step, i (i)}
				<li>
					<span class="n" aria-hidden="true">{i + 1}</span>
					<div class="step">
						<h3>{step.title}</h3>
						<p><TermProse text={step.body} /></p>

						{#if i === CONDITIONS_STEP}
							<div class="conditions" data-part="condition-rules">
								<h4 class="eyebrow">{conditions.heading}</h4>
								<ol>
									{#each CONDITIONS as id, j (id)}
										<li>
											<span class="n small" aria-hidden="true">{j + 1}</span>
											<div>
												<p class="label">{labels[id]}</p>
												<p class="explanation">
													<TermProse text={conditions.explanation[id]} />
												</p>
											</div>
										</li>
									{/each}
								</ol>
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<!-- How a term is taken. -->
	<section class="reading" aria-labelledby="algoritmo-taking" data-part="taking">
		<h2 id="algoritmo-taking">{taking.heading}</h2>
		<p class="text"><TermProse text={taking.intro} /></p>
		<table>
			<thead>
				<tr>
					<th scope="col">{taking.columns.place}</th>
					<th scope="col">{taking.columns.example}</th>
					<th scope="col">{taking.columns.taken}</th>
				</tr>
			</thead>
			<tbody>
				{#each taking.rows as row (row.place)}
					<tr>
						<th scope="row">{row.place}</th>
						<td class="example"><TermProse text={row.example} /></td>
						<td>{row.taken}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>

	<!-- What to watch. -->
	<section class="reading" aria-labelledby="algoritmo-tips" data-part="tips">
		<h2 id="algoritmo-tips">{tips.heading}</h2>
		<ul class="tips">
			{#each tips.items as item, i (i)}
				<li><p><TermProse text={item} /></p></li>
			{/each}
		</ul>
	</section>

	<!-- The explorer of the sixty-four pairs. -->
	<section class="explorer" aria-labelledby="algoritmo-explorer" data-part="explorer">
		<div class="reading">
			<h2 id="algoritmo-explorer">{explorer.heading}</h2>
			<p class="text"><TermProse text={explorer.intro} /></p>
		</div>

		<div class="choices">
			<PieceChoice
				label={explorer.major}
				options={speciesOptions}
				value={major}
				onchange={(v: string) => (major = speciesOf(v) ?? major)}
			/>
			<PieceChoice
				label={explorer.minor}
				options={speciesOptions}
				value={minor}
				onchange={(v: string) => (minor = speciesOf(v) ?? minor)}
			/>
			<PieceChoice
				label={explorer.figure}
				options={figureOptions}
				value={String(figure)}
				onchange={(v: string) => (figure = figureOf(v) ?? figure)}
			/>
		</div>

		<div class="board">
			<PremisesCard
				resolution={r}
				conclusion={r.conclusion}
				none={r.conclusion === null}
				named
				data-part="card"
			/>

			<div class="side">
				<FeedbackLine tone="info" text={resolucion.guidedClosing(r, null)} data-part="feedback" />
				<section class="panel" data-part="panel">
					<ResolutionSteps steps={resolucion.solutionSteps(r, null)} />
				</section>
			</div>

			<ConditionList resolution={r} states={settledConditions(r)} data-part="conditions" />
		</div>
	</section>
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		max-width: 58rem;
		margin-inline: auto;
	}

	/* ----- the reading sections: a calm column of running text ----- */

	.reading {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		max-width: 42rem;
	}

	.text {
		color: var(--ink-soft);
	}

	/* A small circled number, as in the Stepper and the list of conditions. */
	.n {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid currentColor;
		border-radius: 50%;
		color: var(--ink-soft);
		font-size: var(--text-xs);
		font-weight: 700;
	}

	.n.small {
		width: 1.375rem;
		height: 1.375rem;
		font-size: 0.75rem;
		font-weight: 600;
	}

	/* ----- the four steps ----- */

	.steps,
	.conditions ol,
	.tips {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.steps {
		gap: var(--space-6);
		margin-top: var(--space-2);
	}

	.steps > li {
		display: grid;
		grid-template-columns: 1.75rem minmax(0, 1fr);
		gap: var(--space-3);
		align-items: start;
	}

	.step {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		min-width: 0;
	}

	.step h3 {
		/* The title sits level with its number. */
		min-height: 1.75rem;
		display: flex;
		align-items: center;
	}

	/* The four conditions, under the body of the second step. */
	.conditions {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		margin-top: var(--space-3);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	h4 {
		margin: 0;
	}

	.conditions ol {
		gap: var(--space-3);
	}

	.conditions li {
		display: grid;
		grid-template-columns: 1.375rem minmax(0, 1fr);
		gap: var(--space-3);
		align-items: start;
	}

	.conditions li > div {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-width: 0;
	}

	.label {
		font-weight: 600;
		line-height: var(--leading-snug);
	}

	.explanation {
		font-size: var(--text-sm);
		color: var(--ink-soft);
	}

	@media (max-width: 30rem) {
		.conditions {
			padding: var(--space-3);
		}
	}

	/* ----- how a term is taken ----- */

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--text-sm);
	}

	th,
	td {
		padding: var(--space-2) var(--space-3);
		text-align: start;
		vertical-align: top;
		border-bottom: 1px solid var(--rule);
		overflow-wrap: break-word;
	}

	th:first-child,
	td:first-child {
		padding-inline-start: 0;
	}

	th:last-child,
	td:last-child {
		padding-inline-end: 0;
	}

	thead th {
		font-size: var(--text-xs);
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-faint);
		border-bottom-color: var(--rule-strong);
	}

	tbody th {
		font-weight: 600;
	}

	.example {
		font-family: var(--font-serif);
		font-size: var(--text-base);
		line-height: var(--leading-snug);
	}

	@media (max-width: 30rem) {
		th,
		td {
			padding-inline: var(--space-2);
		}
	}

	/* The narrowest phones: the Italian «un'affermativa» does not break. */
	@media (max-width: 22.5rem) {
		th,
		td {
			padding-inline: var(--space-1);
		}
	}

	/* ----- what to watch ----- */

	.tips {
		gap: var(--space-4);
	}

	.tips li {
		padding-left: var(--space-4);
		border-left: 2px solid var(--rule-strong);
	}

	/* ----- the explorer ----- */

	.explorer {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	/* The three choices side by side when there is room; stacked on a phone. */
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-4) var(--space-6);
	}

	/* As in the mock: the card, then the feedback and the panel, then the conditions. */
	.board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
	}

	/* The look of ResultPanel, without its buttons. */
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: var(--radius-lg);
	}

	@media (max-width: 30rem) {
		.panel {
			padding: var(--space-3);
		}
	}

	@media (min-width: 54rem) {
		.board {
			grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
			grid-template-areas:
				'card side'
				'list side';
			grid-template-rows: auto 1fr;
			column-gap: var(--space-6);
			align-items: start;
		}

		.board > :global([data-part='card']) {
			grid-area: card;
		}

		.side {
			grid-area: side;
		}

		.board > :global([data-part='conditions']) {
			grid-area: list;
		}
	}
</style>
