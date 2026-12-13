<script lang="ts">
	/** Museum wall-text heading: roman numeral, English eyebrow, carved Indonesian h2, gold inlay. */
	let {
		id,
		numeral,
		eyebrow,
		title,
		dark = false,
		align = 'center'
	}: {
		id: string;
		numeral: string;
		eyebrow: string;
		title: string;
		dark?: boolean;
		align?: 'center' | 'start';
	} = $props();
</script>

<header class="mh" class:is-dark={dark} class:is-start={align === 'start'} data-reveal>
	<p class="mh-numeral" aria-hidden="true"><span>{numeral}</span></p>
	<p class="mh-eyebrow mx-eyebrow">{eyebrow}</p>
	<h2 {id} class="mh-title" class:mx-carve={!dark} class:mx-carve-light={dark}>{title}</h2>
	<span class="mh-inlay mx-inlay" aria-hidden="true"></span>
</header>

<style>
	.mh {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 0.85rem;
		margin: 0 auto clamp(3rem, 7vw, 5.5rem);
		max-width: 46rem;
	}
	.mh.is-start {
		justify-items: start;
		text-align: left;
		margin-inline: 0;
	}
	.mh-numeral {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0;
		font-family: var(--mx-display);
		font-size: 0.95rem;
		letter-spacing: 0.2em;
		color: var(--mx-gold-ink);
	}
	.mh-numeral::before,
	.mh-numeral::after {
		content: '';
		width: clamp(2.2rem, 6vw, 3.6rem);
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--mx-gold));
	}
	.mh-numeral::after {
		transform: scaleX(-1);
	}
	.is-start .mh-numeral::before {
		display: none;
	}
	.mh-numeral span {
		padding-left: 0.2em;
	}
	.mh-eyebrow {
		margin: 0;
		color: var(--mx-muted);
	}
	.mh-title {
		margin: 0.1rem 0 0;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(2.1rem, 8.4vw, 4.4rem);
		line-height: 1.04;
		letter-spacing: 0.05em;
		text-wrap: balance;
	}
	.mh-inlay {
		margin-top: 0.4rem;
	}
	.is-dark .mh-numeral {
		color: #c9ad78;
	}
	.is-dark .mh-eyebrow {
		color: #b3ac9f;
	}
</style>
