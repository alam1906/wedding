/// <reference path="../pb_data/types.d.ts" />
// Extend the select field only. Do not modify weddings or their selected themes.
const ADDED = [
	'floral-1',
	'floral-2',
	'floral-3',
	'luxury-3',
	'luxury-4',
	'luxury-5',
	'kreatif-1',
	'kreatif-2',
	'kreatif-3'
];

migrate(
	(app) => {
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = [...new Set([...field.values, ...ADDED])];
		return app.save(collection);
	},
	(app) => {
		const filter = ADDED.map((key) => 'theme = ' + JSON.stringify(key)).join(' || ');
		if (app.findRecordsByFilter('weddings', filter, '', 1, 0).length) {
			throw new Error(
				'Floral, luxury or kreatif themes are in use. Choose another theme for those weddings before reverting.'
			);
		}
		const collection = app.findCollectionByNameOrId('weddings');
		const field = collection.fields.getByName('theme');
		field.values = field.values.filter((key) => !ADDED.includes(key));
		return app.save(collection);
	}
);
