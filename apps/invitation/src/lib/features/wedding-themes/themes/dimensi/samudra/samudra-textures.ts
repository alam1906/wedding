// Canvas-drawn textures: glows, the pearl bloom, sand writing masks and glowing initials.
import { CanvasTexture, NoColorSpace, SRGBColorSpace } from 'three';

export const FONT_DISPLAY = '"Dimensi Cormorant Garamond", "Cormorant Garamond", Georgia, serif';
export const FONT_SCRIPT = '"Dimensi Beau Rivage", "Beau Rivage", "Brush Script MT", cursive';

function surface(width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return { canvas, context: canvas.getContext('2d') };
}

function colorTexture(canvas: HTMLCanvasElement) {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	return texture;
}

export function glowTexture(stops: Array<[number, string]>, size = 256) {
	const { canvas, context } = surface(size, size);
	if (context) {
		const half = size / 2;
		const gradient = context.createRadialGradient(half, half, 0, half, half, half);
		for (const [offset, color] of stops) gradient.addColorStop(offset, color);
		context.fillStyle = gradient;
		context.fillRect(0, 0, size, size);
	}
	return colorTexture(canvas);
}

/** Pearl climax: warm core, soft halo and slender light rays. */
export function bloomTexture() {
	const size = 512;
	const { canvas, context } = surface(size, size);
	if (context) {
		const half = size / 2;
		const halo = context.createRadialGradient(half, half, 0, half, half, half);
		halo.addColorStop(0, 'rgba(255,255,255,1)');
		halo.addColorStop(0.08, 'rgba(255,246,236,0.9)');
		halo.addColorStop(0.25, 'rgba(255,214,206,0.35)');
		halo.addColorStop(0.55, 'rgba(140,235,224,0.1)');
		halo.addColorStop(1, 'rgba(0,0,0,0)');
		context.fillStyle = halo;
		context.fillRect(0, 0, size, size);
		context.save();
		context.translate(half, half);
		context.globalCompositeOperation = 'lighter';
		for (let i = 0; i < 12; i++) {
			context.rotate((Math.PI * 2) / 12 + (i % 2 ? 0.08 : -0.05));
			const length = half * (i % 2 ? 0.62 : 0.95);
			const ray = context.createLinearGradient(0, 0, length, 0);
			ray.addColorStop(0, 'rgba(255,250,240,0.55)');
			ray.addColorStop(1, 'rgba(255,250,240,0)');
			context.fillStyle = ray;
			context.beginPath();
			context.moveTo(0, -6);
			context.lineTo(length, 0);
			context.lineTo(0, 6);
			context.closePath();
			context.fill();
		}
		context.restore();
	}
	return colorTexture(canvas);
}

/** White disc with a soft edge, used as alphaMap for photos inside bubbles. */
export function softDiscMask() {
	const size = 256;
	const { canvas, context } = surface(size, size);
	if (context) {
		const half = size / 2;
		const gradient = context.createRadialGradient(half, half, 0, half, half, half);
		gradient.addColorStop(0, '#fff');
		gradient.addColorStop(0.86, '#fff');
		gradient.addColorStop(0.97, '#000');
		gradient.addColorStop(1, '#000');
		context.fillStyle = gradient;
		context.fillRect(0, 0, size, size);
	}
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = NoColorSpace;
	return texture;
}

/** Placeholder for photos that are still loading or cannot be loaded (cross-origin). */
export function placeholderTexture() {
	const size = 256;
	const { canvas, context } = surface(size, size);
	if (context) {
		const gradient = context.createLinearGradient(0, 0, size, size);
		gradient.addColorStop(0, '#5fd3c8');
		gradient.addColorStop(0.55, '#0e7c86');
		gradient.addColorStop(1, '#06324a');
		context.fillStyle = gradient;
		context.fillRect(0, 0, size, size);
		const pearl = context.createRadialGradient(112, 112, 4, 128, 128, 34);
		pearl.addColorStop(0, '#ffffff');
		pearl.addColorStop(0.5, '#f5f1ea');
		pearl.addColorStop(1, 'rgba(255,190,180,0.0)');
		context.fillStyle = pearl;
		context.beginPath();
		context.arc(128, 128, 34, 0, Math.PI * 2);
		context.fill();
	}
	return colorTexture(canvas);
}

function fitFont(
	context: CanvasRenderingContext2D,
	text: string,
	family: string,
	style: string,
	start: number,
	maxWidth: number
) {
	let size = start;
	context.font = `${style} ${size}px ${family}`;
	while (size > 18 && context.measureText(text).width > maxWidth) {
		size -= 4;
		context.font = `${style} ${size}px ${family}`;
	}
	return size;
}

/** Grayscale mask of letters traced into the sand (white = groove). Redrawable once fonts load. */
export function sandWritingTexture(text: string, script: boolean, aspect: number) {
	const width = 1024;
	const height = Math.round(width / aspect);
	const { canvas, context } = surface(width, height);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = NoColorSpace;
	const draw = () => {
		if (!context) return;
		context.fillStyle = '#000';
		context.fillRect(0, 0, width, height);
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		const family = script ? FONT_SCRIPT : FONT_DISPLAY;
		const style = script ? '400' : 'italic 600';
		fitFont(context, text, family, style, Math.round(height * (script ? 0.66 : 0.5)), width * 0.9);
		context.fillStyle = '#fff';
		context.filter = 'blur(3px)';
		context.fillText(text, width / 2, height * 0.54);
		context.filter = 'none';
		texture.needsUpdate = true;
	};
	draw();
	return { texture, draw };
}

/** Bioluminescent initials with the date, drawn on transparent canvas for additive blending. */
export function initialsTexture(initials: string, date: string) {
	const width = 1024;
	const height = 512;
	const { canvas, context } = surface(width, height);
	const texture = colorTexture(canvas);
	const draw = () => {
		if (!context) return;
		context.clearRect(0, 0, width, height);
		context.textAlign = 'center';
		context.textBaseline = 'middle';
		const [first = '', second = ''] = initials.split('&').map((part) => part.trim());
		const passes: Array<[string, number]> = [
			['rgba(95,211,200,0.55)', 36],
			['rgba(160,240,232,0.6)', 14],
			['rgba(255,252,246,1)', 0]
		];
		context.font = `italic 500 230px ${FONT_DISPLAY}`;
		const gap = 120;
		for (const [color, blur] of passes) {
			context.shadowColor = blur ? color : 'transparent';
			context.shadowBlur = blur;
			context.fillStyle = color;
			context.font = `italic 500 230px ${FONT_DISPLAY}`;
			context.fillText(first, width / 2 - gap, height * 0.42);
			context.fillText(second, width / 2 + gap, height * 0.42);
			context.font = `400 170px ${FONT_SCRIPT}`;
			context.fillStyle = blur ? color : 'rgba(255,170,160,1)';
			context.fillText('&', width / 2, height * 0.46);
		}
		context.shadowBlur = 12;
		context.shadowColor = 'rgba(95,211,200,0.7)';
		context.fillStyle = 'rgba(235,252,248,0.92)';
		fitFont(context, date.toUpperCase(), FONT_DISPLAY, '600', 40, width * 0.8);
		if ('letterSpacing' in context) context.letterSpacing = '8px';
		context.fillText(date.toUpperCase(), width / 2, height * 0.8);
		if ('letterSpacing' in context) context.letterSpacing = '0px';
		context.shadowBlur = 0;
		texture.needsUpdate = true;
	};
	draw();
	return { texture, draw };
}
