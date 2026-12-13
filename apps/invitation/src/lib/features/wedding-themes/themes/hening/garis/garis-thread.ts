/**
 * The cover's one-line drawing of the couple, plus the "pull": on opening, the drawing is sampled into a
 * string of points that is pulled taut into the straight vertical line that becomes the page's spine.
 */

export const DRAWING_VIEWBOX = '12 102 566 370';

/** Two profiles meeting (him, her with a chignon), a ring hanging where their lines join. One stroke. */
export const DRAWING_PATH =
	'M24 450C84 430 136 390 144 330C149 302 132 284 130 250C126 180 170 120 224 118C252 118 267 138 269 162C261 153 243 151 230 156C225 158 226 165 233 166C242 172 256 173 265 167C269 164 271 169 272 176C276 190 286 202 290 210C293 216 286 220 278 220C274 221 276 228 282 232C284 234 276 238 273 239C280 242 281 250 272 254C268 256 271 262 276 270C280 282 268 292 254 292C240 292 228 296 226 306C224 330 230 352 246 372C256 390 288.8 431.4 299.3 431.4C309.8 431.4 318.3 422.9 318.3 412.4C318.3 401.9 309.8 393.4 299.3 393.4C288.8 393.4 280.3 401.9 280.3 412.4C280.3 422.9 288.8 431.4 299.3 431.4C309.8 431.4 342.6 404.4 352.6 386.4C367.8 367.4 373.5 346.5 371.6 323.7C369.7 314.2 358.3 310.4 345 310.4C331.7 310.4 320.3 300.9 324.1 289.5C328.9 281.9 331.7 276.2 327.9 274.3C319.4 270.5 320.3 262.9 327 260.1C324.1 259.1 316.5 255.3 318.4 253.4C324.1 249.6 326 243 322.2 242C314.6 242 308 238.2 310.8 232.5C314.6 224.9 324.1 213.5 327.9 200.2C328.9 193.6 330.8 188.8 334.6 191.7C343.1 197.4 356.4 196.4 365 190.7C371.6 189.8 372.6 183.1 367.8 181.2C355.5 176.5 338.4 178.4 330.8 186.9C332.7 164.1 346.9 145.1 373.5 145.1C438.1 139.4 482.4 171.7 480.5 215.4C479.6 215.6 477 216 475.3 216.5C473.7 217.1 472.1 217.9 470.7 218.8C469.2 219.8 467.9 220.9 466.8 222.2C465.6 223.5 464.6 224.9 463.8 226.4C463 227.9 462.4 229.6 462 231.2C461.6 232.9 461.4 234.6 461.5 236.3C461.5 238 461.8 239.7 462.2 241.4C462.7 243 463.3 244.6 464.2 246C465 247.5 466 248.9 467.2 250C468.4 251.2 469.7 252.3 471.1 253.2C472.5 254 474.1 254.7 475.7 255.2C477.3 255.7 478.9 256 480.6 256C482.2 256.1 483.9 255.9 485.5 255.6C487.1 255.3 488.7 254.7 490.2 254C491.6 253.3 493 252.3 494.2 251.3C495.5 250.2 496.6 249 497.5 247.7C498.4 246.4 499.2 244.9 499.7 243.4C500.3 241.9 500.7 240.3 500.8 238.7C501 237.1 501 235.4 500.7 233.9C500.5 232.3 500.1 230.7 499.5 229.3C498.8 227.8 498 226.4 497.1 225.2C496.1 223.9 495 222.8 493.8 221.8C492.5 220.8 491.2 220 489.7 219.4C488.3 218.7 486.8 218.3 485.3 218C483.7 217.7 482.1 217.7 480.6 217.8C479.1 217.9 477.5 218.3 476.1 218.8C474.6 219.3 473.2 220 472 220.8C470.7 221.7 469.5 222.7 468.5 223.8C467.5 225 466.6 226.2 465.9 227.6C465.2 228.9 464.6 231.1 464.3 231.8C462.4 243.2 459 266.7 459 276.2C459 299 447.6 321.8 451.4 352.2C457.1 407.3 506.5 441.5 563.5 460.5';

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Animates `target` (a path in a full-viewport, pixel-unit SVG) from the on-screen shape of `source` into a
 * vertical line at `axisX`. Length is preserved, so the string's ends slide off-screen like a pulled thread;
 * the ends straighten first and the ring in the middle lets go last.
 */
export function pullThread(
	source: SVGPathElement,
	target: SVGPathElement,
	axisX: number,
	duration: number
): () => void {
	const matrix = source.getScreenCTM();
	if (!matrix) return () => {};
	const total = source.getTotalLength();
	const count = 260;
	const from: { x: number; y: number }[] = [];
	for (let i = 0; i <= count; i++) {
		const p = source.getPointAtLength((total * i) / count);
		from.push({
			x: matrix.a * p.x + matrix.c * p.y + matrix.e,
			y: matrix.b * p.x + matrix.d * p.y + matrix.f
		});
	}
	const arc = [0];
	for (let i = 1; i <= count; i++)
		arc.push(arc[i - 1] + Math.hypot(from[i].x - from[i - 1].x, from[i].y - from[i - 1].y));
	const length = arc[count] || 1;
	const middle = window.innerHeight * 0.5;
	const to = arc.map((s) => ({ x: axisX, y: middle + s - length / 2 }));
	const lag = 0.34;
	let frame = 0;
	let start = 0;
	const draw = (time: number) => {
		if (!start) start = time;
		const t = Math.min(1, (time - start) / duration);
		let d = '';
		for (let i = 0; i <= count; i++) {
			const s = arc[i] / length;
			const delay = lag * (1 - Math.abs(2 * s - 1)) ** 1.4;
			const p = easeInOut(Math.min(1, Math.max(0, (t - delay) / (1 - lag))));
			const x = from[i].x + (to[i].x - from[i].x) * p;
			const y = from[i].y + (to[i].y - from[i].y) * p;
			d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
		}
		target.setAttribute('d', d);
		if (t < 1) frame = requestAnimationFrame(draw);
	};
	draw(performance.now());
	return () => cancelAnimationFrame(frame);
}
