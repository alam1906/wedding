/// <reference path="../pb_data/types.d.ts" />

// Published invitations could be listed in bulk by anyone, exposing every
// couple's names, addresses and event times. Anonymous visitors may now only
// list a wedding (or its stories) whose slug they already know, passed as the
// `?slug=` query parameter. Owners still list their own records, and viewing a
// record by its (unguessable) id is unchanged.
migrate(
	(app) => {
		const weddings = app.findCollectionByNameOrId('weddings');
		weddings.listRule =
			'(slug != "" && slug = @request.query.slug) || (@request.auth.id != "" && owner = @request.auth.id)';
		app.save(weddings);

		const stories = app.findCollectionByNameOrId('wedding_stories');
		stories.listRule =
			'(wedding.slug != "" && wedding.slug = @request.query.slug) || (@request.auth.id != "" && wedding.owner = @request.auth.id)';
		app.save(stories);
	},
	(app) => {
		const weddings = app.findCollectionByNameOrId('weddings');
		weddings.listRule = 'slug != "" || (@request.auth.id != "" && owner = @request.auth.id)';
		app.save(weddings);

		const stories = app.findCollectionByNameOrId('wedding_stories');
		stories.listRule =
			'wedding.slug != "" || (@request.auth.id != "" && wedding.owner = @request.auth.id)';
		app.save(stories);
	}
);
