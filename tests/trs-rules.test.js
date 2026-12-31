const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const { placeTier, statusAt, project } = require( '../theme/aurevia/assets/trs-rules.js' );

test( 'tier placement follows every branch of the TRS map', () => {
	const cases = [
		[ 'before2007', true, true, 1 ],
		[ 'before2007', true, false, 2 ],
		[ '2007to2014', true, false, 3 ],
		[ '2007to2014', true, true, 4 ],
		[ 'before2007', false, false, 5 ],
		[ '2007to2014', false, false, 5 ],
		[ 'after2014', true, false, 5 ],
		[ 'after2014', false, false, 5 ],
		[ 'before2007', false, true, 6 ],
		[ 'after2014', true, true, 6 ],
	];
	for ( const [ start, fiveBy2014, grandfathered, tier ] of cases ) {
		assert.equal( placeTier( { start, fiveBy2014, grandfathered } ), tier );
	}
} );

test( 'age 65 with five years is normal retirement in every tier', () => {
	for ( let t = 1; t <= 6; t++ ) {
		assert.equal( statusAt( t, 65, 5 ), 'normal' );
		assert.equal( statusAt( t, 65, 4 ), 'none' );
		assert.equal( statusAt( t, 64, 5 ), 'early' );
	}
} );

test( 'Rule of 80 minimum age differs by tier', () => {
	assert.equal( statusAt( 1, 52, 28 ), 'normal' );
	assert.equal( statusAt( 2, 52, 28 ), 'normal' );
	assert.equal( statusAt( 2, 52, 27 ), 'none' );
	for ( const t of [ 3, 4 ] ) {
		assert.equal( statusAt( t, 52, 28 ), 'early' );
		assert.equal( statusAt( t, 59, 30 ), 'early' );
		assert.equal( statusAt( t, 60, 20 ), 'normal' );
	}
	for ( const t of [ 5, 6 ] ) {
		assert.equal( statusAt( t, 61, 30 ), 'early' );
		assert.equal( statusAt( t, 62, 18 ), 'normal' );
		assert.equal( statusAt( t, 62, 17 ), 'early' );
	}
} );

test( 'early retirement at 55 with 5 years, or 30 years at any age', () => {
	for ( let t = 1; t <= 6; t++ ) {
		assert.equal( statusAt( t, 55, 5 ), 'early' );
		assert.equal( statusAt( t, 54, 5 ), 'none' );
		assert.equal( statusAt( t, 48, 30 ), 'early' );
	}
} );

const now = { year: 2026, month: 12 };

test( 'same teacher: Tier 2 can go years before Tier 5', () => {
	// Born June 1980 (46), 20 years of credit, still working.
	const base = { birthYear: 1980, birthMonth: 6, service: 20, working: true };
	const t2 = project( { ...base, tier: 2 }, now );
	// June 2033: age 53 + 26 = 79. Sept. 2033: 53 + 27 = 80.
	assert.deepEqual( [ t2.normal.year, t2.normal.month, t2.normal.age, t2.normal.service ], [ 2033, 9, 53, 27 ] );
	const t5 = project( { ...base, tier: 5 }, now );
	assert.deepEqual( [ t5.normal.year, t5.normal.month, t5.normal.age ], [ 2042, 6, 62 ] );
	assert.deepEqual( [ t5.early.year, t5.early.month ], [ 2033, 9 ] );
} );

test( 'someone already eligible is reported as already eligible', () => {
	const r = project( { tier: 2, birthYear: 1960, birthMonth: 1, service: 25, working: true }, now );
	assert.equal( r.normal.already, true );
	assert.equal( r.early, null );
} );

test( 'fewer than five years and no longer working never qualifies', () => {
	const r = project( { tier: 5, birthYear: 1985, birthMonth: 3, service: 3, working: false }, now );
	assert.equal( r.normal, null );
	assert.equal( r.early, null );
} );

test( 'not working: service stays fixed', () => {
	const r = project( { tier: 5, birthYear: 1985, birthMonth: 3, service: 8.9, working: false }, now );
	assert.deepEqual( [ r.early.year, r.early.month, r.early.service ], [ 2040, 3, 8 ] );
	assert.deepEqual( [ r.normal.year, r.normal.month ], [ 2050, 3 ] );
} );
