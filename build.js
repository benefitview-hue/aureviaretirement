// Builds src/ into dist/. Files marked "draft: true" are skipped, and no menu links to them.
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const { marked } = require( 'marked' );

const SITE = process.env.SITE_URL || 'https://aureviaretirement.com';
const NAME = 'Aurevia Retirement';
const SRC = path.join( __dirname, 'src' );
const OUT = path.join( __dirname, 'dist' );

const esc = ( s ) => String( s ).replace( /[&<>"]/g, ( c ) => ( { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } )[ c ] );
const longDate = ( d ) => new Date( d + 'T00:00:00Z' ).toLocaleDateString( 'en-US', { dateStyle: 'long', timeZone: 'UTC' } );

function parse( file ) {
	const text = fs.readFileSync( file, 'utf8' ).replace( /\r\n/g, '\n' );
	const m = text.match( /^---\n([\s\S]*?)\n---\n([\s\S]*)$/ );
	if ( ! m ) {
		throw new Error( `${ file }: missing the --- settings block at the top` );
	}
	const meta = {};
	for ( const line of m[ 1 ].split( '\n' ).filter( Boolean ) ) {
		const i = line.indexOf( ':' );
		meta[ line.slice( 0, i ).trim() ] = line.slice( i + 1 ).trim().replace( /^"(.*)"$/, '$1' );
	}
	return { ...meta, draft: meta.draft === 'true', slug: path.basename( file, '.md' ), body: m[ 2 ], file };
}

function load( dir, required ) {
	return fs.readdirSync( path.join( SRC, dir ) )
		.filter( ( f ) => f.endsWith( '.md' ) )
		.map( ( f ) => parse( path.join( SRC, dir, f ) ) )
		.filter( ( d ) => ! d.draft )
		.map( ( d ) => {
			for ( const key of required ) {
				if ( ! d[ key ] ) {
					throw new Error( `${ d.file }: "${ key }" is missing` );
				}
			}
			if ( d.date && ! /^\d{4}-\d{2}-\d{2}$/.test( d.date ) ) {
				throw new Error( `${ d.file }: write the date as YYYY-MM-DD` );
			}
			if ( /\[(TO DO|DRAFT)/.test( d.body ) ) {
				throw new Error( `${ d.file }: finish the TO DO and DRAFT notes before publishing` );
			}
			return d;
		} );
}

const pages = load( 'pages', [ 'title', 'description' ] );
const posts = load( 'posts', [ 'title', 'date', 'topics', 'summary' ] )
	.map( ( p ) => ( { ...p, topics: p.topics.split( ',' ).map( ( t ) => t.trim() ), changed: p.rule_changed === 'true' } ) )
	.sort( ( a, b ) => b.date.localeCompare( a.date ) || a.slug.localeCompare( b.slug ) );
const has = ( slug ) => pages.some( ( p ) => p.slug === slug );
const urls = [];

const link = ( href, label, current ) => `<a href="${ href }"${ href === current ? ' aria-current="page"' : '' }>${ label }</a>`;

function layout( { url, title, description, main, scripts = [], jsonLd, type = 'website' } ) {
	const nav = [ [ '/check-my-date/', 'Check my date' ], [ '/news/', 'News' ], [ '/what-changed/', 'What changed' ], [ '/glossary/', 'Glossary' ] ];
	if ( has( 'alerts' ) ) {
		nav.push( [ '/alerts/', 'Alerts' ] );
	}
	const foot = [ [ 'about', 'About' ], [ 'book', 'Book a check-in' ], [ 'contact', 'Contact' ], [ 'privacy', 'Privacy' ], [ 'disclaimer', 'Disclaimer' ] ].filter( ( [ s ] ) => has( s ) );
	const full = url === '/' ? `${ NAME }: Texas teacher pensions in plain English` : `${ title } | ${ NAME }`;
	const canonical = url ? `\n<link rel="canonical" href="${ SITE }${ url }">\n<meta property="og:url" content="${ SITE }${ url }">` : '\n<meta name="robots" content="noindex">';
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${ esc( full ) }</title>
<meta name="description" content="${ esc( description ) }">${ canonical }
<meta property="og:title" content="${ esc( title ) }">
<meta property="og:description" content="${ esc( description ) }">
<meta property="og:type" content="${ type }">
<meta property="og:site_name" content="${ NAME }">
<meta name="theme-color" content="#10213F">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<link rel="alternate" type="application/rss+xml" title="${ NAME }" href="/feed.xml">${ jsonLd ? `\n<script type="application/ld+json">${ JSON.stringify( jsonLd ).replace( /</g, '\\u003c' ) }</script>` : '' }${ scripts.map( ( s ) => `\n<script src="/assets/${ s }" defer></script>` ).join( '' ) }
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
<a class="logo" href="/"><img src="/assets/logo-light.svg" width="190" height="49" alt="${ NAME } home"></a>
<nav aria-label="Main">${ nav.map( ( [ h, l ] ) => link( h, l, url ) ).join( '\n' ) }</nav>
</div></header>
<main id="main">
${ main }
</main>
<footer class="site-footer"><div class="wrap">
<p><strong>Independent. Not affiliated with TRS. We never sell your email.</strong></p>${ foot.length ? `\n<nav aria-label="Footer">${ foot.map( ( [ s, l ] ) => link( `/${ s }/`, l, url ) ).join( '\n' ) }</nav>` : '' }
<p>${ NAME } gives general information about public pensions. It is not financial, legal or tax advice, and it is not a government website. Rules change, and your own record decides your benefit. Confirm with your retirement system before you act.</p>
</div></footer>
</body>
</html>
`;
}

function write( file, text ) {
	const to = path.join( OUT, file );
	fs.mkdirSync( path.dirname( to ), { recursive: true } );
	fs.writeFileSync( to, text );
}

function page( opts ) {
	urls.push( { url: opts.url, date: opts.date } );
	write( path.join( opts.url, 'index.html' ), layout( opts ) );
}

const tags = ( p ) => `<p class="meta"><time datetime="${ p.date }">${ longDate( p.date ) }</time>${ p.topics.map( ( t ) => ` <span class="tag">${ esc( t ) }</span>` ).join( '' ) }${ p.changed ? ' <span class="tag changed">Rule changed</span>' : '' }</p>`;
const list = ( items, h, empty ) => items.length
	? `<ul class="news">${ items.map( ( p ) => `<li>${ tags( p ) }\n<${ h }><a href="/news/${ p.slug }/">${ esc( p.title ) }</a></${ h }>\n<p>${ esc( p.summary ) }</p></li>` ).join( '\n' ) }</ul>`
	: `<p>${ empty }</p>`;
const alertsBar = has( 'alerts' ) ? '\n<section class="soft bar"><div class="wrap"><h2>Hear from us when a Texas pension rule changes</h2><a class="button" href="/alerts/">Get free alerts</a></div></section>' : '';
const article = ( inner ) => `<div class="narrow">\n${ inner }\n</div>`;

fs.rmSync( OUT, { recursive: true, force: true } );
fs.cpSync( path.join( SRC, 'assets' ), path.join( OUT, 'assets' ), { recursive: true } );
fs.copyFileSync( path.join( SRC, '_headers' ), path.join( OUT, '_headers' ) );

page( {
	url: '/', title: NAME,
	description: 'Find out when you can retire from teaching in Texas. Free pension date checker, and rule changes explained in plain English.',
	jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: NAME, url: SITE + '/' },
	main: fs.readFileSync( path.join( SRC, 'home.html' ), 'utf8' ) + `<section class="wrap latest"><h2>Latest news</h2>
${ list( posts.slice( 0, 4 ), 'h3', 'Our first stories are on the way.' ) }</section>${ alertsBar }`,
} );
page( {
	url: '/check-my-date/', title: 'Check my retirement date',
	description: 'Free Texas TRS retirement date checker. Find your tier, then see when you could take early or normal retirement.',
	scripts: [ 'trs-rules.js', 'checker.js' ],
	main: article( `<h1>Check my retirement date</h1>
<p>For members of the Teacher Retirement System of Texas (TRS). It takes about two minutes. Your answers stay on your device. We do not see or save them.</p>
${ fs.readFileSync( path.join( SRC, 'checker.html' ), 'utf8' ) }` ),
} );
page( { url: '/news/', title: 'News', description: 'Texas pension and Social Security news for teachers and public workers.', main: article( `<h1>News</h1>\n${ list( posts, 'h2', 'Our first stories are on the way.' ) }` ) + alertsBar } );
page( { url: '/what-changed/', title: 'What changed', description: 'A dated list of pension and Social Security rule changes that affect public workers.', main: article( `<h1>What changed</h1>\n<p>Pension and Social Security rule changes that affect public workers, newest first. Each one links to a short explanation.</p>\n${ list( posts.filter( ( p ) => p.changed ), 'h2', 'No changes listed yet.' ) }` ) + alertsBar } );
for ( const p of pages ) {
	page( { url: `/${ p.slug }/`, title: p.title, description: p.description, main: article( `<h1>${ esc( p.title ) }</h1>\n${ marked.parse( p.body ) }` ) } );
}
for ( const p of posts ) {
	const org = { '@type': 'Organization', name: NAME, url: SITE + '/' };
	page( {
		url: `/news/${ p.slug }/`, date: p.updated || p.date, title: p.title, description: p.summary, type: 'article',
		jsonLd: { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: p.title, description: p.summary, datePublished: p.date, dateModified: p.updated || p.date, author: org, publisher: org, mainEntityOfPage: `${ SITE }/news/${ p.slug }/` },
		main: article( `<article>${ tags( p ) }\n<h1>${ esc( p.title ) }</h1>\n${ marked.parse( p.body ) }</article>` ) + alertsBar,
	} );
}
write( '404.html', layout( { title: 'Page not found', description: 'We could not find that page.', main: article( '<h1>We could not find that page</h1>\n<p>The link may be old. Go to the <a href="/">home page</a> or read the <a href="/news/">latest news</a>.</p>' ) } ) );
write( 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ SITE }/sitemap.xml\n` );
write( 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ urls.map( ( u ) => `<url><loc>${ SITE }${ u.url }</loc>${ u.date ? `<lastmod>${ u.date }</lastmod>` : '' }</url>` ).join( '\n' ) }\n</urlset>\n` );
write( 'feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${ NAME }</title><link>${ SITE }/</link><description>Texas pension news in plain English</description>\n${ posts.slice( 0, 20 ).map( ( p ) => `<item><title>${ esc( p.title ) }</title><link>${ SITE }/news/${ p.slug }/</link><guid>${ SITE }/news/${ p.slug }/</guid><pubDate>${ new Date( p.date + 'T12:00:00Z' ).toUTCString() }</pubDate><description>${ esc( p.summary ) }</description></item>` ).join( '\n' ) }\n</channel></rss>\n` );
console.log( `Built ${ urls.length } pages (${ posts.length } news posts) into dist/` );
