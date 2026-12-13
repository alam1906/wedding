// Caps wrong RSVP tokens per wedding, independent of the caller's IP. With
// 6-letter tokens an attacker spreading guesses over many IPs would otherwise
// find a valid guest link within hours. While a wedding is locked, valid
// tokens are refused too; otherwise the lock would still answer guesses.
var MAX_FAILURES = 20;
var WINDOW_MS = 10 * 60 * 1000;

function storeKey(weddingId) {
	return 'wedez:rsvp-failures:' + weddingId;
}

// Values are plain strings: JS objects must not be shared between hook VMs.
function readState(app, weddingId) {
	var raw = app.store().get(storeKey(weddingId));
	if (typeof raw !== 'string') return null;
	var parts = raw.split(':');
	var state = { count: Number(parts[0]), start: Number(parts[1]) };
	if (!Number.isFinite(state.count) || !Number.isFinite(state.start)) return null;
	if (Date.now() - state.start >= WINDOW_MS) {
		app.store().remove(storeKey(weddingId));
		return null;
	}
	return state;
}

function assertNotLocked(app, weddingId) {
	var state = readState(app, weddingId);
	if (state && state.count >= MAX_FAILURES) {
		throw new ApiError(
			429,
			'Terlalu banyak percobaan tautan RSVP untuk undangan ini. Coba lagi dalam beberapa menit.'
		);
	}
}

function recordFailure(app, weddingId) {
	var state = readState(app, weddingId) || { count: 0, start: Date.now() };
	app.store().set(storeKey(weddingId), state.count + 1 + ':' + state.start);
}

// Resolves a public RSVP link. Unknown slugs and wrong tokens share one 404,
// but only wrong tokens for a real wedding count toward its lock.
function findGuest(app, slug, token) {
	var wedding;
	try {
		wedding = app.findFirstRecordByData('weddings', 'slug', slug);
	} catch {
		throw new NotFoundError('Tautan RSVP tidak ditemukan.');
	}

	assertNotLocked(app, wedding.id);

	var guest;
	try {
		guest = app.findFirstRecordByData('guests', 'rsvp_token', token);
	} catch {
		guest = null;
	}

	if (!guest || guest.getString('wedding') !== wedding.id) {
		recordFailure(app, wedding.id);
		throw new NotFoundError('Tautan RSVP tidak ditemukan.');
	}

	return guest;
}

module.exports = {
	assertNotLocked: assertNotLocked,
	recordFailure: recordFailure,
	findGuest: findGuest
};
