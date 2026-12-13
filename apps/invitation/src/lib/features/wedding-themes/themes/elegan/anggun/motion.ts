import type { Attachment } from 'svelte/attachments';

/**
 * Soft pointer parallax for layered paper: writes `--px` / `--py` (−0.5…0.5) on the element, throttled with rAF.
 * Pointer devices only, never with reduced motion; layers read the variables through the `translate` property.
 */
export const pointerParallax: Attachment<HTMLElement> = (node) => {
	const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	if (!fine.matches || reduce.matches) return;
	let frame = 0;
	let x = 0;
	let y = 0;
	const apply = () => {
		frame = 0;
		node.style.setProperty('--px', x.toFixed(3));
		node.style.setProperty('--py', y.toFixed(3));
	};
	const move = (event: PointerEvent) => {
		x = event.clientX / window.innerWidth - 0.5;
		y = event.clientY / window.innerHeight - 0.5;
		if (!frame) frame = window.requestAnimationFrame(apply);
	};
	window.addEventListener('pointermove', move, { passive: true });
	return () => {
		window.removeEventListener('pointermove', move);
		if (frame) window.cancelAnimationFrame(frame);
	};
};

/** Script names shrink gently as they get longer so "Muhammad Rizky Pratama Wijaya" still sits gracefully. */
export function nameScale(...names: string[]) {
	const longest = Math.max(...names.map((name) => name.length), 1);
	return Math.min(1, Math.pow(10 / longest, 0.5)).toFixed(3);
}
