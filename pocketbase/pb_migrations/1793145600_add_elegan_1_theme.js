/// <reference path="../pb_data/types.d.ts" />
// Extend the select field only. Do not modify weddings or their selected themes.
migrate(
	(app) => {
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = [...new Set([...field.values, 'elegan-1'])];
		return app.save(collection);
	},
	(app) => {
		const filter = 'theme = ' + JSON.stringify('elegan-1');
		if (app.findRecordsByFilter('weddings', filter, '', 1, 0).length) {
			throw new Error(
				'elegan-1 is in use. Choose another theme for those weddings before reverting.'
			);
		}
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = field.values.filter((key) => key !== 'elegan-1');
		return app.save(collection);
	}
);
