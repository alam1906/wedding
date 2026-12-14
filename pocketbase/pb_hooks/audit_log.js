// Superuser changes are recorded in the same transaction as the change itself,
// so a change is never saved without its audit entry (and vice versa).
//
// PocketBase loads hook files in no fixed order, so the generic hooks in
// 00_audit_log.pb.js cannot rely on wrapping hooks that respond without calling
// e.next(). Those hooks call audited() themselves and are listed in EXPLICIT.
var AUDIT = 'audit_logs';
var EXPLICIT = {
	'update:affiliate_payouts': true,
	'update:affiliate_commissions': true,
	'delete:users': true
};

function snapshot(app, record) {
	try {
		return app.findRecordById(record.collection().id, record.id).publicExport();
	} catch (error) {
		// Deleted (or not yet created) records have no state to record.
		if (String(error).indexOf('no rows') < 0) throw error;
		return null;
	}
}

function write(app, e, action, before, after) {
	var entry = new Record(app.findCollectionByNameOrId(AUDIT));
	entry.set('actor_id', e.auth.id);
	entry.set('actor_email', e.auth.getString('email'));
	entry.set('action', action);
	entry.set('target_collection', e.record.collection().name);
	entry.set('record_id', e.record.id);
	entry.set('before', before);
	entry.set('after', after);
	app.save(entry);
}

// Runs change(txApp) and, for superusers, records the before/after state of
// e.record in the same transaction. Returns change's result.
function audited(e, action, change) {
	var result;
	e.app.runInTransaction(function (txApp) {
		var superuser = e.hasSuperuserAuth();
		var before = superuser && action !== 'create' ? snapshot(txApp, e.record) : null;
		result = change(txApp);
		if (superuser)
			write(txApp, e, action, before, action === 'delete' ? null : snapshot(txApp, e.record));
	});
	return result;
}

function around(e, action) {
	var collection = e.record.collection().name;
	if (!e.hasSuperuserAuth() || collection === AUDIT || EXPLICIT[action + ':' + collection]) {
		return e.next();
	}
	var originalApp = e.app;
	try {
		audited(e, action, function (txApp) {
			e.app = txApp;
			e.next();
		});
	} finally {
		e.app = originalApp;
	}
}

module.exports = { around: around, audited: audited };
