/** Geometry helpers for the Sakinah paper-cut arches. All values are user units (px for the cover). */

export type ArchKind = 'pointed' | 'ogee';

export type Arch = {
	cx: number;
	top: number;
	bottom: number;
	hw: number;
	kind: ArchKind;
};

const f = (value: number) => Math.round(value * 10) / 10;

/** Closed path of an arch window: straight jambs from `bottom`, a pointed or ogee head up to `top`. */
export function archPath({ cx, top, bottom, hw, kind }: Arch) {
	const left = cx - hw;
	const right = cx + hw;
	if (kind === 'pointed') {
		const rise = Math.min(hw * 1.16, (bottom - top) * 0.62);
		const spring = top + rise;
		return [
			`M${f(left)} ${f(bottom)}V${f(spring)}`,
			`C${f(left)} ${f(spring - rise * 0.56)} ${f(cx - hw * 0.46)} ${f(top + rise * 0.17)} ${f(cx)} ${f(top)}`,
			`C${f(cx + hw * 0.46)} ${f(top + rise * 0.17)} ${f(right)} ${f(spring - rise * 0.56)} ${f(right)} ${f(spring)}`,
			`V${f(bottom)}Z`
		].join('');
	}
	const rise = Math.min(hw * 1.5, (bottom - top) * 0.66);
	const spring = top + rise;
	const my = top + rise * 0.42;
	return [
		`M${f(left)} ${f(bottom)}V${f(spring)}`,
		`C${f(left)} ${f(spring - rise * 0.42)} ${f(cx - hw * 0.76)} ${f(my + rise * 0.1)} ${f(cx - hw * 0.42)} ${f(my)}`,
		`C${f(cx - hw * 0.2)} ${f(my - rise * 0.065)} ${f(cx - hw * 0.035)} ${f(top + rise * 0.15)} ${f(cx)} ${f(top)}`,
		`C${f(cx + hw * 0.035)} ${f(top + rise * 0.15)} ${f(cx + hw * 0.2)} ${f(my - rise * 0.065)} ${f(cx + hw * 0.42)} ${f(my)}`,
		`C${f(cx + hw * 0.76)} ${f(my + rise * 0.1)} ${f(right)} ${f(spring - rise * 0.42)} ${f(right)} ${f(spring)}`,
		`V${f(bottom)}Z`
	].join('');
}

/** Eight-point star (two overlapping squares, rub el hizb outline) centred on cx/cy. */
export function starPath(cx: number, cy: number, r: number) {
	const inner = r * 0.7654;
	let d = '';
	for (let k = 0; k < 16; k++) {
		const angle = (Math.PI / 8) * k - Math.PI / 2;
		const radius = k % 2 === 0 ? r : inner;
		d += `${k === 0 ? 'M' : 'L'}${f(cx + Math.cos(angle) * radius)} ${f(cy + Math.sin(angle) * radius)}`;
	}
	return d + 'Z';
}

/** Rectangle path used with `fill-rule="evenodd"` to punch windows into a paper sheet. */
export function sheetPath(x: number, y: number, width: number, height: number) {
	return `M${f(x)} ${f(y)}H${f(x + width)}V${f(y + height)}H${f(x)}Z`;
}
