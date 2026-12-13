import type { Attachment } from 'svelte/attachments';

const EVENT_TIME_ZONE = 'Asia/Jakarta';

/** "12.12.27" (or "12.12.2027" with `long`) in WIB, or '' when the date is missing/invalid. */
export function shortDate(value: string, long = false) {
	if (!value) return '';
	const date = new Date(value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) return '';
	const parts = new Intl.DateTimeFormat('en-GB', {
		timeZone: EVENT_TIME_ZONE,
		day: '2-digit',
		month: '2-digit',
		year: long ? 'numeric' : '2-digit'
	}).formatToParts(date);
	const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
	return `${get('day')}.${get('month')}.${get('year')}`;
}

/** Splits "Gedung Taman Laras, Bandung, Jawa Barat (lokasi contoh)" into a venue and a city line. */
export function splitAddress(address: string) {
	const parts = (address || '')
		.split(',')
		.map((part) => part.replace(/\(.*?\)/g, '').trim())
		.filter(Boolean);
	return { venue: parts[0] ?? '', city: parts[1] ?? '' };
}

/** Deterministic barcode bars for an SVG (x/width in viewBox units). */
export function barcode(seed: string, length = 64) {
	let hash = 2166136261;
	for (let index = 0; index < seed.length; index++) {
		hash ^= seed.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	const next = () => {
		hash ^= hash << 13;
		hash ^= hash >>> 17;
		hash ^= hash << 5;
		return (hash >>> 0) / 4294967296;
	};
	const bars: { x: number; width: number }[] = [];
	let x = 0;
	while (x < length) {
		const width = 0.6 + Math.floor(next() * 4) * 0.55;
		if (x + width > length) break;
		bars.push({ x, width });
		x += width + 0.6 + Math.floor(next() * 3) * 0.5;
	}
	return { bars, width: length };
}

/**
 * Fits the first child (an inline-block, `white-space: nowrap`) to the box width by writing `--fit` (px)
 * on the box. CSS decides the final size, e.g. `font-size: min(var(--fit), var(--fit-max))`, so a
 * height cap can still win.
 */
export const fitText: Attachment<HTMLElement> = (box) => {
	const inner = box.firstElementChild as HTMLElement | null;
	if (!inner) return;
	let frame = 0;
	const measure = () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const width = box.clientWidth;
			const natural = inner.offsetWidth;
			const current = parseFloat(getComputedStyle(inner).fontSize);
			if (!width || !natural || !current) return;
			const next = `${((current * width) / natural).toFixed(2)}px`;
			if (box.style.getPropertyValue('--fit') !== next) box.style.setProperty('--fit', next);
		});
	};
	const observer = new ResizeObserver(measure);
	observer.observe(box);
	observer.observe(inner);
	const fonts = document.fonts;
	void fonts?.ready.then(measure);
	fonts?.addEventListener?.('loadingdone', measure);
	measure();
	return () => {
		cancelAnimationFrame(frame);
		observer.disconnect();
		fonts?.removeEventListener?.('loadingdone', measure);
	};
};
