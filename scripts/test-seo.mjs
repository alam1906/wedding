// Build first. These tests inspect the actual static HTML, not client-side mocks.
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import {
	marketingPages,
	SITE_URL,
	serializeJsonLd
} from '../apps/web/src/lib/features/landing/model/seo.ts';

const root = path.resolve(import.meta.dirname, '..');
const build = path.join(root, 'apps/web/build');
const titles = new Set();
const descriptions = new Set();
for (const [route, metadata] of Object.entries(marketingPages)) {
	const html = await readFile(
		path.join(build, route === '/' ? 'index.html' : `${route.slice(1)}.html`),
		'utf8'
	);
	assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${route}: one initial H1`);
	assert.ok(html.includes('<main'), `${route}: initial main content`);
	assert.ok(html.includes(`<title>${metadata.title}</title>`), `${route}: initial title`);
	assert.ok(html.includes(`name="description" content="${metadata.description}"`));
	assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${route}"`));
	assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
	assert.equal((html.match(/name="robots"/g) || []).length, 1);
	assert.ok(!html.includes('noindex'), `${route}: indexable`);
	assert.ok(html.includes(`property="og:url" content="${SITE_URL}${route}"`));
	assert.ok(html.includes('property="og:image"'));
	const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
	assert.equal(schemas.length, 1);
	const schema = JSON.parse(schemas[0][1]);
	assert.equal(schema.url, `${SITE_URL}${route}`);
	assert.equal(schema.description, metadata.description);
	assert.ok(!schema.aggregateRating && !schema.offers, 'No invented reviews or prices');
	titles.add(metadata.title);
	descriptions.add(metadata.description);
	for (const [, image] of html.matchAll(/<img[^>]+src="([^"?#]+)"/g)) {
		if (image.startsWith('/')) await access(path.join(build, image.slice(1)));
	}
	console.log(`PASS ${route}: initial HTML, unique metadata, canonical, JSON-LD, image assets`);
}
assert.equal(titles.size, Object.keys(marketingPages).length);
assert.equal(descriptions.size, Object.keys(marketingPages).length);
const sitemap = await readFile(path.join(build, 'sitemap.xml'), 'utf8');
assert.deepEqual(
	[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
	Object.keys(marketingPages).map((route) => SITE_URL + route)
);
assert.ok(!sitemap.includes('<lastmod>'), 'No fabricated modification dates');
const robots = await readFile(path.join(build, 'robots.txt'), 'utf8');
assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`));
assert.doesNotMatch(robots, /Disallow:\s*\//, 'Do not block crawling of noindex pages');
assert.match(
	await readFile(path.join(build, '404.html'), 'utf8'),
	/name="robots" content="noindex, nofollow"/
);
const dangerousCopy = { text: '</script><script>alert(1)</script> & < > "' };
assert.deepEqual(JSON.parse(serializeJsonLd(dangerousCopy)), dangerousCopy);
assert.doesNotMatch(serializeJsonLd(dangerousCopy), /[<&]/);
console.log('PASS sitemap allowlist, robots, 404, and safe JSON-LD roundtrip');
