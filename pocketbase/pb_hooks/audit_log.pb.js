/* eslint-disable @typescript-eslint/no-require-imports */
// Records superuser record changes (see audit_log.js). Hooks that respond
// without calling e.next() record their own changes via audited().

onRecordCreateRequest(function (e) {
	require(__hooks + '/audit_log.js').around(e, 'create');
});
onRecordUpdateRequest(function (e) {
	require(__hooks + '/audit_log.js').around(e, 'update');
});
onRecordDeleteRequest(function (e) {
	require(__hooks + '/audit_log.js').around(e, 'delete');
});

// Entries are append-only for everyone, superusers included.
onRecordCreateRequest(function () {
	throw new ForbiddenError('Audit log hanya ditulis oleh sistem.');
}, 'audit_logs');
onRecordUpdate(function () {
	throw new BadRequestError('Audit log tidak dapat diubah.');
}, 'audit_logs');
onRecordDelete(function () {
	throw new BadRequestError('Audit log tidak dapat dihapus.');
}, 'audit_logs');

// Keep superusers from removing the audit trail or the financial collections
// wholesale (collection delete, rule edits on the log, destructive imports).
onCollectionDeleteRequest(function (e) {
	var protectedNames = [
		'audit_logs',
		'payments',
		'affiliates',
		'affiliate_commissions',
		'affiliate_payouts'
	];
	if (protectedNames.indexOf(e.collection.name) >= 0) {
		throw new BadRequestError('Koleksi ' + e.collection.name + ' tidak dapat dihapus.');
	}
	e.next();
});
onCollectionUpdateRequest(function (e) {
	// Look up the stored name so a rename in the same request cannot slip past.
	if (e.app.findCollectionByNameOrId(e.collection.id).name === 'audit_logs') {
		throw new BadRequestError('Koleksi audit_logs tidak dapat diubah.');
	}
	e.next();
});
onCollectionsImportRequest(function (e) {
	if (e.deleteMissing) {
		throw new BadRequestError('Impor yang menghapus koleksi lain tidak diizinkan.');
	}
	e.next();
});
