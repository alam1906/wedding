// Shared by self-service account deletion and superuser deletion in PocketBase
// Admin, so both keep financial history (payments are archived, never deleted)
// and wipe affiliate bank details the same way.
function deleteAccount(app, userId) {
	app.runInTransaction(function (txApp) {
		var user = txApp.findRecordById('users', userId);
		// Only the immutable owner relation decides which invitations are removed.
		var weddings = txApp.findRecordsByFilter('weddings', 'owner = {:user}', '', 0, 0, {
			user: userId
		});
		var affiliates = txApp.findRecordsByFilter('affiliates', 'user = {:user}', '', 0, 0, {
			user: userId
		});
		weddings.forEach(function (wedding) {
			if (
				txApp.countRecords(
					'payments',
					$dbx.exp("wedding = {:id} AND status IN ('pending', 'expired')", { id: wedding.id })
				) > 0
			) {
				throw new ApiError(
					409,
					'Masih ada pembayaran yang berjalan. Selesaikan pembayaran sebelum menghapus akun.'
				);
			}
		});
		affiliates.forEach(function (affiliate) {
			var id = affiliate.id;
			var unsettledCommissions = txApp.countRecords(
				'affiliate_commissions',
				$dbx.exp("affiliate = {:id} AND status IN ('available', 'reserved')", { id: id })
			);
			var activePayouts = txApp.countRecords(
				'affiliate_payouts',
				$dbx.exp("affiliate = {:id} AND status IN ('requested', 'processing')", { id: id })
			);
			var unpaidConversions = txApp.countRecords(
				'payments',
				$dbx.exp("affiliate = {:id} AND status != 'paid' AND commission_amount > 0", { id: id })
			);
			if (unsettledCommissions || activePayouts || unpaidConversions) {
				throw new ApiError(
					409,
					'Selesaikan pembayaran, komisi, dan pencairan affiliate sebelum menghapus akun. Hubungi admin jika perlu rekonsiliasi.'
				);
			}
		});

		weddings.forEach(function (wedding) {
			archiveWeddingPayments(txApp, wedding);
		});
		affiliates.forEach(function (affiliate) {
			affiliate.set('status', 'suspended');
			affiliate.set('user', '');
			['bank_name', 'account_number', 'account_name'].forEach(function (key) {
				affiliate.set(key, '');
			});
			txApp.save(affiliate);
		});
		user.set('wedding_id', '');
		txApp.save(user);
		weddings.forEach(function (wedding) {
			// PocketBase cascades stories/guests and removes their stored files.
			txApp.delete(wedding);
		});
		txApp.delete(user);
	});
}

// Detach, never delete, immutable financial records. Use bounded batches
// because each saved record stops matching this wedding filter.
function archiveWeddingPayments(txApp, wedding) {
	var payments;
	do {
		payments = txApp.findRecordsByFilter('payments', 'wedding = {:id}', '', 200, 0, {
			id: wedding.id
		});
		payments.forEach(function (payment) {
			payment.set('archived_wedding_id', wedding.id);
			payment.set('wedding', '');
			payment.set('checkout_lock', '');
			txApp.save(payment);
		});
	} while (payments.length);
}

module.exports = { deleteAccount: deleteAccount };
