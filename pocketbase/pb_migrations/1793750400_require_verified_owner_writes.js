/// <reference path="../pb_data/types.d.ts" />

// The web app asks for email verification, but the record API did not, so an
// account with a throwaway email could publish an invitation and upload photos
// directly. Owner writes now require a verified email, weddings are only created
// by the provision route (which already checks verification), and upload and
// batch sizes are capped closer to what the editor actually sends.
const VERIFIED = ' && @request.auth.verified = true';
const OWNER_WRITES = {
	weddings: {
		createRule: null,
		updateRule:
			'@request.auth.id != "" && owner = @request.auth.id && @request.body.owner:changed = false && @request.body.plan_tier:changed = false',
		deleteRule: '@request.auth.id != "" && owner = @request.auth.id'
	},
	guests: {
		createRule:
			'@request.auth.id != "" && @collection.weddings.id ?= @request.body.wedding && @collection.weddings.owner ?= @request.auth.id',
		updateRule:
			'@request.auth.id != "" && wedding.owner = @request.auth.id && @request.body.wedding:changed = false',
		deleteRule: '@request.auth.id != "" && wedding.owner = @request.auth.id'
	},
	wedding_stories: {
		createRule:
			'@request.auth.id != "" && @collection.weddings.id ?= @request.body.wedding && @collection.weddings.owner ?= @request.auth.id',
		updateRule:
			'@request.auth.id != "" && wedding.owner = @request.auth.id && @request.body.wedding:changed = false',
		deleteRule: '@request.auth.id != "" && wedding.owner = @request.auth.id'
	}
};
const LEGACY_WEDDING_CREATE_RULE =
	'@request.auth.id != "" && @request.body.owner = @request.auth.id && @request.body.plan_tier = "free"';
// The editor resizes photos to at most 1920px WebP before upload (well under 1 MB).
const UPLOAD_FIELDS = [
	['weddings', ['cover', 'groom_photo', 'bride_photo', 'gallery']],
	['wedding_stories', ['image']],
	['users', ['avatar']]
];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const LEGACY_MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_BATCH_BYTES = 32 * 1024 * 1024;
const LEGACY_MAX_BATCH_BYTES = 128 * 1024 * 1024;

function setUploadLimit(app, bytes) {
	for (const [collectionName, fields] of UPLOAD_FIELDS) {
		const collection = app.findCollectionByNameOrId(collectionName);
		for (const fieldName of fields) {
			const field = collection.fields.getByName(fieldName);
			if (field) field.maxSize = bytes;
		}
		app.save(collection);
	}
}

migrate(
	(app) => {
		for (const [name, rules] of Object.entries(OWNER_WRITES)) {
			const collection = app.findCollectionByNameOrId(name);
			for (const [key, rule] of Object.entries(rules)) {
				collection[key] = rule === null ? null : rule + VERIFIED;
			}
			app.save(collection);
		}
		setUploadLimit(app, MAX_UPLOAD_BYTES);
		const settings = app.settings();
		settings.batch.maxBodySize = MAX_BATCH_BYTES;
		app.save(settings);
	},
	(app) => {
		for (const [name, rules] of Object.entries(OWNER_WRITES)) {
			const collection = app.findCollectionByNameOrId(name);
			for (const [key, rule] of Object.entries(rules)) {
				collection[key] = rule === null ? LEGACY_WEDDING_CREATE_RULE : rule;
			}
			app.save(collection);
		}
		setUploadLimit(app, LEGACY_MAX_UPLOAD_BYTES);
		const settings = app.settings();
		settings.batch.maxBodySize = LEGACY_MAX_BATCH_BYTES;
		app.save(settings);
	}
);
