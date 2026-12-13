import type { Component, Snippet } from 'svelte';

/** A section heading: a playful eyebrow plus the Indonesian heading. */
export type CeriaTitle = { local: string; id: string };

export type CeriaSection =
	'couple' | 'events' | 'story' | 'gallery' | 'rsvp' | 'wishes' | 'gift' | 'closing';

export type CeriaCopy = {
	/** Small label under the open button, e.g. the theme mood. */
	label: string;
	/** Friendly greeting shown on the cover and hero. */
	greeting: string;
	/** Indonesian meaning of the greeting. */
	greetingMeaning: string;
	/** Short playful tagline for the celebration. */
	ceremony: string;
	/** Indonesian invitation paragraph shown after opening. */
	invitation: string;
	titles: Record<CeriaSection, CeriaTitle>;
	/** Closing phrase and its supporting line. */
	closing: string;
	closingMeaning: string;
};

export type CeriaFrameKind = 'portrait' | 'story';

/**
 * Original SVG artwork for one playful theme. Every component must be self-contained
 * (unique gradient/pattern ids via `$props.id()`), decorative and aria-hidden.
 */
export type CeriaArt = {
	/** Full-bleed illustration (viewBox 1440x900, preserveAspectRatio "xMidYMax slice"). */
	Scene: Component;
	/** Horizontal repeating band that fills its box (height = --c-band-height). */
	Pattern: Component;
	/** Small centred emblem/divider (viewBox 240x80). */
	Ornament: Component;
	/** Wraps a photo (or initial) in a regional frame shape. */
	Frame: Component<{ kind: CeriaFrameKind; children: Snippet }>;
	/** Small confetti/sticker piece: drifts across the page and explodes from the open button. */
	Particle?: Component<{ index: number }>;
};

export type CeriaTheme = {
	key: string;
	copy: CeriaCopy;
	art: CeriaArt;
	/** How many particles drift across the page (0 to disable). */
	particles?: number;
};
