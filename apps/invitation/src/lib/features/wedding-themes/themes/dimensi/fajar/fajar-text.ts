import { CanvasTexture, SRGBColorSpace } from 'three';

// Canvas lettering for the balloon banner, envelope monograms, postcards and tags.

export const DISPLAY_FONT = "'Dimensi Fraunces', 'Fraunces', Georgia, serif";
export const SCRIPT_FONT = "'Dimensi Parisienne', 'Parisienne', 'Brush Script MT', cursive";
export const SANS_FONT = "'Dimensi Nunito Sans', 'Nunito Sans', system-ui, sans-serif";

const TAU = Math.PI * 2;
const PLUM = '#3b2440';
const CORAL = '#ff8c7a';
const CORAL_DEEP = '#e0634c';
const GOLD = '#e9b949';
const CREAM = '#fff8f2';

export function fontsReady(): Promise<void> {
	const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
	if (!fonts?.load) return Promise.resolve();
	return Promise.all([
		fonts.load("600 80px 'Dimensi Fraunces'"),
		fonts.load("80px 'Dimensi Parisienne'"),
		fonts.load("700 40px 'Dimensi Nunito Sans'")
	]).then(
		() => undefined,
		() => undefined
	);
}

export type Painted = { texture: CanvasTexture; redraw: () => void };

export function paintedTexture(
	width: number,
	height: number,
	draw: (context: CanvasRenderingContext2D, width: number, height: number) => void
): Painted {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	const redraw = () => {
		if (!context) return;
		context.save();
		context.clearRect(0, 0, width, height);
		draw(context, width, height);
		context.restore();
		texture.needsUpdate = true;
	};
	redraw();
	return { texture, redraw };
}

function spacing(context: CanvasRenderingContext2D, value: string) {
	(context as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = value;
}

/** Largest font size (<= max) at which `measure` fits in `width`. */
function fit(measure: (size: number) => number, max: number, width: number) {
	const natural = measure(max);
	return natural <= width ? max : Math.max(8, Math.floor((max * width) / natural));
}

/** "Groom & Bride" with a script ampersand, centred at (x, y). */
function drawNames(
	context: CanvasRenderingContext2D,
	groom: string,
	bride: string,
	x: number,
	y: number,
	maxSize: number,
	width: number,
	ink = PLUM,
	amp = CORAL_DEEP
) {
	const measure = (size: number) => {
		context.font = `600 ${size}px ${DISPLAY_FONT}`;
		const names = context.measureText(groom).width + context.measureText(bride).width;
		context.font = `${size * 1.15}px ${SCRIPT_FONT}`;
		return names + context.measureText(' & ').width + size * 0.2;
	};
	const size = fit(measure, maxSize, width);
	context.font = `600 ${size}px ${DISPLAY_FONT}`;
	const groomWidth = context.measureText(groom).width;
	const brideWidth = context.measureText(bride).width;
	context.font = `${size * 1.15}px ${SCRIPT_FONT}`;
	const ampWidth = context.measureText(' & ').width + size * 0.2;
	let cursor = x - (groomWidth + brideWidth + ampWidth) / 2;
	context.textBaseline = 'alphabetic';
	context.textAlign = 'left';
	context.fillStyle = ink;
	context.font = `600 ${size}px ${DISPLAY_FONT}`;
	context.fillText(groom, cursor, y);
	cursor += groomWidth;
	context.fillStyle = amp;
	context.font = `${size * 1.15}px ${SCRIPT_FONT}`;
	context.fillText(' & ', cursor + size * 0.1, y + size * 0.04);
	cursor += ampWidth;
	context.fillStyle = ink;
	context.font = `600 ${size}px ${DISPLAY_FONT}`;
	context.fillText(bride, cursor, y);
	return size;
}

/** Swallow-tailed cloth banner that trails below the couple's balloon. */
export function drawBanner(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	text: { groom: string; bride: string; date: string }
) {
	const notch = height * 0.36;
	context.beginPath();
	context.moveTo(0, 0);
	context.lineTo(width, 0);
	context.lineTo(width - notch, height / 2);
	context.lineTo(width, height);
	context.lineTo(0, height);
	context.lineTo(notch, height / 2);
	context.closePath();
	const cloth = context.createLinearGradient(0, 0, 0, height);
	cloth.addColorStop(0, '#fffaf3');
	cloth.addColorStop(0.55, '#fff1e4');
	cloth.addColorStop(1, '#fbdccc');
	context.fillStyle = cloth;
	context.fill();
	context.save();
	context.clip();
	context.fillStyle = CORAL;
	context.fillRect(0, 0, width, height * 0.1);
	context.fillRect(0, height * 0.9, width, height * 0.1);
	context.fillStyle = GOLD;
	context.fillRect(0, height * 0.1, width, height * 0.025);
	context.fillRect(0, height * 0.875, width, height * 0.025);
	context.setLineDash([height * 0.06, height * 0.045]);
	context.strokeStyle = 'rgba(255, 255, 255, 0.95)';
	context.lineWidth = height * 0.014;
	context.beginPath();
	context.moveTo(0, height * 0.05);
	context.lineTo(width, height * 0.05);
	context.moveTo(0, height * 0.95);
	context.lineTo(width, height * 0.95);
	context.stroke();
	context.restore();
	context.setLineDash([]);
	drawNames(
		context,
		text.groom,
		text.bride,
		width / 2,
		height * 0.6,
		height * 0.4,
		width - notch * 2 - height * 0.5
	);
	if (text.date) {
		const dateSize = Math.round(height * 0.085);
		context.font = `700 ${dateSize}px ${SANS_FONT}`;
		spacing(context, `${Math.round(dateSize * 0.32)}px`);
		context.textAlign = 'center';
		context.fillStyle = CORAL_DEEP;
		context.fillText(text.date.toUpperCase(), width / 2, height * 0.79);
		spacing(context, '0px');
	}
}

/** Round medallion sewn onto an envelope: "R & L" or a single initial. */
export function drawMonogram(
	context: CanvasRenderingContext2D,
	size: number,
	initials: string,
	ring = GOLD
) {
	const c = size / 2;
	context.beginPath();
	context.arc(c, c, c * 0.94, 0, TAU);
	context.fillStyle = CREAM;
	context.fill();
	context.lineWidth = size * 0.05;
	context.strokeStyle = ring;
	context.stroke();
	context.setLineDash([size * 0.022, size * 0.02]);
	context.lineWidth = size * 0.012;
	context.strokeStyle = CORAL;
	context.beginPath();
	context.arc(c, c, c * 0.76, 0, TAU);
	context.stroke();
	context.setLineDash([]);
	const parts = initials.split('&').map((part) => part.trim());
	context.textAlign = 'center';
	context.textBaseline = 'alphabetic';
	if (parts.length === 2) {
		context.fillStyle = PLUM;
		context.font = `600 ${size * 0.3}px ${DISPLAY_FONT}`;
		context.fillText(parts[0], c - size * 0.2, c + size * 0.09);
		context.fillText(parts[1], c + size * 0.2, c + size * 0.09);
		context.fillStyle = CORAL_DEEP;
		context.font = `${size * 0.26}px ${SCRIPT_FONT}`;
		context.fillText('&', c, c + size * 0.13);
	} else {
		context.fillStyle = PLUM;
		context.font = `600 ${size * 0.46}px ${DISPLAY_FONT}`;
		context.fillText(parts[0] ?? '', c, c + size * 0.15);
	}
	// Tiny heart under the letters.
	const hx = c;
	const hy = c + size * 0.27;
	const hs = size * 0.035;
	context.fillStyle = CORAL;
	context.beginPath();
	context.moveTo(hx, hy + hs);
	context.bezierCurveTo(
		hx - hs * 2,
		hy - hs * 0.4,
		hx - hs * 0.9,
		hy - hs * 1.8,
		hx,
		hy - hs * 0.6
	);
	context.bezierCurveTo(hx + hs * 0.9, hy - hs * 1.8, hx + hs * 2, hy - hs * 0.4, hx, hy + hs);
	context.fill();
}

/** Cream postcard with a caption strip, stamp and postmark (photo sits in the top window). */
export function drawPostcard(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	text: { groom: string; bride: string },
	windowBottom: number
) {
	context.fillStyle = '#fffaf2';
	context.fillRect(0, 0, width, height);
	// Paper grain.
	let seed = 7;
	for (let i = 0; i < 900; i++) {
		seed = (seed * 16807) % 2147483647;
		const x = (seed % 1000) / 1000;
		seed = (seed * 16807) % 2147483647;
		const y = (seed % 1000) / 1000;
		context.fillStyle = i % 2 ? 'rgba(190, 140, 110, 0.06)' : 'rgba(255, 255, 255, 0.5)';
		context.fillRect(x * width, y * height, 2, 2);
	}
	// Airmail edge.
	const stripe = width * 0.035;
	for (let x = -height; x < width + height; x += stripe * 2) {
		context.fillStyle = (Math.round(x / (stripe * 2)) & 1) === 0 ? CORAL : '#9fd3f5';
		context.beginPath();
		context.moveTo(x, height);
		context.lineTo(x + stripe, height);
		context.lineTo(x + stripe + height * 0.03, height - height * 0.03);
		context.lineTo(x + height * 0.03, height - height * 0.03);
		context.fill();
	}
	const stripY = windowBottom * height;
	const captionY = stripY + (height * 0.97 - stripY) * 0.62;
	context.save();
	drawNames(
		context,
		text.groom,
		text.bride,
		width * 0.42,
		captionY,
		height * 0.075,
		width * 0.66,
		PLUM,
		CORAL_DEEP
	);
	context.restore();
	// Stamp.
	const sw = width * 0.15;
	const sh = sw * 1.2;
	const sx = width * 0.8;
	const sy = stripY + (height * 0.97 - stripY - sh) / 2;
	context.fillStyle = '#ffffff';
	context.fillRect(sx - 4, sy - 4, sw + 8, sh + 8);
	const sky = context.createLinearGradient(0, sy, 0, sy + sh);
	sky.addColorStop(0, '#9fd3f5');
	sky.addColorStop(1, '#ffc9a8');
	context.fillStyle = sky;
	context.fillRect(sx, sy, sw, sh);
	context.fillStyle = CORAL;
	context.beginPath();
	context.ellipse(sx + sw / 2, sy + sh * 0.4, sw * 0.24, sw * 0.28, 0, 0, TAU);
	context.fill();
	context.fillStyle = '#a8673a';
	context.fillRect(sx + sw / 2 - sw * 0.07, sy + sh * 0.72, sw * 0.14, sw * 0.12);
	// Postmark.
	context.strokeStyle = 'rgba(59, 36, 64, 0.35)';
	context.lineWidth = 2;
	context.beginPath();
	context.arc(sx - sw * 0.1, sy + sh * 0.55, sw * 0.42, 0, TAU);
	context.stroke();
	for (let i = 0; i < 3; i++) {
		const y = sy + sh * 0.35 + i * sw * 0.14;
		context.beginPath();
		for (let x = 0; x <= sw * 0.9; x += 4) {
			const px = sx - sw * 0.75 + x;
			const py = y + Math.sin(x * 0.12) * 3;
			if (x === 0) context.moveTo(px, py);
			else context.lineTo(px, py);
		}
		context.stroke();
	}
}

/** Placeholder shown while a photo loads or when it cannot be loaded. */
export function drawPhotoPlaceholder(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	initials: string
) {
	const sky = context.createLinearGradient(0, 0, 0, height);
	sky.addColorStop(0, '#9fd3f5');
	sky.addColorStop(0.6, '#ffd9c4');
	sky.addColorStop(1, '#ffc9a8');
	context.fillStyle = sky;
	context.fillRect(0, 0, width, height);
	context.fillStyle = 'rgba(255, 248, 242, 0.85)';
	for (let i = 0; i < 4; i++) {
		context.beginPath();
		context.ellipse(width * (0.15 + i * 0.25), height * 0.92, width * 0.2, height * 0.1, 0, 0, TAU);
		context.fill();
	}
	const bx = width / 2;
	const by = height * 0.42;
	const br = width * 0.18;
	context.fillStyle = CORAL;
	context.beginPath();
	context.moveTo(bx, by + br * 1.6);
	context.bezierCurveTo(
		bx - br * 1.6,
		by + br * 0.6,
		bx - br * 1.2,
		by - br * 1.2,
		bx,
		by - br * 1.2
	);
	context.bezierCurveTo(
		bx + br * 1.2,
		by - br * 1.2,
		bx + br * 1.6,
		by + br * 0.6,
		bx,
		by + br * 1.6
	);
	context.fill();
	context.fillStyle = '#a8673a';
	context.fillRect(bx - br * 0.2, by + br * 1.85, br * 0.4, br * 0.32);
	context.fillStyle = PLUM;
	context.textAlign = 'center';
	context.font = `600 ${width * 0.1}px ${DISPLAY_FONT}`;
	context.fillText(initials, bx, height * 0.17);
}

/** Paper tag tied to the gift box. */
export function drawGiftTag(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	text: { initials: string; date: string }
) {
	const r = height * 0.18;
	context.fillStyle = CREAM;
	context.beginPath();
	context.moveTo(height * 0.35, 0);
	context.lineTo(width - r, 0);
	context.arcTo(width, 0, width, r, r);
	context.lineTo(width, height - r);
	context.arcTo(width, height, width - r, height, r);
	context.lineTo(height * 0.35, height);
	context.lineTo(0, height / 2);
	context.closePath();
	context.fill();
	context.strokeStyle = GOLD;
	context.lineWidth = height * 0.05;
	context.stroke();
	context.fillStyle = CORAL;
	context.beginPath();
	context.arc(height * 0.3, height / 2, height * 0.08, 0, TAU);
	context.fill();
	context.textAlign = 'center';
	context.fillStyle = PLUM;
	context.font = `600 ${height * 0.34}px ${DISPLAY_FONT}`;
	context.fillText(text.initials, width * 0.58, height * 0.52);
	if (text.date) {
		const size = height * 0.13;
		context.font = `700 ${size}px ${SANS_FONT}`;
		context.fillStyle = CORAL_DEEP;
		const measure = (s: number) => {
			context.font = `700 ${s}px ${SANS_FONT}`;
			return context.measureText(text.date).width;
		};
		const fitted = fit(measure, size, width * 0.62);
		context.font = `700 ${fitted}px ${SANS_FONT}`;
		context.fillText(text.date, width * 0.58, height * 0.78);
	}
}

/** Soft radial glow used for the burner flare and the sun sparkle. */
export function drawGlow(
	context: CanvasRenderingContext2D,
	size: number,
	stops: [number, string][]
) {
	const gradient = context.createRadialGradient(
		size / 2,
		size / 2,
		0,
		size / 2,
		size / 2,
		size / 2
	);
	for (const [offset, color] of stops) gradient.addColorStop(offset, color);
	context.fillStyle = gradient;
	context.fillRect(0, 0, size, size);
}
