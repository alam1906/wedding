/// <reference path="../pb_data/types.d.ts" />
// Extend the select field only. Do not modify weddings or their selected themes.
migrate(
	(app) => {
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = [...new Set([...field.values, 'semesta'])];
		return app.save(collection);
	},
	(app) => {
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = field.values.filter((key) => key !== 'semesta');
		return app.save(collection);
	}
);
