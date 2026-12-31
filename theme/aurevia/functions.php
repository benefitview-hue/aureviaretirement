<?php
/**
 * Aurevia theme.
 *
 * @package aurevia
 */

defined( 'ABSPATH' ) || exit;

require __DIR__ . '/checker.php';
require __DIR__ . '/setup.php';

add_action(
	'after_setup_theme',
	function () {
		add_theme_support( 'wp-block-styles' );
		add_editor_style( 'style.css' );
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'aurevia', get_stylesheet_uri(), array(), wp_get_theme()->get( 'Version' ) );
	}
);

add_action(
	'init',
	function () {
		register_block_pattern_category( 'aurevia', array( 'label' => __( 'Aurevia', 'aurevia' ) ) );
	}
);

/**
 * Hide any block with the class "if-page-{slug}" until that page is published,
 * so menus and signup bars never link to a draft.
 */
add_filter(
	'render_block',
	function ( $html, $block ) {
		$class = $block['attrs']['className'] ?? '';
		if ( preg_match( '/\bif-page-([a-z0-9-]+)/', $class, $m ) ) {
			$page = get_page_by_path( $m[1] );
			if ( ! $page || 'publish' !== $page->post_status ) {
				return '';
			}
		}
		return $html;
	},
	10,
	2
);
