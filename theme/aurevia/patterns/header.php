<?php
/**
 * Title: Site header
 * Slug: aurevia/header
 * Inserter: no
 */
?>
<!-- wp:group {"className":"au-header","backgroundColor":"navy","textColor":"white","style":{"elements":{"link":{"color":{"text":"var:preset|color|white"}}},"spacing":{"padding":{"top":"14px","bottom":"14px"}}},"layout":{"type":"constrained","contentSize":"1120px"}} -->
<div class="wp-block-group au-header has-white-color has-navy-background-color has-text-color has-background has-link-color" style="padding-top:14px;padding-bottom:14px"><!-- wp:group {"layout":{"type":"flex","justifyContent":"space-between","flexWrap":"nowrap"}} -->
<div class="wp-block-group"><!-- wp:html -->
<a class="au-logo" href="<?php echo esc_url( home_url( '/' ) ); ?>"><img src="<?php echo esc_url( get_theme_file_uri( 'assets/logo-light.svg' ) ); ?>" width="190" height="49" alt="Aurevia Retirement home"></a>
<!-- /wp:html -->

<!-- wp:navigation {"overlayMenu":"mobile","overlayBackgroundColor":"navy","overlayTextColor":"white","style":{"spacing":{"blockGap":"26px"},"typography":{"fontWeight":"600"}},"fontSize":"small","layout":{"type":"flex","justifyContent":"right"}} -->
<!-- wp:navigation-link {"label":"Check my date","url":"<?php echo esc_url( home_url( '/check-my-date/' ) ); ?>","kind":"custom","className":"if-page-check-my-date"} /-->
<!-- wp:navigation-link {"label":"News","url":"<?php echo esc_url( home_url( '/news/' ) ); ?>","kind":"custom","className":"if-page-news"} /-->
<!-- wp:navigation-link {"label":"What changed","url":"<?php echo esc_url( home_url( '/what-changed/' ) ); ?>","kind":"custom","className":"if-page-what-changed"} /-->
<!-- wp:navigation-link {"label":"Guides","url":"<?php echo esc_url( home_url( '/guides/' ) ); ?>","kind":"custom","className":"if-page-guides"} /-->
<!-- wp:navigation-link {"label":"Glossary","url":"<?php echo esc_url( home_url( '/glossary/' ) ); ?>","kind":"custom","className":"if-page-glossary"} /-->
<!-- wp:navigation-link {"label":"Alerts","url":"<?php echo esc_url( home_url( '/alerts/' ) ); ?>","kind":"custom","className":"if-page-alerts"} /-->
<!-- /wp:navigation --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
