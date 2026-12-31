const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { readFileSync } = require( 'node:fs' );
const { join } = require( 'node:path' );

test( 'the WordPress theme uses the same TRS rules as the site', () => {
	const read = ( file ) => readFileSync( join( __dirname, '..', file ), 'utf8' );
	assert.equal( read( 'theme/aurevia/assets/trs-rules.js' ), read( 'src/assets/trs-rules.js' ) );
} );
