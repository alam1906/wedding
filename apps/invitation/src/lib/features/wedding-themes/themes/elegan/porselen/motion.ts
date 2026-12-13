import type { Attachment } from 'svelte/attachments';

/**
 * Soft pointer parallax: writes `--px` / `--py` (−0.5…0.5) on the element, throttled with rAF. Fine pointers
 * only and never with reduced motion; the plate reads them to tilt and to shift its glaze highlight.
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

/** Length of the longest line once a name is balanced over at most two lines. */
function longestLine(name: string) {
	const words = name.trim().split(/\s+/);
	if (name.length <= 13 || words.length < 2) return name.length;
	let best = name.length;
	for (let i = 1; i < words.length; i++) {
		const a = words.slice(0, i).join(' ').length;
		const b = words.slice(i).join(' ').length;
		best = Math.min(best, Math.max(a, b));
	}
	return best;
}

/**
 * Font size (in container-inline units of the plate) that keeps both names inside the plate's well, and
 * whether they will break onto two lines. Short names are large; long names shrink and balance.
 */
export function plateNames(...names: string[]) {
	const longest = Math.max(...names.map(longestLine), 1);
	const twoLines = names.some((name) => name.length > 13 && name.trim().includes(' '));
	const size = Math.min(twoLines ? 6.8 : 11.5, 44 / (longest * 0.5));
	return { size: Math.max(4.2, size).toFixed(2), twoLines };
}
