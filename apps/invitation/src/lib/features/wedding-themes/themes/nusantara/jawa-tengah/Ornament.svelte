<script lang="ts">
	import { KAYON } from './kayon.js';
	// Small gunungan with lung-lungan (scrolling vines) on either side.
	const uid = $props.id();
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f3d991" />
			<stop offset="1" stop-color="#a87632" />
		</linearGradient>
	</defs>
	<g fill="none" stroke={`url(#${uid}-gold)`} stroke-width="1.6" stroke-linecap="round">
		<path d="M4 48 L62 48" />
		<path d="M178 48 L236 48" />
		<path d="M66 48 C76 30 92 32 92 44 C92 54 80 54 80 46" />
		<path d="M174 48 C164 30 148 32 148 44 C148 54 160 54 160 46" />
		<path d="M70 52 C82 64 96 60 100 52" />
		<path d="M170 52 C158 64 144 60 140 52" />
	</g>
	<g fill={`url(#${uid}-gold)`}>
		<path d="M66 48 c-4 -8 -12 -8 -14 -4 c6 0 10 2 14 4 Z" />
		<path d="M174 48 c4 -8 12 -8 14 -4 c-6 0 -10 2 -14 4 Z" />
		<circle cx="4" cy="48" r="2.4" />
		<circle cx="236" cy="48" r="2.4" />
		<circle cx="34" cy="48" r="1.6" />
		<circle cx="206" cy="48" r="1.6" />
	</g>
	<g transform="translate(120 76) scale(0.14)">
		<path d={KAYON} fill={`url(#${uid}-gold)`} />
		<path d={KAYON} transform="translate(0 -40) scale(0.8)" fill="#7a2416" />
		<path
			d="M0 -60 L0 -400 M0 -180 C40 -210 80 -200 90 -240 M0 -180 C-40 -210 -80 -200 -90 -240 M0 -270 C30 -300 60 -290 66 -320 M0 -270 C-30 -300 -60 -290 -66 -320"
			fill="none"
			stroke="#f3d991"
			stroke-width="14"
			stroke-linecap="round"
		/>
		<path d="M-50 -24 L-50 -110 L0 -150 L50 -110 L50 -24 Z" fill="#f3d991" />
	</g>
</svg>
