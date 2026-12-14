// Each story can carry a photo, so an unbounded count is unbounded storage.
// Count and insert in one transaction so concurrent or batched creates cannot
// overshoot. Keep MAX_STORIES in sync with the editor (user/data page).
onRecordCreateExecute(function (e) {
	var MAX_STORIES = 20;
	var originalApp = e.app;
	try {
		originalApp.runInTransaction(function (txApp) {
			e.app = txApp;
			var count = new DynamicModel({ total: 0 });
			txApp
				.db()
				.newQuery('SELECT COUNT(*) AS total FROM wedding_stories WHERE wedding = {:wedding}')
				.bind({ wedding: e.record.getString('wedding') })
				.one(count);
			if (count.total >= MAX_STORIES) {
				throw new BadRequestError('Batas kisah cinta tercapai.', {
					wedding: new ValidationError(
						'story_limit_reached',
						'Maksimal ' + MAX_STORIES + ' kisah cinta per undangan.'
					)
				});
			}
			e.next();
		});
	} finally {
		e.app = originalApp;
	}
}, 'wedding_stories');
