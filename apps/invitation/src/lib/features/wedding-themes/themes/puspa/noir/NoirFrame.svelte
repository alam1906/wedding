<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		size?: 'sm' | 'md' | 'lg';
		ornate?: boolean;
		class?: string;
		children: Snippet;
	};

	let { size = 'md', ornate = true, class: className = '', children }: Props = $props();
	const uid = $props.id();
	const corners = ['tl', 'tr', 'bl', 'br'] as const;
</script>

<div class={['nf', `nf-${size}`, className]}>
	<div class="nf-sight">{@render children()}</div>
	{#if ornate}
		{#each corners as corner (corner)}
			<svg class="nf-orn nf-{corner}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
				{#if corner === 'tl'}
					<defs>
						<linearGradient id="{uid}-g" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stop-color="#fbe7b0" />
							<stop offset="0.45" stop-color="#c99a4b" />
							<stop offset="0.7" stop-color="#f0d08a" />
							<stop offset="1" stop-color="#7a5622" />
						</linearGradient>
					</defs>
				{/if}
				<g fill="url(#{uid}-g)" stroke="#3a2709" stroke-width="0.6" stroke-linejoin="round">
					<!-- corner shell -->
					<path
						d="M3 3C16 3 25 8 28 18C20 14 14 14 9 18C13 13 13 8 3 3ZM3 3C3 16 8 25 18 28C14 20 14 14 18 9C13 13 8 13 3 3Z"
					/>
					<path d="M7 7C15 9 21 15 23 23C17 21 11 17 7 7Z" />
					<!-- scrolls along both edges -->
					<path
						d="M22 6C30 2 38 9 46 6C52 4 58 6 59 10C60 14 55 15 54 12C53 10 55 9 56 10C55 7 50 8 46 10C38 14 30 10 22 9Z"
					/>
					<path
						d="M6 22C2 30 9 38 6 46C4 52 6 58 10 59C14 60 15 55 12 54C10 53 9 55 10 56C7 55 8 50 10 46C14 38 10 30 9 22Z"
					/>
					<circle cx="14.5" cy="14.5" r="3.2" />
					<circle cx="33" cy="6.4" r="1.3" />
					<circle cx="6.4" cy="33" r="1.3" />
				</g>
				<circle cx="14.5" cy="14.5" r="1.1" fill="#3a2709" />
			</svg>
		{/each}
	{/if}
</div>

<style>
	.nf {
		--fw: 14px;
		--orn: 58px;
		position: relative;
		padding: var(--fw);
		background:
			repeating-linear-gradient(
				45deg,
				rgb(70 46 12 / 0) 0 3px,
				rgb(70 46 12 / 0.16) 3px 4px,
				rgb(70 46 12 / 0) 4px 7px
			),
			linear-gradient(
				135deg,
				#7a5521 0%,
				#f3d996 14%,
				#a87c34 28%,
				#e8c77c 44%,
				#8a6428 58%,
				#f0d48e 74%,
				#9a7230 88%,
				#5e4116 100%
			);
		box-shadow:
			inset 1px 1px 0 rgb(255 240 200 / 0.75),
			inset -1px -1px 0 rgb(40 25 5 / 0.85),
			0 0 0 1px rgb(12 8 4 / 0.8),
			0 30px 60px -20px rgb(0 0 0 / 0.95),
			0 14px 28px -10px rgb(0 0 0 / 0.7);
	}
	.nf::before,
	.nf::after {
		content: '';
		position: absolute;
		pointer-events: none;
	}
	/* the cove: a recessed line half-way across the moulding */
	.nf::before {
		inset: calc(var(--fw) * 0.3);
		border: 1px solid rgb(58 38 10 / 0.7);
		box-shadow:
			0 0 0 1px rgb(255 234 176 / 0.35),
			inset 0 0 0 1px rgb(255 234 176 / 0.25);
	}
	/* pearl beading towards the sight edge */
	.nf::after {
		inset: calc(var(--fw) * 0.64);
		border: 2px dotted rgb(255 236 186 / 0.75);
		filter: drop-shadow(0 1px 0 rgb(40 25 5 / 0.8));
	}
	.nf-sight {
		position: relative;
		z-index: 1;
		height: 100%;
		overflow: hidden;
		background: #0d0907;
		box-shadow:
			0 0 0 1px #2b1d08,
			0 0 0 3px #d9b66c,
			0 0 0 4px #4a3412;
	}
	.nf-sight::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		box-shadow:
			inset 0 0 calc(var(--fw) * 1.8) rgb(0 0 0 / 0.65),
			inset 0 3px 6px rgb(0 0 0 / 0.7);
	}
	.nf-orn {
		position: absolute;
		z-index: 2;
		width: var(--orn);
		height: var(--orn);
		pointer-events: none;
		filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.55));
	}
	.nf-tl {
		top: calc(var(--fw) * -0.45);
		left: calc(var(--fw) * -0.45);
	}
	.nf-tr {
		top: calc(var(--fw) * -0.45);
		right: calc(var(--fw) * -0.45);
		transform: scaleX(-1);
	}
	.nf-bl {
		bottom: calc(var(--fw) * -0.45);
		left: calc(var(--fw) * -0.45);
		transform: scaleY(-1);
	}
	.nf-br {
		right: calc(var(--fw) * -0.45);
		bottom: calc(var(--fw) * -0.45);
		transform: scale(-1, -1);
	}
	.nf-sm {
		--fw: 7px;
		--orn: 30px;
	}
	.nf-sm::after {
		border-width: 1px;
	}
	.nf-md {
		--fw: clamp(10px, 1.6vw, 14px);
		--orn: clamp(44px, 6vw, 58px);
	}
	.nf-lg {
		--fw: clamp(13px, 2.2vw, 22px);
		--orn: clamp(54px, 8vw, 84px);
	}
</style>
