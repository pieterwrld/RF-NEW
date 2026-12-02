<?php
/**
 * Plugin Name: Ryanfashion — bedankpagina op de winkel
 * Description: Stuurt de klant na het betalen terug naar de bedankpagina van de nieuwe winkel in plaats van naar het oude thema. Verandert niets aan bestellingen, betalingen of mails.
 * Version: 1.0
 * Author: Ryanfashion
 *
 * Waar dit voor is
 * ----------------
 * De betaalprovider stuurt de klant na het betalen terug naar WordPress.
 * Die bouwt daar zijn eigen bedankpagina, met het oude thema, de oude kop
 * en de oude voet. Dat is het laatste wat iemand van de winkel ziet, en
 * het is precies het moment waarop het er netjes uit hoort te zien.
 *
 * Deze plugin verandert alleen waar de klant naartoe gaat. De bestelling,
 * de betaling, de bevestigingsmail, MyParcel en Klaviyo blijven exact
 * zoals ze zijn: daar wordt niets aangeraakt.
 *
 * Installeren
 * -----------
 * Zet dit bestand in wp-content/mu-plugins/ (maak die map aan als hij er
 * niet is). Plugins in die map zijn meteen actief en kunnen niet per
 * ongeluk worden uitgezet.
 *
 * Terugdraaien is het bestand weghalen. Dan gaat alles weer zoals het
 * ging.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Waar de nieuwe winkel staat. */
const RYANFASHION_WINKEL = 'https://ryanfashionshop.com';

/**
 * De terugkeerpagina na een geslaagde betaling.
 *
 * Het bestelnummer alleen is niet genoeg om een bestelling te mogen zien;
 * de sleutel die WooCommerce bij elke bestelling bewaart gaat mee, en de
 * winkel controleert hem. Dat is dezelfde controle die WooCommerce zelf
 * doet op zijn eigen bedankpagina.
 */
add_filter(
	'woocommerce_get_return_url',
	function ( $url, $order ) {
		if ( ! $order instanceof WC_Order ) {
			return $url;
		}

		return add_query_arg(
			array(
				'order' => $order->get_id(),
				'key'   => $order->get_order_key(),
			),
			RYANFASHION_WINKEL . '/bedankt'
		);
	},
	10,
	2
);

/**
 * En dezelfde pagina voor wie later nog een keer op de link in zijn
 * bevestigingsmail klikt.
 */
add_filter(
	'woocommerce_get_checkout_order_received_url',
	function ( $url, $order ) {
		if ( ! $order instanceof WC_Order ) {
			return $url;
		}

		return add_query_arg(
			array(
				'order' => $order->get_id(),
				'key'   => $order->get_order_key(),
			),
			RYANFASHION_WINKEL . '/bedankt'
		);
	},
	10,
	2
);
