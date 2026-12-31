<?php
/**
 * [aurevia_checker] shortcode: Texas TRS retirement date checker.
 * Everything runs in the visitor's browser. No answers are sent or stored.
 *
 * @package aurevia
 */

defined( 'ABSPATH' ) || exit;

add_shortcode(
	'aurevia_checker',
	function () {
		$ver = wp_get_theme()->get( 'Version' );
		wp_enqueue_script( 'aurevia-trs-rules', get_theme_file_uri( 'assets/trs-rules.js' ), array(), $ver, true );
		wp_enqueue_script( 'aurevia-checker', get_theme_file_uri( 'assets/checker.js' ), array( 'aurevia-trs-rules' ), $ver, true );

		global $wp_locale;
		$last_aug = (int) wp_date( 'n' ) >= 9 ? (int) wp_date( 'Y' ) : (int) wp_date( 'Y' ) - 1;
		ob_start();
		?>
<form class="au-checker" data-aurevia-checker novalidate>
	<fieldset>
		<legend>When were you born?</legend>
		<div class="au-row">
			<select name="birthMonth" aria-label="Birth month" required>
				<option value="">Month</option>
				<?php for ( $i = 1; $i <= 12; $i++ ) : ?>
				<option value="<?php echo (int) $i; ?>"><?php echo esc_html( $wp_locale->get_month( $i ) ); ?></option>
				<?php endfor; ?>
			</select>
			<input type="number" name="birthYear" aria-label="Birth year" placeholder="Year" inputmode="numeric" min="1930" max="<?php echo (int) wp_date( 'Y' ) - 18; ?>" required>
		</div>
	</fieldset>

	<fieldset>
		<label class="au-label" for="au-service">How many years of TRS service credit do you have?</label>
		<p class="au-hint" id="au-service-hint">Use your total as of Aug. 31, <span data-last-aug><?php echo (int) $last_aug; ?></span>. It is on your TRS annual statement and in MyTRS.</p>
		<input type="number" id="au-service" name="service" aria-describedby="au-service-hint" inputmode="numeric" min="0" max="60" required>
	</fieldset>

	<fieldset>
		<legend>Will you keep working in a TRS-covered job?</legend>
		<label class="au-choice"><input type="radio" name="working" value="yes" required> Yes, until I retire</label>
		<label class="au-choice"><input type="radio" name="working" value="no"> No, I have left or plan to leave soon</label>
	</fieldset>

	<fieldset>
		<label class="au-label" for="au-tier">Do you know your TRS tier?</label>
		<p class="au-hint" id="au-tier-hint">Your tier sets your retirement age. It is printed on your TRS annual statement.</p>
		<select id="au-tier" name="tier" aria-describedby="au-tier-hint">
			<option value="">No, help me find it</option>
			<?php for ( $i = 1; $i <= 6; $i++ ) : ?>
			<option value="<?php echo (int) $i; ?>">Tier <?php echo (int) $i; ?></option>
			<?php endfor; ?>
		</select>
	</fieldset>

	<div data-find-tier>
		<fieldset>
			<legend>When did your current TRS membership begin?</legend>
			<p class="au-hint">If you ever left and took a refund, use the date you started again after the last refund.</p>
			<label class="au-choice"><input type="radio" name="start" value="before2007"> Before Sept. 1, 2007</label>
			<label class="au-choice"><input type="radio" name="start" value="2007to2014"> Sept. 1, 2007 to Aug. 31, 2014</label>
			<label class="au-choice"><input type="radio" name="start" value="after2014"> Sept. 1, 2014 or later</label>
		</fieldset>
		<fieldset data-five hidden>
			<legend>Did you have at least five years of service credit on Aug. 31, 2014?</legend>
			<label class="au-choice"><input type="radio" name="fiveBy2014" value="yes"> Yes</label>
			<label class="au-choice"><input type="radio" name="fiveBy2014" value="no"> No</label>
		</fieldset>
		<fieldset>
			<legend>Were you a TRS member before Sept. 1, 2005, and did any of these fit you by then?</legend>
			<ul>
				<li>You were at least 50 years old</li>
				<li>Your age plus your years of service credit came to 70 or more</li>
				<li>You had at least 25 years of service credit</li>
			</ul>
			<label class="au-choice"><input type="radio" name="grandfathered" value="yes"> Yes, at least one</label>
			<label class="au-choice"><input type="radio" name="grandfathered" value="no"> No, or I was not a member yet</label>
		</fieldset>
	</div>

	<p class="au-error" role="alert" data-error hidden></p>
	<button type="submit">Check my date</button>
	<div class="au-result" data-result tabindex="-1" aria-live="polite" hidden></div>
	<noscript><p>This checker needs JavaScript. You can also use the calculators in MyTRS at trs.texas.gov.</p></noscript>
</form>
		<?php
		return ob_get_clean();
	}
);
