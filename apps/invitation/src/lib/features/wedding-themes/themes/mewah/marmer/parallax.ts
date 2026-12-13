import type { Attachment } from 'svelte/attachments';

/**
 * Slow, cinematic parallax. Every descendant `[data-depth="0.1"]` is translated vertically by
 * `(distance of its PARENT's centre from the viewport centre) × depth`. Measuring the parent avoids feedback
 * loops; only elements near the viewport are updated, inside one rAF per scroll burst (passive listeners).
 * Disabled entirely for `prefers-reduced-motion`.
 */
export const parallax: Attachment<HTMLElement> = (root) => {
	const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
	const visible = new Set<HTMLElement>();
	let frame = 0;

	const update = () => {
		frame = 0;
		if (motion.matches) return;
		const middle = window.innerHeight / 2;
		for (const element of visible) {
			const anchor = element.parentElement;
			if (!anchor) continue;
			const depth = Number(element.dataset.depth) || 0;
			const rect = anchor.getBoundingClientRect();
			const offset = (rect.top + rect.height / 2 - middle) * depth;
			element.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
		}
	};
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(update);
	};
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const target = entry.target as HTMLElement;
				if (entry.isIntersecting) visible.add(target);
				else visible.delete(target);
			}
			schedule();
		},
		{ rootMargin: '25% 0px' }
	);
	const watch = () =>
		root.querySelectorAll<HTMLElement>('[data-depth]').forEach((element) => {
			if (element.dataset.depthWatch) return;
			element.dataset.depthWatch = '1';
			observer.observe(element);
		});
	const reset = () => {
		if (!motion.matches) return schedule();
		root.querySelectorAll<HTMLElement>('[data-depth]').forEach((element) => {
			element.style.transform = '';
		});
	};

	watch();
	const mutations = new MutationObserver(watch);
	mutations.observe(root, { childList: true, subtree: true });
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule, { passive: true });
	motion.addEventListener('change', reset);
	return () => {
		cancelAnimationFrame(frame);
		mutations.disconnect();
		observer.disconnect();
		window.removeEventListener('scroll', schedule);
		window.removeEventListener('resize', schedule);
		motion.removeEventListener('change', reset);
	};
};
