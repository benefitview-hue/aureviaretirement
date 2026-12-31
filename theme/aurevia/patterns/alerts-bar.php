<?php
/**
 * Title: Email signup bar
 * Slug: aurevia/alerts-bar
 * Categories: aurevia
 * Description: Shows only when the Alerts page is published.
 */
?>
<!-- wp:group {"align":"full","className":"if-page-alerts","backgroundColor":"soft","style":{"spacing":{"margin":{"top":"0"},"padding":{"top":"40px","bottom":"40px","left":"20px","right":"20px"}}},"layout":{"type":"constrained","contentSize":"1120px"}} -->
<div class="wp-block-group alignfull if-page-alerts has-soft-background-color has-background" style="margin-top:0;padding-top:40px;padding-right:20px;padding-bottom:40px;padding-left:20px"><!-- wp:group {"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between"}} -->
<div class="wp-block-group"><!-- wp:heading {"level":2,"fontSize":"large"} -->
<h2 class="wp-block-heading has-large-font-size">Hear from us when a Texas pension rule changes</h2>
<!-- /wp:heading -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/alerts/' ) ); ?>">Get free alerts</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
