/// <reference path="../pb_data/types.d.ts" />

// Append-only record of what superusers change through the API or PocketBase
// Admin (who, when, which record, before and after). Written only by
// pb_hooks/audit_log.pb.js; nobody can edit or delete entries via the API.
migrate(
	(app) => {
		const collection = new Collection({
			name: 'audit_logs',
			type: 'base',
			listRule: null,
			viewRule: null,
			createRule: null,
			updateRule: null,
			deleteRule: null,
			indexes: [
				'CREATE INDEX `idx_audit_logs_record` ON `audit_logs` (`target_collection`, `record_id`)',
				'CREATE INDEX `idx_audit_logs_created` ON `audit_logs` (`created`)'
			]
		});
		for (const field of [
			new TextField({ name: 'actor_id', max: 64 }),
			new TextField({ name: 'actor_email', max: 255 }),
			new SelectField({
				name: 'action',
				required: true,
				maxSelect: 1,
				values: ['create', 'update', 'delete']
			}),
			new TextField({ name: 'target_collection', required: true, max: 100 }),
			new TextField({ name: 'record_id', max: 64 }),
			new JSONField({ name: 'before', maxSize: 2 * 1024 * 1024 }),
			new JSONField({ name: 'after', maxSize: 2 * 1024 * 1024 }),
			new AutodateField({ name: 'created', onCreate: true })
		]) {
			collection.fields.add(field);
		}
		app.save(collection);
	},
	(app) => {
		app.delete(app.findCollectionByNameOrId('audit_logs'));
	}
);
