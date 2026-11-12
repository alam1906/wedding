<script lang="ts">
	import { marketingPages, SITE_URL, serializeJsonLd, type MarketingPath } from '../model/seo.js';

	let { path }: { path: MarketingPath } = $props();
	const metadata = $derived(marketingPages[path]);
	const canonical = $derived(`${SITE_URL}${path}`);
	const structuredData = $derived({
		'@context': 'https://schema.org',
		'@type': path === '/' ? 'WebSite' : path === '/tema' ? 'CollectionPage' : 'WebPage',
		'@id': canonical,
		url: canonical,
		name: path === '/' ? 'Wedez' : metadata.title,
		description: metadata.description,
		inLanguage: 'id-ID',
		...(path === '/' ? {} : { isPartOf: { '@id': `${SITE_URL}/` } })
	});
</script>

<svelte:head>
	<title>{metadata.title}</title>
	<meta name="description" content={metadata.description} />
	<link rel="canonical" href={canonical} />
	<meta name="robots" content="index, follow, max-image-preview:large" />
	<meta name="theme-color" content="#fffaf1" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Wedez" />
	<meta property="og:locale" content="id_ID" />
	<meta property="og:title" content={metadata.title} />
	<meta property="og:description" content={metadata.description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={`${SITE_URL}/images/hero/digital-wedding-invitation.webp`} />
	<meta property="og:image:width" content="1499" />
	<meta property="og:image:height" content="1049" />
	<meta
		property="og:image:alt"
		content="Pratinjau undangan pernikahan Wedez pada laptop dan ponsel"
	/>
	<meta name="twitter:card" content="summary_large_image" />
	<svelte:element this={"script"} type="application/ld+json"
		>{serializeJsonLd(structuredData)}</svelte:element
	>
</svelte:head>
