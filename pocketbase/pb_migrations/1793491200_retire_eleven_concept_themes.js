/// <reference path="../pb_data/types.d.ts" />
// Eleven older concept themes were removed from the catalog. Move weddings that still use them to the
// closest current design, then drop the retired keys from the select field.
const RETIRED_THEMES = {
	niskala: 'elegan-1',
	amerta: 'elegan-2',
	kristal: 'luxury-4',
	adikara: 'luxury-3',
	pusaka: 'luxury-5',
	retro: 'playful-3',
	komika: 'playful-2',
	warta: 'kreatif-3',
	folio: 'minimalist-1',
	sinema: 'kreatif-1',
	jelajah: 'kreatif-2'
};

migrate(
	(app) => {
		const retired = Object.keys(RETIRED_THEMES);
		const filter = retired.map((key) => 'theme = ' + JSON.stringify(key)).join(' || ');
		const records = app.findRecordsByFilter('weddings', filter, '', 0, 0);
		// Skip record hooks: this is a catalog move, not a user edit, so tier checks must not block it.
		const raw = app.unsafeWithoutHooks();
		for (const record of records) {
			record.set('theme', RETIRED_THEMES[record.getString('theme')]);
			raw.save(record);
		}

		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = field.values.filter((key) => !retired.includes(key));
		return app.save(collection);
	},
	() => {
		throw new Error(
			'Retiring the eleven concept themes is forward-only. Restore the pre-migration backup to roll back.'
		);
	}
);
