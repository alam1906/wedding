/* eslint-disable @typescript-eslint/no-require-imports */

// RSVP tokens are always generated here, never by the browser. If owners could
// choose tokens, the global unique index would tell them whether a guessed
// token already belongs to a guest of another wedding.
onRecordCreateRequest(function (e) {
	if (!e.hasSuperuserAuth() || !e.record.getString('rsvp_token')) {
		e.record.set('rsvp_token', require(__hooks + '/guest_tokens.js').newRsvpToken(e.app));
	}
	e.next();
}, 'guests');

onRecordUpdateRequest(function (e) {
	if (
		!e.hasSuperuserAuth() &&
		e.record.getString('rsvp_token') !== e.record.original().getString('rsvp_token')
	) {
		throw new BadRequestError('Token RSVP tidak dapat diubah.');
	}
	e.next();
}, 'guests');
