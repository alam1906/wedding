/**
 * Shared Islamic wording for the Islami themes (Sakinah, Andalusia, Hilal). Keep Arabic text here so every theme
 * renders the same, verified spelling. Render Arabic with `lang="ar" dir="rtl"` and an Arabic-capable font.
 */

export const BASMALAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

export const SALAM_OPENING = {
	arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
	latin: "Assalamu'alaikum Warahmatullahi Wabarakatuh"
};

export const SALAM_CLOSING = {
	arabic: 'وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
	latin: "Wassalamu'alaikum Warahmatullahi Wabarakatuh"
};

/** Doa for newlyweds, HR. Abu Dawud & At-Tirmidzi. */
export const DOA_PENGANTIN = {
	arabic: 'بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
	translation:
		'Semoga Allah memberkahimu dan menetapkan keberkahan atasmu, serta mengumpulkan kalian berdua dalam kebaikan.',
	source: 'HR. Abu Dawud & At-Tirmidzi'
};

/** Q.S. Ar-Rum: 21 — the demo quote is its Indonesian translation (Kemenag). */
export const AYAT_AR_RUM_21 = {
	arabic:
		'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِقَوْمٍ يَتَفَكَّرُونَ',
	source: 'Q.S. Ar-Rum: 21'
};

const normalize = (value: string) =>
	value
		.toLowerCase()
		.replace(/[^a-z]+/g, ' ')
		.trim();

/**
 * Returns the Arabic ayat + citation when the couple's quote is (a translation of) Q.S. Ar-Rum: 21, so the theme
 * can show the Arabic text above it. Any other quote returns `null` and is shown on its own — never pair a custom
 * quote with an ayat it does not translate.
 */
export function matchAyat(quote: string | null | undefined) {
	if (!quote) return null;
	const text = normalize(quote);
	const isArRum =
		text.includes('ar rum') ||
		text.includes('ar ruum') ||
		(text.includes('pasangan pasangan untukmu') && text.includes('kasih dan sayang'));
	return isArRum ? AYAT_AR_RUM_21 : null;
}

/** Quote text without a trailing citation the couple may have typed, e.g. "(QS. Ar-Rum: 21)". */
export function stripCitation(quote: string) {
	return quote
		.replace(/[\s\-–—]*\(?\s*q\.?\s*s\.?\s*ar[\s-]*ru+m\s*[:.]?\s*21\s*\)?\s*\.?\s*$/i, '')
		.trim();
}
