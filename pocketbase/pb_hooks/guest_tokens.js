var RSVP_TOKEN_ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
var RSVP_TOKEN_LENGTH = 6;
var RSVP_TOKEN_ATTEMPTS = 20;

// Short tokens keep invitation links tidy. They are only safe because the
// server picks them (no uniqueness probing) and wrong guesses are capped per
// wedding in rsvp_guard.js.
function newRsvpToken(app) {
	for (var attempt = 0; attempt < RSVP_TOKEN_ATTEMPTS; attempt++) {
		var token = $security.randomStringWithAlphabet(RSVP_TOKEN_LENGTH, RSVP_TOKEN_ALPHABET);
		try {
			app.findFirstRecordByData('guests', 'rsvp_token', token);
		} catch {
			return token;
		}
	}
	throw new ApiError(503, 'Token RSVP unik gagal dibuat. Silakan coba lagi.');
}

module.exports = { newRsvpToken: newRsvpToken };
