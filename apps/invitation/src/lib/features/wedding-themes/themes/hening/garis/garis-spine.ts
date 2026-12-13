import type { Attachment } from 'svelte/attachments';

/**
 * The "spine" of the Garis theme: one continuous hand-drawn line that runs down the whole invitation.
 *
 * Every element marked with `data-spine="<motif>"` inside the content wrapper becomes a waypoint. The path is
 * rebuilt from their measured positions (ResizeObserver), and its stroke is drawn in step with the scroll
 * position (rAF + passive scroll listener), so each loop is drawn exactly as its section comes into view.
 *
 * Motifs:
 * - `oval`  – a hand-drawn lasso (≈1.1 turns) around the element (section headings, the hero ampersand).
 * - `knot`  – a small loop hanging off the axis at the element's height (story milestones).
 * - `frame` – the line wraps one side of a photo as an offset frame corner (`data-side="left|right"`).
 * - `rings` – two interlocked rings centred in the element.
 * - `weave` – the line runs down the column gutter of a grid of `[data-spine-cell]` and loops between rows.
 * - `heart` – a one-line heart; the line ends here.
 */

type Pt = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
type Anchor = { kind: string; rect: Rect; el: HTMLElement; cells: Rect[] };

const STEP = 6;
const DOWN: Pt = { x: 0, y: 1 };

const pt = (x: number, y: number): Pt => ({ x, y });
const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const norm = (v: Pt): Pt => {
	const l = Math.hypot(v.x, v.y) || 1;
	return { x: v.x / l, y: v.y / l };
};

class Pen {
	pts: Pt[];
	dir: Pt = DOWN;
	constructor(
		start: Pt,
		readonly axis: number,
		readonly width: number
	) {
		this.pts = [start];
	}

	get last() {
		return this.pts[this.pts.length - 1];
	}

	add(p: Pt) {
		const last = this.last;
		if (dist(last, p) > 0.4) this.pts.push(p);
	}

	/** Smooth cubic from the current point/direction into `to`, arriving with direction `toDir`. */
	curve(to: Pt, toDir: Pt, tension = 0.42) {
		const from = this.last;
		const d = dist(from, to);
		if (d < 0.5) {
			this.dir = toDir;
			return;
		}
		let k = Math.min(Math.max(d * tension, 8), 240);
		// Down-to-down swerves: cap the handles so the stroke never doubles back upwards.
		if (this.dir.y > 0.9 && toDir.y > 0.9 && to.y > from.y) k = Math.min(k, (to.y - from.y) * 0.75);
		const c1 = pt(from.x + this.dir.x * k, from.y + this.dir.y * k);
		const c2 = pt(to.x - toDir.x * k, to.y - toDir.y * k);
		const approx = dist(from, c1) + dist(c1, c2) + dist(c2, to);
		const n = Math.max(2, Math.ceil(approx / STEP));
		for (let i = 1; i <= n; i++) {
			const t = i / n;
			const u = 1 - t;
			this.add(
				pt(
					u * u * u * from.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * to.x,
					u * u * u * from.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * to.y
				)
			);
		}
		this.dir = toDir;
	}

	/** Straight run; long vertical runs get a faint hand-drawn tremor that vanishes at both ends. */
	line(to: Pt, wobble = true) {
		const from = this.last;
		const d = dist(from, to);
		if (d < 0.5) return;
		const n = Math.max(1, Math.ceil(d / 18));
		const vertical = Math.abs(to.x - from.x) < 1 && wobble && d > 80;
		for (let i = 1; i <= n; i++) {
			const t = i / n;
			const y = from.y + (to.y - from.y) * t;
			const tremor = vertical
				? (Math.sin(y / 163) * 1.4 + Math.sin(y / 53 + 1.7) * 0.5) * Math.sin(Math.PI * t)
				: 0;
			this.add(pt(from.x + (to.x - from.x) * t + tremor, y));
		}
		this.dir = norm(pt(to.x - from.x, to.y - from.y));
	}

	/** Quarter-turn arc of radius `r` from the current direction into `next` (perpendicular). */
	turn(next: Pt, r: number) {
		const p = this.last;
		const d = this.dir;
		const c = pt(p.x + next.x * r, p.y + next.y * r);
		const a0 = Math.atan2(-next.y, -next.x);
		const a1 = Math.atan2(d.y, d.x);
		let delta = a1 - a0;
		while (delta > Math.PI) delta -= Math.PI * 2;
		while (delta < -Math.PI) delta += Math.PI * 2;
		const n = Math.max(3, Math.ceil((Math.abs(delta) * r) / STEP));
		for (let i = 1; i <= n; i++) {
			const a = a0 + (delta * i) / n;
			this.add(pt(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r));
		}
		this.dir = next;
	}

	/**
	 * Travel to `to`. The line always settles back onto the axis between motifs and only swerves out within
	 * `approach` px of the next one, so it never wanders across text.
	 */
	goTo(to: Pt, toDir: Pt, approach = 150) {
		const from = this.last;
		const dy = to.y - from.y;
		const onAxis = (p: Pt) => Math.abs(p.x - this.axis) < 1.5;
		const down = (v: Pt) => v.y > 0.999;
		const fromOff = !onAxis(from) || !down(this.dir);
		const toOff = !onAxis(to) || !down(toDir);
		if (dy < 40 || (fromOff && toOff && dy < 110)) {
			this.curve(to, toDir);
			return;
		}
		const leave = fromOff ? Math.min(150, dy * 0.4) : 0;
		const arrive = toOff ? Math.max(0, Math.min(approach, dy * 0.5, dy - leave)) : 0;
		if (fromOff) this.curve(pt(this.axis, from.y + leave), DOWN);
		if (to.y - arrive > this.last.y + 0.5) this.line(pt(this.axis, to.y - arrive));
		if (toOff) this.curve(to, toDir);
		else this.line(to);
	}

	/** Pen leaves `pts[0]` heading `entryDir`. */
	trace(points: Pt[], entryDir: Pt, approach?: number) {
		if (!points.length) return;
		this.goTo(points[0], entryDir, approach);
		for (const p of points.slice(1)) this.add(p);
		const n = points.length;
		if (n > 1)
			this.dir = norm(pt(points[n - 1].x - points[n - 2].x, points[n - 1].y - points[n - 2].y));
	}
}

/** Hand-drawn ellipse of `turns` revolutions entering on the side facing the axis, travelling downwards. */
function lasso(
	pen: Pen,
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	turns?: number,
	tilt = -0.035
) {
	const fromLeft = pen.axis < cx - 2;
	// Centred on the axis: a lasso and a quarter, so the pen leaves from the bottom, right on the axis.
	turns ??= Math.abs(cx - pen.axis) < rx * 0.5 ? 1.25 : 1.04;
	const sign = fromLeft ? -1 : 1;
	const start = fromLeft ? Math.PI : 0;
	const span = Math.PI * 2 * turns;
	const n = Math.max(24, Math.ceil((span * Math.max(rx, ry)) / STEP));
	const cos = Math.cos(tilt);
	const sin = Math.sin(tilt);
	const points: Pt[] = [];
	for (let i = 0; i <= n; i++) {
		const t = i / n;
		const a = start + sign * span * t;
		const grow = 0.96 + 0.09 * t + 0.015 * Math.sin(t * 9.4);
		const x = Math.cos(a) * rx * grow;
		const y = Math.sin(a) * ry * grow;
		points.push(pt(cx + x * cos - y * sin, cy + x * sin + y * cos));
	}
	const entryDir = norm(pt(points[1].x - points[0].x, points[1].y - points[0].y));
	// Swing out above the lasso, then drop straight onto its side so the approach never cuts across it.
	if (Math.abs(points[0].x - pen.axis) > 30 && points[0].y - ry - 18 > pen.last.y + 40)
		pen.goTo(pt(points[0].x, points[0].y - ry - 18), DOWN);
	pen.trace(points, entryDir);
}

function oval(pen: Pen, rect: Rect, mobile: boolean) {
	const cx = rect.x + rect.w / 2;
	const cy = rect.y + rect.h / 2;
	const padX = mobile ? 18 : 34;
	const padY = mobile ? 14 : 20;
	const rx = Math.min(rect.w / 2 + padX, cx - 6, pen.width - 6 - cx);
	const ry = rect.h / 2 + padY;
	lasso(pen, cx, cy, Math.max(rx, 12), ry);
}

function knot(pen: Pen, rect: Rect, index: number) {
	const r = Math.max(9, Math.min(rect.w, rect.h) / 2);
	const side = pen.axis - 2.3 * r < 4 ? 1 : index % 2 === 0 ? -1 : 1;
	const cx = pen.axis + side * r * 0.98;
	lasso(pen, cx, rect.y + rect.h / 2, r, r * 1.08, 1.08, 0.15 * side);
}

function frame(pen: Pen, rect: Rect, requested: string | undefined) {
	const o = 14;
	const r = 18;
	const axis = pen.axis;
	const left = rect.x - o;
	const right = rect.x + rect.w + o;
	const top = rect.y - o;
	const bottom = rect.y + rect.h + o;
	// Axis left of the photo (mobile margin line): hug the left edge, underline, then swing back.
	if (axis < left + 4) {
		pen.goTo(pt(left, rect.y + Math.min(rect.h * 0.18, 60)), DOWN);
		pen.line(pt(left, bottom - r), false);
		pen.turn(pt(1, 0), r);
		const reach = rect.x + rect.w * 0.58;
		pen.line(pt(reach, bottom), false);
		// A hairpin swash beneath the photo carries the line back to the margin before the text below.
		pen.curve(pt(reach + 26, bottom + 22), DOWN, 0.55);
		pen.curve(pt(reach - 30, bottom + 48), pt(-1, 0), 0.5);
		pen.curve(pt(axis, bottom + 104), DOWN, 0.45);
		return;
	}
	if (axis > right - 4 && requested !== 'right') {
		// Photo sits left of the axis: run along its top, down its far side and back underneath.
		pen.goTo(pt(axis, top - r), DOWN);
		pen.turn(pt(-1, 0), r);
		pen.line(pt(left + r, top), false);
		pen.turn(DOWN, r);
		pen.line(pt(left, bottom - r), false);
		pen.turn(pt(1, 0), r);
		pen.line(pt(axis - r, bottom), false);
		pen.turn(DOWN, r);
		return;
	}
	const side = requested === 'right' || axis < left + 4 ? 1 : -1;
	const edge = side < 0 ? left : right;
	const join = Math.min(Math.max(axis, left + r * 2), right - r * 2);
	pen.goTo(pt(join, top - r), DOWN);
	pen.turn(pt(side, 0), r);
	pen.line(pt(edge - side * r, top), false);
	pen.turn(DOWN, r);
	pen.line(pt(edge, bottom - r), false);
	pen.turn(pt(-side, 0), r);
	pen.line(pt(join + side * r, bottom), false);
	pen.turn(DOWN, r);
}

function rings(pen: Pen, rect: Rect, mobile: boolean) {
	const r = Math.max(18, Math.min(mobile ? 32 : 48, Math.min(rect.w, rect.h) * 0.24));
	// Two clockwise circles, the second offset diagonally so they interlock. The pen glides from the
	// first ring into the second along their shared tangent, so the whole knot stays one smooth stroke.
	const slope = 0.68;
	const offset = pt(Math.cos(slope) * r * 1.08, Math.sin(slope) * r * 1.08);
	const handoff = Math.atan2(-Math.cos(slope), Math.sin(slope));
	const enter = -0.3;
	const centred = Math.abs(rect.x + rect.w / 2 - pen.axis) < r * 2;
	const a = pt(
		centred ? pen.axis - r * Math.cos(enter) : rect.x + rect.w / 2 - offset.x / 2,
		rect.y + rect.h / 2 - offset.y / 2
	);
	const b = pt(a.x + offset.x, a.y + offset.y);
	const ring = (c: Pt, from: number, to: number, out: Pt[]) => {
		const n = Math.ceil(((to - from) * r) / STEP);
		for (let i = 0; i <= n; i++) {
			const t = from + ((to - from) * i) / n;
			const w = r * (1 + 0.018 * Math.sin(t * 3 + c.x));
			out.push(pt(c.x + Math.cos(t) * w, c.y + Math.sin(t) * w));
		}
	};
	const points: Pt[] = [];
	ring(a, enter, handoff + Math.PI * 2, points);
	ring(b, handoff, Math.PI * 2 + 0.06, points);
	pen.trace(
		points,
		norm(pt(-Math.sin(enter), Math.cos(enter))),
		Math.max(24, points[0].y - rect.y + 4)
	);
	// Settle back onto the axis before leaving the spacer so the line never crosses the text below.
	pen.curve(pt(pen.axis, rect.y + rect.h), DOWN, 0.5);
}

function weave(pen: Pen, rect: Rect, cells: Rect[]) {
	if (cells.length < 2) return;
	const columns = [...new Set(cells.map((c) => Math.round(c.x)))].sort((a, b) => a - b);
	if (columns.length < 2) return;
	const firstCol = cells.filter((c) => Math.round(c.x) === columns[0]);
	const secondCol = cells.filter((c) => Math.round(c.x) === columns[1]);
	const gapLeft = Math.max(...firstCol.map((c) => c.x + c.w));
	const gapRight = Math.min(...secondCol.map((c) => c.x));
	const gx = (gapLeft + gapRight) / 2;
	const colW = firstCol[0].w;
	const rows = [...new Set(cells.map((c) => Math.round(c.y)))].sort((a, b) => a - b);
	pen.goTo(pt(gx, rect.y - 28), DOWN);
	rows.slice(1).forEach((rowTop, index) => {
		const above = cells.filter((c) => Math.round(c.y) === rows[index]);
		const bottom = Math.max(...above.map((c) => c.y + c.h));
		const gy = (bottom + rowTop) / 2;
		const gh = Math.max(rowTop - bottom, 12);
		const hh = Math.min(gh * 0.3, 11);
		const reach = Math.min(colW * 0.5, 170);
		const s = index % 2 === 0 ? -1 : 1;
		pen.line(pt(gx, gy - Math.max(gh, 28)));
		// A sideways loop stitched through the row gutter.
		pen.curve(pt(gx + s * reach * 0.45, gy + hh), pt(s, 0), 0.5);
		pen.curve(pt(gx + s * reach, gy), pt(0, -1), 0.5);
		pen.curve(pt(gx + s * reach * 0.45, gy - hh), pt(-s, 0), 0.5);
		pen.curve(pt(gx, gy + Math.max(gh, 28)), DOWN, 0.5);
	});
	pen.line(pt(gx, rect.y + rect.h + 28));
}

function heart(pen: Pen, rect: Rect) {
	const s = Math.min(rect.w / 34, rect.h / 30);
	const cx = rect.x + rect.w / 2;
	const cy = rect.y + rect.h / 2;
	const at = (t: number) => {
		const x = 16 * Math.sin(t) ** 3 * (1 + 0.035 * Math.sin(t));
		const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
		return pt(cx + x * s, cy - (y + 2.5) * s);
	};
	const span = Math.PI * 2 + 0.16;
	const n = Math.ceil((span * 15 * s) / STEP);
	const points: Pt[] = [];
	for (let i = 0; i <= n; i++) points.push(at((span * i) / n));
	pen.trace(points, DOWN);
}

export type SpineGeometry = {
	d: string;
	total: number;
	points: Pt[];
	lengths: Float64Array;
	reach: Float64Array;
};

export function buildSpine(
	anchors: Anchor[],
	axis: number,
	width: number,
	mobile: boolean
): SpineGeometry {
	const pen = new Pen(pt(axis, 0), axis, width);
	let knots = 0;
	for (const anchor of anchors) {
		if (anchor.rect.y < pen.last.y - 24) continue;
		switch (anchor.kind) {
			case 'oval':
				oval(pen, anchor.rect, mobile);
				break;
			case 'knot':
				knot(pen, anchor.rect, knots++);
				break;
			case 'frame':
				frame(pen, anchor.rect, anchor.el.dataset.side);
				break;
			case 'rings':
				rings(pen, anchor.rect, mobile);
				break;
			case 'weave':
				weave(pen, anchor.rect, anchor.cells);
				break;
			case 'heart':
				heart(pen, anchor.rect);
				break;
		}
	}
	const points = pen.pts;
	const n = points.length;
	const lengths = new Float64Array(n);
	const reach = new Float64Array(n);
	let maxY = -Infinity;
	for (let i = 0; i < n; i++) {
		if (i) lengths[i] = lengths[i - 1] + dist(points[i - 1], points[i]);
		maxY = Math.max(maxY, points[i].y);
		reach[i] = maxY;
	}
	// Catmull-Rom → cubic Bézier for a smooth, ink-like stroke.
	const f = (v: number) => Math.round(v * 10) / 10;
	let d = `M${f(points[0].x)} ${f(points[0].y)}`;
	for (let i = 0; i < n - 1; i++) {
		const p0 = points[Math.max(0, i - 1)];
		const p1 = points[i];
		const p2 = points[i + 1];
		const p3 = points[Math.min(n - 1, i + 2)];
		d += `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
	}
	return { d, total: lengths[n - 1] || 1, points, lengths, reach };
}

/** Drawn length at which the line has reached depth `y` (it never draws past a loop that isn't in view). */
export function lengthAtDepth(geometry: SpineGeometry, y: number) {
	const { reach, lengths, points } = geometry;
	const n = reach.length;
	if (y <= reach[0]) return 0;
	if (y >= reach[n - 1]) return geometry.total;
	let lo = 0;
	let hi = n - 1;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (reach[mid] < y) lo = mid;
		else hi = mid;
	}
	const span = points[hi].y - points[lo].y;
	const t = span > 0 ? Math.min(1, Math.max(0, (y - reach[lo]) / span)) : 0;
	return lengths[lo] + (lengths[hi] - lengths[lo]) * t;
}

function pointAtLength(geometry: SpineGeometry, length: number): Pt {
	const { lengths, points } = geometry;
	let lo = 0;
	let hi = lengths.length - 1;
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (lengths[mid] < length) lo = mid;
		else hi = mid;
	}
	const seg = lengths[hi] - lengths[lo];
	const t = seg > 0 ? (length - lengths[lo]) / seg : 0;
	return pt(
		points[lo].x + (points[hi].x - points[lo].x) * t,
		points[lo].y + (points[hi].y - points[lo].y) * t
	);
}

function offsetRect(node: HTMLElement, root: HTMLElement): Rect {
	let x = 0;
	let y = 0;
	let current: HTMLElement | null = node;
	while (current && current !== root) {
		x += current.offsetLeft;
		y += current.offsetTop;
		current = current.offsetParent as HTMLElement | null;
	}
	if (current !== root) {
		const a = node.getBoundingClientRect();
		const b = root.getBoundingClientRect();
		return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
	}
	return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}

/** Offset box, narrowed horizontally to the rendered text (wrapped headings are narrower than their box). */
function textRect(node: HTMLElement, root: HTMLElement): Rect {
	const rect = offsetRect(node, root);
	const range = document.createRange();
	range.selectNodeContents(node);
	const text = range.getBoundingClientRect();
	range.detach();
	if (!text.width) return rect;
	const base = root.getBoundingClientRect();
	return { ...rect, x: text.left - base.left, w: text.width };
}

export type SpineOptions = {
	/** Read on attach: draw the whole line at once and skip the pen-tip animation. */
	reducedMotion: () => boolean;
	/** Fraction of the viewport height where the pen tip sits while scrolling. */
	horizon?: number;
};

/** Attach to the (position: relative) content wrapper that contains `.garis-spine` and `.garis-axis`. */
export function spine(options: SpineOptions): Attachment<HTMLElement> {
	return (root) => {
		const svg = root.querySelector<SVGSVGElement>('[data-spine-svg]');
		const line = root.querySelector<SVGPathElement>('[data-spine-line]');
		const tip = root.querySelector<SVGGElement>('[data-spine-tip]');
		const axisMarker = root.querySelector<HTMLElement>('[data-spine-axis]');
		if (!svg || !line || !tip || !axisMarker) return;
		const reduced = options.reducedMotion();
		const horizon = options.horizon ?? 0.78;
		let geometry: SpineGeometry | null = null;
		let drawn = 0;
		let frame = 0;
		let measureFrame = 0;
		let lastTime = 0;
		let introUntil = performance.now() + 1400;
		const observed = new Set<Element>();

		const resize = new ResizeObserver(() => scheduleMeasure());

		const measure = () => {
			measureFrame = 0;
			const width = root.clientWidth;
			const height = root.offsetHeight;
			if (!width || !height) return;
			const axis = axisMarker.offsetLeft;
			const mobile = width < 900;
			const anchors: Anchor[] = [...root.querySelectorAll<HTMLElement>('[data-spine]')]
				.filter((el) => el.offsetWidth || el.offsetHeight)
				.map((el) => ({
					kind: el.dataset.spine ?? '',
					el,
					rect: el.dataset.spine === 'oval' ? textRect(el, root) : offsetRect(el, root),
					cells:
						el.dataset.spine === 'weave'
							? [...el.querySelectorAll<HTMLElement>('[data-spine-cell]')].map((cell) =>
									offsetRect(cell, root)
								)
							: []
				}))
				.sort((a, b) => a.rect.y - b.rect.y);
			for (const anchor of anchors) {
				if (!observed.has(anchor.el)) {
					observed.add(anchor.el);
					resize.observe(anchor.el);
				}
			}
			const firstBuild = !geometry;
			geometry = buildSpine(anchors, axis, width, mobile);
			svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
			svg.setAttribute('width', String(width));
			svg.setAttribute('height', String(height));
			line.setAttribute('d', geometry.d);
			line.setAttribute('pathLength', String(geometry.total));
			line.style.strokeDasharray = `${geometry.total} ${geometry.total}`;
			if (reduced) drawn = geometry.total;
			else if (firstBuild) drawn = lengthAtDepth(geometry, window.innerHeight * 0.12);
			else drawn = Math.min(drawn, geometry.total);
			paint();
			request();
		};

		const scheduleMeasure = () => {
			if (!measureFrame) measureFrame = requestAnimationFrame(measure);
		};

		const target = () => {
			if (!geometry) return 0;
			if (reduced) return geometry.total;
			const top = root.getBoundingClientRect().top;
			return lengthAtDepth(geometry, window.innerHeight * horizon - top);
		};

		const paint = () => {
			if (!geometry) return;
			line.style.strokeDashoffset = String(geometry.total - drawn);
			const visible = !reduced && drawn > 2 && drawn < geometry.total - 2;
			tip.style.opacity = visible ? '1' : '0';
			if (visible) {
				const p = pointAtLength(geometry, drawn);
				tip.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
			}
		};

		const step = (time: number) => {
			frame = 0;
			if (!geometry) return;
			const dt = lastTime ? Math.min(64, time - lastTime) : 16;
			lastTime = time;
			const goal = target();
			const tau = time < introUntil ? 520 : 170;
			drawn += (goal - drawn) * (1 - Math.exp(-dt / tau));
			if (Math.abs(goal - drawn) < 0.4) drawn = goal;
			paint();
			if (drawn !== goal) frame = requestAnimationFrame(step);
			else lastTime = 0;
		};

		const request = () => {
			if (!frame && !reduced) frame = requestAnimationFrame(step);
		};

		resize.observe(root);
		window.addEventListener('scroll', request, { passive: true });
		window.addEventListener('resize', scheduleMeasure, { passive: true });
		void document.fonts?.ready.then(scheduleMeasure);
		introUntil = performance.now() + 1400;
		scheduleMeasure();

		return () => {
			resize.disconnect();
			window.removeEventListener('scroll', request);
			window.removeEventListener('resize', scheduleMeasure);
			cancelAnimationFrame(frame);
			cancelAnimationFrame(measureFrame);
		};
	};
}
