/// <reference path="../pb_data/types.d.ts" />

// Production traffic arrives via Cloudflare -> Traefik -> PocketBase. Without a
// trusted header every request appears to come from Traefik, so each rate limit
// is shared by all visitors. Cloudflare puts the visitor's IP in
// CF-Connecting-IP (a single value, so no leftmost-IP parsing).
//
// This header is only trustworthy if the origin accepts web traffic from
// Cloudflare alone; otherwise clients can forge it to dodge rate limits.
// Requests without the header (local dev, tests) fall back to the socket IP.
migrate(
	(app) => {
		const settings = app.settings();
		settings.trustedProxy.headers = ['CF-Connecting-IP'];
		settings.trustedProxy.useLeftmostIP = false;
		app.save(settings);
	},
	(app) => {
		const settings = app.settings();
		settings.trustedProxy.headers = [];
		settings.trustedProxy.useLeftmostIP = false;
		app.save(settings);
	}
);
