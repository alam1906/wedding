import { marketingPages, SITE_URL } from '#lib/features/landing/model/seo.js';

export const prerender = true;

export function GET(): Response {
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(marketingPages)
	.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
	.join('\n')}
</urlset>`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
}
