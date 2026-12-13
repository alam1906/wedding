/// <reference path="../pb_data/types.d.ts" />
// The minimalist catalog was rebuilt as three themes (minimalist-1..3). Move weddings that still use the
// retired minimalist-4..7 keys to the closest new design, then drop the retired keys from the select field.
const RETIRED_MINIMALIST = {
	'minimalist-4': 'minimalist-2',
	'minimalist-5': 'minimalist-3',
	'minimalist-6': 'minimalist-2',
	'minimalist-7': 'minimalist-1'
};

migrate(
	(app) => {
		const retired = Object.keys(RETIRED_MINIMALIST);
		const filter = retired.map((key) => 'theme = ' + JSON.stringify(key)).join(' || ');
		const records = app.findRecordsByFilter('weddings', filter, '', 0, 0);
		// Skip record hooks: this is a catalog move, not a user edit (and the targets are Free themes anyway).
		const raw = app.unsafeWithoutHooks();
		for (const record of records) {
			record.set('theme', RETIRED_MINIMALIST[record.getString('theme')]);
			raw.save(record);
		}

		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = field.values.filter((key) => !retired.includes(key));
		return app.save(collection);
	},
	() => {
		throw new Error(
			'Retiring minimalist-4..7 is forward-only. Restore the pre-migration backup to roll back.'
		);
	}
);
