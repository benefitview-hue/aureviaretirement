<?php
/**
 * Appearance > Aurevia setup: creates the starter pages once.
 * Never overwrites or deletes anything that already exists.
 *
 * @package aurevia
 */

defined( 'ABSPATH' ) || exit;

/** Slug => array( title, status ). Drafts need details or a legal review first. */
function aurevia_starter_pages() {
	return array(
		'home'          => array( 'Home', 'publish' ),
		'news'          => array( 'News', 'publish' ),
		'check-my-date' => array( 'Check my retirement date', 'publish' ),
		'what-changed'  => array( 'What changed', 'publish' ),
		'glossary'      => array( 'Glossary', 'publish' ),
		'guides'        => array( 'Guides', 'draft' ),
		'alerts'        => array( 'Get free alerts', 'draft' ),
		'book'          => array( 'Book a free pension check-in', 'draft' ),
		'about'         => array( 'About', 'draft' ),
		'contact'       => array( 'Contact', 'draft' ),
		'privacy'       => array( 'Privacy policy', 'draft' ),
		'disclaimer'    => array( 'Disclaimer', 'draft' ),
	);
}

/** Get a term ID, creating the term if needed. */
function aurevia_term( $name, $taxonomy, $slug ) {
	$term = get_term_by( 'slug', $slug, $taxonomy );
	if ( $term ) {
		return (int) $term->term_id;
	}
	$new = wp_insert_term( $name, $taxonomy, array( 'slug' => $slug ) );
	return is_wp_error( $new ) ? 0 : (int) $new['term_id'];
}

/** Find a page or post by slug in any status. */
function aurevia_find( $slug, $type ) {
	$ids = get_posts(
		array(
			'name'        => $slug,
			'post_type'   => $type,
			'post_status' => array( 'publish', 'draft', 'pending', 'private', 'future' ),
			'numberposts' => 1,
			'fields'      => 'ids',
		)
	);
	return $ids ? (int) $ids[0] : 0;
}

/** Create whatever is missing. Returns the titles created. */
function aurevia_run_setup() {
	$created = array();
	$texas   = aurevia_term( 'Texas', 'category', 'texas' );
	$ss      = aurevia_term( 'Social Security', 'category', 'social-security' );
	$guides  = aurevia_term( 'Guides', 'category', 'guides' );
	$rule    = aurevia_term( 'Rule changed', 'post_tag', 'rule-changed' );

	$insert = function ( $type, $slug, $title, $status, $file, $extra = array() ) use ( &$created, $guides, $rule ) {
		if ( aurevia_find( $slug, $type ) ) {
			return;
		}
		$path    = get_theme_file_path( 'content/' . $file . '.html' );
		$content = is_readable( $path ) ? file_get_contents( $path ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions
		$content = str_replace( array( 'RULE_TAG', 'GUIDES_CAT' ), array( $rule, $guides ), $content );
		$id      = wp_insert_post(
			wp_slash(
				array(
					'post_type'    => $type,
					'post_name'    => $slug,
					'post_title'   => $title,
					'post_status'  => $status,
					'post_content' => $content,
				) + $extra
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			$created[] = $title . ( 'draft' === $status ? ' (draft)' : '' );
		}
	};

	foreach ( aurevia_starter_pages() as $slug => $page ) {
		$insert( 'page', $slug, $page[0], $page[1], $slug );
	}
	$insert(
		'post',
		'wep-gpo-repeal-texas-teachers',
		'WEP and GPO are gone: what it means for Texas teachers',
		'draft',
		'post-wep-gpo',
		array(
			'post_excerpt'  => 'Two rules that cut Social Security for many teachers no longer apply. If they kept you from applying, look again.',
			'post_category' => array( $texas, $ss ),
			'tags_input'    => array( 'Rule changed' ),
		)
	);

	// Only set the front page on a site that still shows latest posts there.
	if ( 'page' !== get_option( 'show_on_front' ) ) {
		update_option( 'page_on_front', aurevia_find( 'home', 'page' ) );
		update_option( 'page_for_posts', aurevia_find( 'news', 'page' ) );
		update_option( 'show_on_front', 'page' );
	}
	if ( ! get_option( 'permalink_structure' ) ) {
		update_option( 'permalink_structure', '/%postname%/' );
	}
	flush_rewrite_rules();
	return $created;
}

add_action(
	'admin_menu',
	function () {
		add_theme_page( 'Aurevia setup', 'Aurevia setup', 'manage_options', 'aurevia-setup', 'aurevia_setup_screen' );
	}
);

/** Render the setup screen and handle its button. */
function aurevia_setup_screen() {
	echo '<div class="wrap"><h1>Aurevia setup</h1>';
	if ( isset( $_POST['aurevia_setup'] ) && current_user_can( 'manage_options' ) && check_admin_referer( 'aurevia_setup' ) ) {
		$created = aurevia_run_setup();
		echo '<div class="notice notice-success"><p>' . esc_html( $created ? 'Created: ' . implode( ', ', $created ) . '.' : 'Everything is already in place. Nothing was changed.' ) . '</p></div>';
	}
	echo '<p>Creates the starter pages and sets your home and news pages. It never changes pages you already have.</p>';
	echo '<p>Pages that need your details or a legal review are saved as drafts. The menu and footer link to them once you publish them.</p>';
	echo '<form method="post">';
	wp_nonce_field( 'aurevia_setup' );
	submit_button( 'Create starter pages', 'primary', 'aurevia_setup' );
	echo '</form></div>';
}
