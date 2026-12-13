import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

// Paper-craft palette (sRGB hex). Materials convert to linear automatically.
export const PALETTE = {
	blush: '#F2C4C4',
	rose: '#D98E8E',
	sage: '#A8BFA0',
	cream: '#FBF6EE',
	terracotta: '#C9785B',
	ink: '#3B3330',
	peach: '#F5D6C2',
	paleSage: '#CCDAC2',
	butter: '#F3DFA8',
	wax: '#B04E48',
	wood: '#C49A70',
	white: '#FFFDF8'
} as const;

export const FONT = {
	display: '"Dimensi Fraunces", "Playfair Display", Georgia, serif',
	script: '"Dimensi Parisienne", "Snell Roundhand", cursive',
	sans: '"Dimensi Nunito Sans", "Segoe UI", system-ui, sans-serif'
};

/** Resolves once the display fonts are usable in canvas text (or failed). */
export function loadFonts(): Promise<void> {
	if (typeof document === 'undefined' || !document.fonts?.load) return Promise.resolve();
	return Promise.all([
		document.fonts.load(`500 96px ${FONT.display}`),
		document.fonts.load(`400 96px ${FONT.script}`),
		document.fonts.load(`600 32px ${FONT.sans}`)
	]).then(
		() => undefined,
		() => undefined
	);
}

/** Small deterministic PRNG so the paper grain looks identical on every visit. */
export function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export type PaperTexture = { texture: CanvasTexture; redraw: () => void };

export function paperTexture(
	width: number,
	height: number,
	draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
	repeat = false
): PaperTexture {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	if (repeat) {
		texture.wrapS = RepeatWrapping;
		texture.wrapT = RepeatWrapping;
	}
	const redraw = () => {
		if (!context) return;
		context.clearRect(0, 0, width, height);
		draw(context, width, height);
		texture.needsUpdate = true;
	};
	redraw();
	return { texture, redraw };
}

/** Fibres and specks, tiled seamlessly; values stay close to white so it only modulates. */
function fibres(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	seed: number,
	strength: number
) {
	const random = seeded(seed);
	const wrap = (draw: (dx: number, dy: number) => void) => {
		for (const dx of [-width, 0, width]) for (const dy of [-height, 0, height]) draw(dx, dy);
	};
	for (let i = 0; i < width * height * 0.035; i++) {
		const x = random() * width;
		const y = random() * height;
		const dark = random() < 0.6;
		context.fillStyle = dark
			? `rgba(120, 96, 80, ${(0.05 + random() * 0.08) * strength})`
			: `rgba(255, 255, 255, ${(0.25 + random() * 0.3) * strength})`;
		context.fillRect(x, y, 1, 1);
	}
	context.lineCap = 'round';
	for (let i = 0; i < width * height * 0.006; i++) {
		const x = random() * width;
		const y = random() * height;
		const angle = random() * Math.PI * 2;
		const length = 4 + random() * 16;
		const bend = (random() - 0.5) * 6;
		const dark = random() < 0.55;
		context.strokeStyle = dark
			? `rgba(140, 110, 90, ${(0.05 + random() * 0.07) * strength})`
			: `rgba(255, 255, 255, ${(0.3 + random() * 0.35) * strength})`;
		context.lineWidth = 0.6 + random() * 0.9;
		wrap((dx, dy) => {
			const ex = x + dx + Math.cos(angle) * length;
			const ey = y + dy + Math.sin(angle) * length;
			context.beginPath();
			context.moveTo(x + dx, y + dy);
			context.quadraticCurveTo(
				x + dx + Math.cos(angle) * length * 0.5 - Math.sin(angle) * bend,
				y + dy + Math.sin(angle) * length * 0.5 + Math.cos(angle) * bend,
				ex,
				ey
			);
			context.stroke();
		});
	}
}

/** Neutral paper grain used as `map` on every paper material (multiplies the tint). */
export function grainTexture() {
	return paperTexture(
		256,
		256,
		(context, width, height) => {
			context.fillStyle = '#f6f2ec';
			context.fillRect(0, 0, width, height);
			// Soft cloudy pulp variation.
			const random = seeded(7);
			for (let i = 0; i < 28; i++) {
				const x = random() * width;
				const y = random() * height;
				const radius = 18 + random() * 50;
				for (const dx of [-width, 0, width])
					for (const dy of [-height, 0, height]) {
						const gradient = context.createRadialGradient(
							x + dx,
							y + dy,
							0,
							x + dx,
							y + dy,
							radius
						);
						const light = random() < 0.5;
						gradient.addColorStop(0, light ? 'rgba(255,255,255,0.35)' : 'rgba(225,214,204,0.25)');
						gradient.addColorStop(1, 'rgba(255,255,255,0)');
						context.fillStyle = gradient;
						context.fillRect(x + dx - radius, y + dy - radius, radius * 2, radius * 2);
					}
			}
			fibres(context, width, height, 11, 1);
		},
		true
	).texture;
}

function flower(
	context: CanvasRenderingContext2D,
	x: number,
	y: number,
	radius: number,
	petal: string,
	center: string,
	rotation = 0
) {
	context.save();
	context.translate(x, y);
	context.rotate(rotation);
	for (let i = 0; i < 5; i++) {
		context.rotate((Math.PI * 2) / 5);
		context.fillStyle = petal;
		context.beginPath();
		context.moveTo(0, 0);
		context.lineTo(-radius * 0.42, -radius * 0.55);
		context.lineTo(0, -radius);
		context.lineTo(radius * 0.42, -radius * 0.55);
		context.closePath();
		context.fill();
		// Crease: one half of each petal slightly darker.
		context.fillStyle = 'rgba(80, 40, 30, 0.08)';
		context.beginPath();
		context.moveTo(0, 0);
		context.lineTo(radius * 0.42, -radius * 0.55);
		context.lineTo(0, -radius);
		context.closePath();
		context.fill();
	}
	context.fillStyle = center;
	context.beginPath();
	context.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
	context.fill();
	context.restore();
}

function leaf(
	context: CanvasRenderingContext2D,
	x: number,
	y: number,
	length: number,
	angle: number,
	color: string
) {
	context.save();
	context.translate(x, y);
	context.rotate(angle);
	context.fillStyle = color;
	context.beginPath();
	context.moveTo(0, 0);
	context.lineTo(length * 0.5, -length * 0.22);
	context.lineTo(length, 0);
	context.lineTo(length * 0.5, length * 0.22);
	context.closePath();
	context.fill();
	context.fillStyle = 'rgba(40, 60, 30, 0.12)';
	context.beginPath();
	context.moveTo(0, 0);
	context.lineTo(length, 0);
	context.lineTo(length * 0.5, length * 0.22);
	context.closePath();
	context.fill();
	context.restore();
}

/** Envelope liner: dusty rose paper with a tiny folded-flower print. */
export function linerTexture() {
	return paperTexture(
		256,
		256,
		(context, width, height) => {
			context.fillStyle = PALETTE.rose;
			context.fillRect(0, 0, width, height);
			fibres(context, width, height, 23, 0.8);
			const cells = 4;
			const step = width / cells;
			for (let row = 0; row < cells; row++)
				for (let column = 0; column < cells; column++) {
					const x = column * step + (row % 2 ? step / 2 : 0) + step / 4;
					const y = row * step + step / 2;
					flower(context, x % width, y, step * 0.24, '#F8E3DA', PALETTE.terracotta, row + column);
					context.fillStyle = 'rgba(251, 246, 238, 0.55)';
					context.beginPath();
					context.arc((x + step / 2) % width, y + step / 2, 2.4, 0, Math.PI * 2);
					context.fill();
				}
		},
		true
	);
}

/** Fits text into a width by shrinking the font size. Returns the font string used. */
function fitFont(
	context: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	size: number,
	font: (size: number) => string
) {
	let current = size;
	context.font = font(current);
	while (current > 12 && context.measureText(text).width > maxWidth) {
		current -= 2;
		context.font = font(current);
	}
	return current;
}

function spaced(
	context: CanvasRenderingContext2D,
	text: string,
	x: number,
	y: number,
	spacing: number
) {
	const characters = Array.from(text);
	const widths = characters.map((character) => context.measureText(character).width);
	const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (characters.length - 1);
	let cursor = x - total / 2;
	const align = context.textAlign;
	context.textAlign = 'left';
	characters.forEach((character, index) => {
		context.fillText(character, cursor, y);
		cursor += widths[index] + spacing;
	});
	context.textAlign = align;
}

function spacedFit(
	context: CanvasRenderingContext2D,
	text: string,
	x: number,
	y: number,
	maxWidth: number,
	size: number,
	font: (size: number) => string,
	spacing: number
) {
	let current = size;
	let gap = spacing;
	context.font = font(current);
	const measure = () =>
		context.measureText(text).width + gap * Math.max(0, Array.from(text).length - 1);
	while (current > 10 && measure() > maxWidth) {
		current -= 1;
		gap = spacing * (current / size);
		context.font = font(current);
	}
	spaced(context, text, x, y, gap);
}

export type InvitationText = { groom: string; bride: string; date: string; initials: string };

/** The letter card that slides out of the envelope. */
export function cardTexture(text: InvitationText) {
	return paperTexture(1024, 664, (context, width, height) => {
		context.fillStyle = '#FFFCF6';
		context.fillRect(0, 0, width, height);
		fibres(context, width, height, 41, 0.9);
		// Deckled double border.
		context.strokeStyle = PALETTE.rose;
		context.lineWidth = 3;
		context.strokeRect(34, 34, width - 68, height - 68);
		context.strokeStyle = 'rgba(217, 142, 142, 0.55)';
		context.lineWidth = 1.5;
		context.strokeRect(48, 48, width - 96, height - 96);
		// Corner posies.
		const corners: [number, number, number][] = [
			[92, 92, 0.2],
			[width - 92, 92, 1.1],
			[92, height - 92, 2.3],
			[width - 92, height - 92, 3.1]
		];
		for (const [x, y, rotation] of corners) {
			leaf(context, x, y, 46, rotation + 0.6, PALETTE.sage);
			leaf(context, x, y, 40, rotation + 2.4, '#bccdb3');
			flower(context, x, y, 26, PALETTE.blush, PALETTE.terracotta, rotation);
		}
		context.textAlign = 'center';
		context.textBaseline = 'alphabetic';
		context.fillStyle = PALETTE.terracotta;
		spacedFit(
			context,
			'PERNIKAHAN',
			width / 2,
			132,
			600,
			24,
			(size) => `700 ${size}px ${FONT.sans}`,
			9
		);
		context.fillStyle = PALETTE.ink;
		const display = (size: number) => `500 ${size}px ${FONT.display}`;
		fitFont(context, text.groom, 760, 104, display);
		context.fillText(text.groom, width / 2, 258);
		context.fillStyle = PALETTE.rose;
		context.font = `400 92px ${FONT.script}`;
		context.fillText('&', width / 2, 352);
		context.fillStyle = PALETTE.ink;
		fitFont(context, text.bride, 760, 104, display);
		context.fillText(text.bride, width / 2, 456);
		// Divider with a folded diamond.
		context.strokeStyle = 'rgba(59, 51, 48, 0.35)';
		context.lineWidth = 1.5;
		context.beginPath();
		context.moveTo(width / 2 - 150, 505);
		context.lineTo(width / 2 - 18, 505);
		context.moveTo(width / 2 + 18, 505);
		context.lineTo(width / 2 + 150, 505);
		context.stroke();
		context.fillStyle = PALETTE.rose;
		context.beginPath();
		context.moveTo(width / 2, 493);
		context.lineTo(width / 2 + 10, 505);
		context.lineTo(width / 2, 517);
		context.lineTo(width / 2 - 10, 505);
		context.closePath();
		context.fill();
		context.fillStyle = 'rgba(59, 51, 48, 0.78)';
		spacedFit(
			context,
			text.date.toUpperCase(),
			width / 2,
			566,
			720,
			26,
			(size) => `600 ${size}px ${FONT.sans}`,
			5
		);
	});
}

/** Embossing for the wax seal: transparent except for the light/dark relief. */
export function sealTexture(initials: string) {
	return paperTexture(256, 256, (context, width, height) => {
		const cx = width / 2;
		const cy = height / 2;
		const relief = (draw: () => void) => {
			context.save();
			context.translate(2.5, 3);
			context.globalAlpha = 0.55;
			context.fillStyle = 'rgb(70, 18, 18)';
			context.strokeStyle = 'rgb(70, 18, 18)';
			draw();
			context.restore();
			context.save();
			context.translate(-1.5, -1.5);
			context.globalAlpha = 0.5;
			context.fillStyle = 'rgb(255, 214, 196)';
			context.strokeStyle = 'rgb(255, 214, 196)';
			draw();
			context.restore();
			context.save();
			context.fillStyle = 'rgb(176, 78, 72)';
			context.strokeStyle = 'rgb(176, 78, 72)';
			draw();
			context.restore();
		};
		relief(() => {
			context.lineWidth = 5;
			context.beginPath();
			context.arc(cx, cy, 96, 0, Math.PI * 2);
			context.stroke();
			context.lineWidth = 2;
			context.beginPath();
			context.arc(cx, cy, 84, 0, Math.PI * 2);
			context.stroke();
			for (let i = 0; i < 24; i++) {
				const angle = (i / 24) * Math.PI * 2;
				context.beginPath();
				context.arc(cx + Math.cos(angle) * 90, cy + Math.sin(angle) * 90, 1.8, 0, Math.PI * 2);
				context.fill();
			}
		});
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		const label = initials.replace(/\s+/g, '') || '&';
		relief(() => {
			fitFont(context, label, 138, 76, (size) => `600 ${size}px ${FONT.display}`);
			context.fillText(label, cx, cy + 4);
		});
	});
}

/** Wedding place card ("tent card") with one name. */
export function placeCardTexture(role: string, name: string) {
	return paperTexture(512, 240, (context, width, height) => {
		context.fillStyle = '#FFFCF6';
		context.fillRect(0, 0, width, height);
		fibres(context, width, height, 53, 0.9);
		context.strokeStyle = 'rgba(217, 142, 142, 0.7)';
		context.lineWidth = 2;
		context.strokeRect(14, 14, width - 28, height - 28);
		context.textAlign = 'center';
		context.fillStyle = PALETTE.terracotta;
		spacedFit(
			context,
			role.toUpperCase(),
			width / 2,
			70,
			400,
			20,
			(size) => `700 ${size}px ${FONT.sans}`,
			6
		);
		context.fillStyle = PALETTE.ink;
		fitFont(context, name, 440, 84, (size) => `500 ${size}px ${FONT.display}`);
		context.fillText(name, width / 2, 170);
	});
}

/** Swallow-tail banner with the date for the pop-up arch. */
export function bannerTexture(date: string) {
	return paperTexture(1024, 160, (context, width, height) => {
		context.fillStyle = PALETTE.terracotta;
		context.fillRect(0, 0, width, height);
		fibres(context, width, height, 61, 0.8);
		context.strokeStyle = 'rgba(251, 246, 238, 0.6)';
		context.setLineDash([10, 8]);
		context.lineWidth = 2;
		context.strokeRect(70, 16, width - 140, height - 32);
		context.setLineDash([]);
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		context.fillStyle = PALETTE.cream;
		spacedFit(
			context,
			date.toUpperCase(),
			width / 2,
			height / 2 + 2,
			780,
			40,
			(size) => `700 ${size}px ${FONT.sans}`,
			6
		);
	});
}

/** Big folded heart for the footer, printed with the initials. */
export function heartTexture(initials: string) {
	return paperTexture(512, 512, (context, width, height) => {
		context.fillStyle = PALETTE.rose;
		context.fillRect(0, 0, width, height);
		fibres(context, width, height, 71, 1);
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		context.fillStyle = 'rgba(80, 30, 26, 0.18)';
		const label = initials.replace(/\s+/g, ' ');
		fitFont(context, label, 300, 112, (size) => `500 ${size}px ${FONT.display}`);
		context.fillText(label, width / 2 + 3, height * 0.47 + 4);
		context.fillStyle = PALETTE.cream;
		context.fillText(label, width / 2, height * 0.47);
	});
}

/** Gift tag hanging from the gift box ribbon. */
export function tagTexture(initials: string) {
	return paperTexture(256, 160, (context, width, height) => {
		context.fillStyle = '#FFFCF6';
		context.fillRect(0, 0, width, height);
		fibres(context, width, height, 81, 0.9);
		context.fillStyle = PALETTE.ink;
		context.textAlign = 'center';
		context.font = `400 34px ${FONT.script}`;
		context.fillText('untuk', width / 2 + 14, 62);
		fitFont(context, initials, 180, 46, (size) => `500 ${size}px ${FONT.display}`);
		context.fillText(initials, width / 2 + 14, 118);
		context.fillStyle = PALETTE.rose;
		context.beginPath();
		context.arc(26, height / 2, 9, 0, Math.PI * 2);
		context.fill();
	});
}

/** Printed back page of the pop-up venue: morning sky and layered paper hills. */
export function popupPageTexture() {
	return paperTexture(1024, 600, (context, width, height) => {
		const sky = context.createLinearGradient(0, 0, 0, height);
		sky.addColorStop(0, '#F9E7E0');
		sky.addColorStop(1, '#FDF6EE');
		context.fillStyle = sky;
		context.fillRect(0, 0, width, height);
		context.fillStyle = 'rgba(243, 223, 168, 0.75)';
		context.beginPath();
		context.arc(width * 0.72, height * 0.34, 88, 0, Math.PI * 2);
		context.fill();
		const hill = (base: number, amplitude: number, phase: number, color: string) => {
			context.fillStyle = color;
			context.beginPath();
			context.moveTo(0, height);
			for (let x = 0; x <= width; x += 16) {
				const y =
					base +
					Math.sin(x * 0.006 + phase) * amplitude +
					Math.sin(x * 0.017 + phase * 2) * amplitude * 0.3;
				context.lineTo(x, y);
			}
			context.lineTo(width, height);
			context.closePath();
			context.fill();
		};
		hill(height * 0.62, 26, 0.4, '#EFC9C4');
		hill(height * 0.72, 22, 2.1, PALETTE.paleSage);
		hill(height * 0.83, 18, 4.2, PALETTE.sage);
		context.strokeStyle = 'rgba(59, 51, 48, 0.35)';
		context.lineWidth = 3;
		for (const [x, y, s] of [
			[230, 150, 1],
			[290, 120, 0.8],
			[340, 170, 0.7]
		]) {
			context.beginPath();
			context.moveTo(x - 16 * s, y - 6 * s);
			context.quadraticCurveTo(x - 6 * s, y - 10 * s, x, y);
			context.quadraticCurveTo(x + 6 * s, y - 10 * s, x + 16 * s, y - 6 * s);
			context.stroke();
		}
		fibres(context, width, height, 91, 0.7);
	});
}

/** Shown on polaroids whose photo cannot be loaded (CORS, 404...). */
export function placeholderTexture() {
	return paperTexture(256, 256, (context, width, height) => {
		const gradient = context.createLinearGradient(0, 0, width, height);
		gradient.addColorStop(0, '#F6D9D3');
		gradient.addColorStop(1, '#E7EEDF');
		context.fillStyle = gradient;
		context.fillRect(0, 0, width, height);
		flower(context, width / 2, height / 2 - 6, 54, PALETTE.blush, PALETTE.terracotta, 0.3);
		leaf(context, width / 2 + 10, height / 2 + 30, 60, 0.5, PALETTE.sage);
		fibres(context, width, height, 101, 1);
	});
}
