/**
 * Texas TRS retirement eligibility rules.
 * Source: TRS Benefit Tier Guide and Membership Tiers page, checked Dec. 31, 2026.
 * https://trs.texas.gov/pension-benefits/know-benefits/understand-benefits/membership-tiers
 *
 * No DOM code here, so tests/trs-rules.test.js can run it in Node.
 */
( function ( root, factory ) {
	if ( typeof module === 'object' && module.exports ) {
		module.exports = factory();
	} else {
		root.AureviaTRS = factory();
	}
} )( typeof self !== 'undefined' ? self : this, function () {
	'use strict';

	// Lowest age at which the Rule of 80 gives normal (unreduced) retirement.
	var RULE_OF_80_MIN_AGE = { 1: 0, 2: 0, 3: 60, 4: 60, 5: 62, 6: 62 };
	var MIN_SERVICE = 5;

	/**
	 * TRS Tier Placement Map.
	 * start: 'before2007' | '2007to2014' | 'after2014' (Sept. 1 cutoffs, current membership)
	 * fiveBy2014: five or more years of credit on Aug. 31, 2014
	 * grandfathered: a member before Sept. 1, 2005 who met a 2005 test by then
	 */
	function placeTier( a ) {
		if ( a.start === 'after2014' || ! a.fiveBy2014 ) {
			return a.grandfathered ? 6 : 5;
		}
		if ( a.start === 'before2007' ) {
			return a.grandfathered ? 1 : 2;
		}
		return a.grandfathered ? 4 : 3;
	}

	/** Status at one moment, using completed whole years of age and service. */
	function statusAt( tier, age, service ) {
		if ( service < MIN_SERVICE ) {
			return 'none';
		}
		var rule80 = age + service >= 80;
		if ( age >= 65 || ( rule80 && age >= RULE_OF_80_MIN_AGE[ tier ] ) ) {
			return 'normal';
		}
		return age >= 55 || service >= 30 || rule80 ? 'early' : 'none';
	}

	/**
	 * Walk forward month by month to the first early and first normal date.
	 * One year of credit is added each Aug. 31 while the member keeps working.
	 *
	 * input: { tier, birthYear, birthMonth (1-12), service, working }
	 * now:   { year, month (1-12) }
	 */
	function project( input, now ) {
		var result = { tier: input.tier, early: null, normal: null };
		var service = Math.floor( input.service );
		var start = now.year * 12 + now.month - 1;
		var birth = input.birthYear * 12 + input.birthMonth - 1;

		for ( var m = start; m <= start + 80 * 12; m++ ) {
			// Credit earned by Aug. 31 counts from September.
			if ( m > start && m % 12 === 8 && input.working ) {
				service++;
			}
			var age = Math.floor( ( m - birth ) / 12 );
			var status = statusAt( input.tier, age, service );
			if ( status === 'none' ) {
				continue;
			}
			var point = {
				year: Math.floor( m / 12 ),
				month: ( m % 12 ) + 1,
				age: age,
				service: service,
				already: m === start,
			};
			if ( status === 'normal' ) {
				result.normal = point;
				break;
			}
			result.early = result.early || point;
		}
		return result;
	}

	return { placeTier: placeTier, statusAt: statusAt, project: project };
} );
