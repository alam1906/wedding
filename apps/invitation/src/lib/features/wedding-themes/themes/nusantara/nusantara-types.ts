import type { Component, Snippet } from 'svelte';

/** A section heading: a short phrase in the regional language plus its Indonesian heading. */
export type NusantaraTitle = { local: string; id: string };

export type NusantaraSection =
	'couple' | 'events' | 'story' | 'gallery' | 'rsvp' | 'wishes' | 'gift' | 'closing';

export type NusantaraCopy = {
	/** Culture and province, e.g. "Keraton Jawa · Jawa Tengah". */
	label: string;
	/** Well-known, non-religious regional greeting, e.g. "Sugeng Rawuh". */
	greeting: string;
	/** Indonesian meaning of the greeting. */
	greetingMeaning: string;
	/** Regional name for the wedding celebration, e.g. "Pahargyan Pawiwahan". */
	ceremony: string;
	/** Indonesian invitation paragraph shown after opening. */
	invitation: string;
	titles: Record<NusantaraSection, NusantaraTitle>;
	/** Regional closing phrase and its Indonesian meaning. */
	closing: string;
	closingMeaning: string;
};

export type NusantaraFrameKind = 'portrait' | 'story';

/**
 * Original SVG artwork for one region. Every component must be self-contained
 * (unique gradient/pattern ids via `$props.id()`), decorative and aria-hidden.
 */
export type NusantaraArt = {
	/** Full-bleed illustration (viewBox 1440x900, preserveAspectRatio "xMidYMax slice"). */
	Scene: Component;
	/** Horizontal repeating band that fills its box (height = --n-band-height). */
	Pattern: Component;
	/** Small centred emblem/divider (viewBox 240x80). */
	Ornament: Component;
	/** Wraps a photo (or initial) in a regional frame shape. */
	Frame: Component<{ kind: NusantaraFrameKind; children: Snippet }>;
	/** One door/curtain/gate leaf, drawn as the LEFT leaf; the engine mirrors it. */
	Curtain: Component<{ side: 'left' | 'right' }>;
	/** Optional small drifting element (petal, leaf, feather). */
	Particle?: Component<{ index: number }>;
};

export type NusantaraRegion = {
	key: string;
	copy: NusantaraCopy;
	art: NusantaraArt;
	/** How many particles drift across the page (0 to disable). */
	particles?: number;
};
