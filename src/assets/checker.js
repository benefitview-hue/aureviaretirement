( function () {
	'use strict';

	var MONTHS = [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ];

	function el( tag, text, className ) {
		var node = document.createElement( tag );
		node.textContent = text;
		if ( className ) {
			node.className = className;
		}
		return node;
	}

	function when( p ) {
		return MONTHS[ p.month - 1 ] + ' ' + p.year;
	}

	function basis( p ) {
		return 'age ' + p.age + ' with ' + p.service + ' years of service credit';
	}

	function render( box, r, tier, working ) {
		box.textContent = '';
		if ( ! r.normal ) {
			box.append(
				el( 'h3', 'You would need at least five years of service credit' ),
				el( 'p', 'TRS requires five years of service credit for a monthly retirement pension. With the years you entered and no more TRS work, you would not reach it. Ask TRS what your options are before you take a refund.' )
			);
		} else {
			box.append(
				el( 'h3', r.normal.already ? 'You may already qualify for normal retirement' : 'Your estimated normal retirement date: ' + when( r.normal ) ),
				el( 'p', 'That is based on ' + basis( r.normal ) + ', under the Tier ' + tier + ' rules. "Normal" means your pension is not cut for retiring early.' )
			);
			if ( r.early ) {
				box.append( el( 'p', ( r.early.already ? 'You may already qualify for early retirement' : 'You could qualify for early retirement around ' + when( r.early ) ) + ', based on ' + basis( r.early ) + '. Early retirement usually means a smaller monthly pension for life.' ) );
			}
		}
		box.append(
			el( 'p', 'This is an estimate, not advice. ' + ( working ? 'It assumes you earn one year of credit every school year. ' : '' ) + 'It counts whole years only. It does not cover disability retirement, purchased service or credit from other Texas retirement systems. Confirm your date with TRS before you give notice.', 'au-fine' )
		);
		var link = el( 'a', 'See the TRS tier rules' );
		link.href = 'https://trs.texas.gov/pension-benefits/know-benefits/understand-benefits/membership-tiers';
		var p = el( 'p', '' );
		p.append( link );
		box.append( p );
		box.hidden = false;
		box.focus( { preventScroll: true } );
		box.scrollIntoView( { block: 'nearest' } );
	}

	document.querySelectorAll( '[data-aurevia-checker]' ).forEach( function ( form ) {
		var findTier = form.querySelector( '[data-find-tier]' );
		var five = form.querySelector( '[data-five]' );
		var error = form.querySelector( '[data-error]' );
		var result = form.querySelector( '[data-result]' );
		var today = new Date();
		var now = { year: today.getFullYear(), month: today.getMonth() + 1 };

		// Correct the date hint if the page came from a cache older than Aug. 31.
		form.querySelector( '[data-last-aug]' ).textContent = now.month >= 9 ? now.year : now.year - 1;

		function sync() {
			findTier.hidden = !! form.tier.value;
			five.hidden = ! form.start.value || form.start.value === 'after2014';
			result.hidden = true;
			error.hidden = true;
		}
		form.addEventListener( 'input', sync );
		form.addEventListener( 'change', sync );
		sync();

		function problem() {
			var year = Number( form.birthYear.value );
			var service = Number( form.service.value );
			if ( ! form.birthMonth.value || ! ( year >= 1930 && year <= now.year - 18 ) ) {
				return [ 'Enter your birth month and a four-digit birth year.', form.birthMonth.value ? form.birthYear : form.birthMonth ];
			}
			if ( form.service.value === '' || ! ( service >= 0 && service <= 60 ) ) {
				return [ 'Enter your years of service credit, from 0 to 60.', form.service ];
			}
			if ( service > now.year - year - 14 ) {
				return [ 'Your years of service credit look too high for your age. Please check both.', form.service ];
			}
			if ( ! form.working.value ) {
				return [ 'Tell us if you will keep working in a TRS-covered job.', form.working[ 0 ] ];
			}
			if ( ! form.tier.value ) {
				if ( ! form.start.value ) {
					return [ 'Choose when your current TRS membership began.', form.start[ 0 ] ];
				}
				if ( form.start.value !== 'after2014' && ! form.fiveBy2014.value ) {
					return [ 'Tell us if you had five years of credit on Aug. 31, 2014.', form.fiveBy2014[ 0 ] ];
				}
				if ( ! form.grandfathered.value ) {
					return [ 'Answer the question about Sept. 1, 2005.', form.grandfathered[ 0 ] ];
				}
			}
			return null;
		}

		form.addEventListener( 'submit', function ( event ) {
			event.preventDefault();
			var bad = problem();
			if ( bad ) {
				error.textContent = bad[ 0 ];
				error.hidden = false;
				result.hidden = true;
				bad[ 1 ].focus();
				return;
			}
			error.hidden = true;
			var tier = Number( form.tier.value ) || window.AureviaTRS.placeTier( {
				start: form.start.value,
				fiveBy2014: form.fiveBy2014.value === 'yes',
				grandfathered: form.grandfathered.value === 'yes',
			} );
			var working = form.working.value === 'yes';
			render( result, window.AureviaTRS.project( {
				tier: tier,
				birthYear: Number( form.birthYear.value ),
				birthMonth: Number( form.birthMonth.value ),
				service: Number( form.service.value ),
				working: working,
			}, now ), tier, working );
		} );
	} );
} )();
