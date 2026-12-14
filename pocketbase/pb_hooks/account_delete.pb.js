/* eslint-disable @typescript-eslint/no-require-imports */
routerAdd(
	'DELETE',
	'/api/wedez/account',
	function (e) {
		e.response.header().set('Cache-Control', 'no-store');
		var data = new DynamicModel({ confirmation: '' });
		e.bindBody(data);
		if (data.confirmation !== 'HAPUS') {
			throw new BadRequestError('Konfirmasi tidak sesuai. Ketik HAPUS untuk melanjutkan.');
		}
		require(__hooks + '/account_helpers.js').deleteAccount(e.app, e.auth.id);
		return e.json(200, { success: true });
	},
	$apis.requireAuth('users'),
	$apis.bodyLimit(1024)
);

// Only superusers can delete users (deleteRule is locked). Run the same flow as
// self-service deletion instead of PocketBase's plain cascade, which would leave
// orphaned payments without their invitation id and keep affiliate bank details.
onRecordDeleteRequest(function (e) {
	if (!e.hasSuperuserAuth()) return e.next();
	require(__hooks + '/audit_log.js').audited(e, 'delete', function (txApp) {
		require(__hooks + '/account_helpers.js').deleteAccount(txApp, e.record.id);
	});
	return e.noContent(204);
}, 'users');

// Invitations with payment history are removed only through account deletion,
// which archives the payments first. This applies to superusers too.
onRecordDeleteRequest(function (e) {
	if (e.app.countRecords('payments', $dbx.hashExp({ wedding: e.record.id })) > 0) {
		throw new BadRequestError(
			e.hasSuperuserAuth()
				? 'Undangan ini punya riwayat pembayaran. Hapus user pemiliknya agar pembayaran diarsipkan.'
				: 'Gunakan alur hapus akun untuk undangan dengan riwayat pembayaran.'
		);
	}
	e.next();
}, 'weddings');
