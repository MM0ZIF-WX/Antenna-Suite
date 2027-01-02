<?php
/**
 * Plugin Name:       Antenna Calculator Suite
 * Plugin URI:        https://github.com/MM0ZIF-WX/Antenna-Suite
 * Description:       Tabbed antenna build calculators in one shortcode: dipole, inverted-V, NVIS low horizontal dipole and inverted-V, slot antenna (flat plate and Alford tube), vertical (1/4, 5/8 and 7/8-wave with droop, impedance and matching guidance) / ground plane, end-fed half-wave, full-wave loop, off-centre fed dipole, J-pole, collinear, Yagi (standard, long boom and LFA loop-driven), cubic quad (square or delta loops), Moxon rectangle, Hentenna, delta loop, Zepp / Double Zepp / Extended Double Zepp and loading coils and traps for shortened and multiband horizontal and vertical antennas. Band presets, frequency input, metres and feet/inches output.
 * Version:           2.4.5
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Author:            Marcus Hazel-McGown - MM0ZIF - https://mm0zif.radio
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       antenna-calculator-suite
 *
 * @package AntennaCalculatorSuite
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ACS_VERSION', '2.4.5' );
define( 'ACS_URL', plugin_dir_url( __FILE__ ) );

// Automatic version updates from published GitHub releases for MM0ZIF-WX/Antenna-Suite.
require_once __DIR__ . '/includes/class-acs-github-updater.php';
ACS_GitHub_Updater::init( __FILE__, ACS_VERSION, 'MM0ZIF-WX/Antenna-Suite' );

/**
 * Antenna definitions: key => label, blurb and output rows.
 * The maths lives in assets/antenna-suite.js; keys must match there.
 *
 * @return array
 */
function acs_antennas() {
	return array(
		'dipole'   => array(
			'label' => 'Dipole',
			'blurb' => 'Centre-fed half-wave dipole. Total wire length 143/f MHz (metres) or 468/f (feet). Each leg is half the total.',
		),
		'inverted_v' => array(
			'label' => 'Inverted V',
			'blurb' => 'Centre-fed half-wave dipole with each leg sloping down from the feedpoint. Wire length is the same as a flat dipole; the leg angle below horizontal sets the vertical drop and the span. The classic 45 degree leg angle (90 degree included angle at the feedpoint) typically presents roughly 50 ohms - fit a 1:1 choke balun. Feedpoint height above the tips is the vertical drop shown, plus whatever clearance the tips have above ground.',
		),
		'nvis'       => array(
			'label' => 'NVIS Antenna',
			'blurb' => 'Near-vertical incidence skywave (NVIS): a half-wave dipole or inverted-V flown low - roughly a tenth to a quarter wavelength up - so radiation goes almost straight up and returns over the surrounding region instead of skipping overhead. Wire length is the usual 143/f; this tab works out height in wavelengths, wire-end height, a rough feedpoint impedance and the estimated peak takeoff angle for the height you enter.',
			'default_band' => '40 m',
		),
		'slot'       => array(
			'label' => 'Slot Antenna',
			'blurb' => 'Half-wave slot cut in a conductive plate, or along a vertical Alford tube, fed across the centre of the slot. The slot is the complement of a dipole: resonant length is just under a half wavelength like a dipole, but the centre feedpoint impedance is high - roughly 500 ohms for a narrow slot, falling as the slot is widened. The conductor around the slot is part of the antenna: it needs to extend well beyond the slot on every side. Polarisation is across the slot – see the guidance in the tab.',
			'vf'    => 0.95,
			'default_band' => '70 cm',
		),
		'vertical' => array(
			'label' => 'Vertical',
			'blurb' => 'Ground-plane vertical. Use at least three or four radials; drooping them about 45 degrees brings the feedpoint close to 50 ohms. Choose 1/4, 5/8 or 7/8 radiator length in the tab - radials stay quarter-wave.',
		),
		'efhw'     => array(
			'label' => 'End-Fed Half-Wave',
			'blurb' => 'Half-wave wire fed at the end through a 49:1 unun. A short counterpoise of about 0.05 wavelengths, or the coax outer, completes the circuit. Works on harmonics of the fundamental.',
		),
		'loop'     => array(
			'label' => 'Full-Wave Loop',
			'blurb' => 'Closed loop of about one wavelength perimeter. Feed at a corner or the middle of a side; expect roughly 100-120 ohms, so a 4:1 balun or a quarter-wave matching section of 75 ohm coax helps.',
		),
		'ocfd'     => array(
			'label' => 'Off-Centre Fed Dipole',
			'blurb' => 'Half-wave wire fed at the one-third point through a 4:1 balun. The classic multiband wire: an 80 m version also works on 40, 20 and 10 m without a tuner on most bands.',
		),
		'jpole'    => array(
			'label' => 'J-Pole',
			'blurb' => 'Half-wave radiator (C) on a quarter-wave matching stub (B), total height A. Feedpoint tap D is measured up from the shorted base of the stub; E is the spacing between the two parallel elements. Tap and spacing are starting points - slide the tap for lowest SWR. Velocity factor suits copper pipe; adjust for your materials.',
			'vf'    => 0.955,
		),
		'yagi'     => array(
			'label' => 'Yagi',
			'blurb' => 'Standard-boom, long-boom (DL6WU-style) and LFA loop-driven Yagi designs. Standard boom favours bandwidth and front-to-back; long boom stretches the directors for maximum gain. LFA replaces the driven element with a closed rectangular loop fed at the centre of one side, presenting about 50 ohms in optimised designs with no separate match - loop dimensions may need trimming for best SWR. Element lengths include a diameter correction; positions are measured from the reflector. Starting dimensions - model or measure before committing to metal.',
			'yagi'  => true,
		),
		'quad'     => array(
			'label' => 'Cubic Quad',
			'blurb' => 'Wire cubic quad beam of two to five full-wave loops on a boom. Reflector perimeter about 4% larger than the driven loop, directors about 4% smaller (tapering further); close spacing feeds at about 50 ohms, wide spacing favours gain but needs matching. Square loops, or delta loops shaped as right-isosceles triangles, fed at the centre of the driven loop bottom side or base. Starting dimensions - model or measure before committing to metal.',
			'quad'  => true,
		),
		'moxon'    => array(
			'label' => 'Moxon',
			'blurb' => 'Two-element Moxon rectangle wire beam: driven element and reflector bent towards each other at the ends, about 70% as wide as a comparable two-element Yagi, with roughly 50 ohm feed and strong front-to-back in the Cebik models. Dimensions from Cebik regression equations for uniform-diameter wire or tube; cut long and trim - the end gap is critical.',
			'moxon' => true,
		),
		'hentenna' => array(
			'label' => 'Hentenna',
			'blurb' => 'Japanese Hentenna wire loop: a tall narrow rectangle (height 1/2 wavelength, width 1/6 wavelength) with a feed crossbar about 1/10 wavelength above the bottom wire forming the matching section. Bidirectional broadside to the loop plane; slide the feed crossbar to tune the match. Starting dimensions - model or measure before committing to metal.',
			'hentenna' => true,
		),
		'delta'    => array(
			'label' => 'Delta Loop',
			'blurb' => 'Single full-wave delta loop (triangular loop) with a choice of shape (equilateral, right-angle or wide/flat), apex-up or apex-down orientation, and feed point (apex, base centre, base corner, or a quarter wavelength from the apex for vertical polarisation). Perimeter uses the suite loop constant; cut long and trim to resonance.',
			'delta' => true,
		),
		'collinear' => array(
			'label' => 'Collinear (2 x 5/8)',
			'blurb' => 'Two 5/8-wave sections stacked and fed in phase through a phasing coil or stub between them, for roughly 3 dB over a dipole with a flattened vertical pattern. Practical on 10 m and up - below that the overall length gets unwieldy. Section lengths only; the phasing network design is beyond a length calculator.',
			'vf'    => 0.95,
		),
		'zepp'     => array(
			'label' => 'Zepp / Double Zepp / Extended Double Zepp',
			'blurb' => 'Wire antennas derived from the classic Zeppelin ("Zepp") design. A Zepp is a half-wave radiator fed against a quarter-wave open-wire matching section; a Double Zepp doubles the radiator into two half-waves centre-fed; an Extended Double Zepp lengthens each side to 5/8 wave for lower-angle radiation. All three need an antenna tuner or coupler - feedpoint impedance is high and installation-dependent.',
		),
		'coil'     => array(
			'label' => 'Loading Coils & Traps',
			'blurb' => 'Size a loading coil to resonate a shortened horizontal dipole or vertical, or design a trap to make one wire work on two bands. The coil mode sizes reactance and inductance from available wire, coil position and target shortening. The trap mode sizes the parallel LC from a chosen capacitor and shows its reactance on each band. Both are starting-point calculations - measure and trim in place.',
			'coil'  => true,
		),
	);
}

/**
 * Band presets: label => frequency MHz.
 *
 * @return array
 */
function acs_bands() {
	return array(
		'160 m' => 1.85,
		'80 m'  => 3.60,
		'60 m'  => 5.35,
		'40 m'  => 7.10,
		'30 m'  => 10.125,
		'20 m'  => 14.20,
		'17 m'  => 18.10,
		'15 m'  => 21.20,
		'12 m'  => 24.94,
		'10 m'  => 28.50,
		'6 m'   => 50.20,
		'2 m'   => 145.50,
		'70 cm' => 433.50,
	);
}

/**
 * Labelled SVG diagram per antenna. Dimension texts carry data-acs-dim
 * indexes matching the calculator result rows; the JS fills in live values.
 *
 * @param string $key Antenna key.
 * @return string SVG markup, or empty string.
 */
function acs_diagram( $key ) {
	$stroke = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"';
	$thin   = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
	$text   = 'fill="currentColor" font-size="12" text-anchor="middle"';

	switch ( $key ) {
		case 'dipole':
			return '<svg viewBox="0 0 420 130" role="img" aria-label="Dipole diagram">'
				. '<line x1="30" y1="55" x2="200" y2="55" ' . $stroke . '/>'
				. '<line x1="220" y1="55" x2="390" y2="55" ' . $stroke . '/>'
				. '<line x1="210" y1="55" x2="210" y2="95" ' . $thin . '/>'
				. '<rect x="196" y="48" width="28" height="14" ' . $thin . '/>'
				. '<text x="210" y="80" ' . $text . '>feed</text>'
				. '<text x="115" y="40" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="305" y="40" ' . $text . ' data-acs-dim="1"></text>'
				. '<line x1="30" y1="112" x2="390" y2="112" ' . $thin . '/>'
				. '<text x="210" y="127" ' . $text . ' data-acs-dim="0"></text>'
				. '</svg>';
		case 'inverted_v':
			return '<svg viewBox="0 0 420 210" role="img" aria-label="Inverted V diagram">'
				. '<line x1="210" y1="35" x2="75" y2="155" ' . $stroke . '/>'
				. '<line x1="210" y1="35" x2="345" y2="155" ' . $stroke . '/>'
				. '<line x1="210" y1="35" x2="210" y2="155" ' . $thin . '/>'
				. '<circle cx="210" cy="35" r="5" fill="currentColor"/>'
				. '<text x="210" y="20" ' . $text . '>feed</text>'
				. '<text x="128" y="82" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="292" y="82" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="222" y="100" ' . $text . ' data-acs-dim="2"></text>'
				. '<line x1="40" y1="175" x2="380" y2="175" ' . $thin . '/>'
				. '<text x="210" y="195" ' . $text . ' data-acs-dim="4"></text>'
				. '</svg>';
		case 'nvis':
			return '<svg viewBox="0 0 420 210" role="img" aria-label="NVIS antenna diagram">'
				. '<line x1="210" y1="50" x2="65" y2="130" ' . $stroke . '/>'
				. '<line x1="210" y1="50" x2="355" y2="130" ' . $stroke . '/>'
				. '<line x1="210" y1="50" x2="210" y2="172" ' . $thin . '/>'
				. '<circle cx="210" cy="50" r="5" fill="currentColor"/>'
				. '<text x="210" y="38" ' . $text . '>feed</text>'
				. '<text x="130" y="80" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="290" y="80" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="224" y="122" ' . $text . ' data-acs-dim="2"></text>'
				. '<text x="332" y="158" ' . $text . ' data-acs-dim="4"></text>'
				. '<line x1="35" y1="172" x2="385" y2="172" ' . $thin . '/>'
				. '<text x="210" y="198" ' . $text . ' data-acs-dim="0"></text>'
				. '</svg>';
		case 'slot':
			return '<svg viewBox="0 0 420 215" role="img" aria-label="Slot antenna diagram">'
				. '<rect x="45" y="35" width="330" height="140" ' . $thin . '/>'
				. '<rect x="125" y="97" width="170" height="14" ' . $stroke . '/>'
				. '<line x1="210" y1="88" x2="210" y2="120" ' . $stroke . '/>'
				. '<circle cx="210" cy="104" r="4" fill="currentColor"/>'
				. '<text x="210" y="82" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="318" y="108" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="56" y="109" fill="currentColor" font-size="12" text-anchor="start" data-acs-dim="3"></text>'
				. '<text x="210" y="198" ' . $text . ' data-acs-dim="2"></text>'
				. '</svg>';
		case 'vertical':
			return '<svg viewBox="0 0 420 190" role="img" aria-label="Ground plane vertical diagram">'
				. '<line x1="210" y1="15" x2="210" y2="110" ' . $stroke . '/>'
				. '<line x1="210" y1="110" x2="110" y2="160" ' . $stroke . '/>'
				. '<line x1="210" y1="110" x2="310" y2="160" ' . $stroke . '/>'
				. '<line x1="210" y1="110" x2="210" y2="170" ' . $thin . '/>'
				. '<circle cx="210" cy="110" r="5" fill="currentColor"/>'
				. '<text x="248" y="114" ' . $text . '>feed</text>'
				. '<text x="262" y="65" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="130" y="185" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="295" y="185" ' . $text . ' data-acs-dim="1"></text>'
				. '</svg>';
		case 'efhw':
			return '<svg viewBox="0 0 420 140" role="img" aria-label="End-fed half-wave diagram">'
				. '<rect x="25" y="45" width="52" height="34" ' . $thin . '/>'
				. '<text x="51" y="66" ' . $text . '>49:1</text>'
				. '<line x1="77" y1="55" x2="395" y2="55" ' . $stroke . '/>'
				. '<line x1="51" y1="79" x2="51" y2="105" ' . $stroke . '/>'
				. '<line x1="51" y1="105" x2="140" y2="105" ' . $stroke . '/>'
				. '<text x="236" y="40" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="150" y="125" ' . $text . ' data-acs-dim="1"></text>'
				. '</svg>';
		case 'loop':
			return '<svg viewBox="0 0 420 200" role="img" aria-label="Full-wave loop diagram">'
				. '<rect x="130" y="25" width="160" height="140" ' . $stroke . '/>'
				. '<circle cx="210" cy="165" r="5" fill="currentColor"/>'
				. '<text x="210" y="190" ' . $text . '>feed</text>'
				. '<text x="210" y="15" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="345" y="98" ' . $text . ' data-acs-dim="0"></text>'
				. '</svg>';
		case 'ocfd':
			return '<svg viewBox="0 0 420 140" role="img" aria-label="Off-centre fed dipole diagram">'
				. '<line x1="25" y1="55" x2="145" y2="55" ' . $stroke . '/>'
				. '<line x1="175" y1="55" x2="395" y2="55" ' . $stroke . '/>'
				. '<rect x="146" y="42" width="28" height="26" ' . $thin . '/>'
				. '<text x="160" y="90" ' . $text . '>4:1</text>'
				. '<text x="85" y="40" ' . $text . ' data-acs-dim="2"></text>'
				. '<text x="285" y="40" ' . $text . ' data-acs-dim="1"></text>'
				. '<line x1="25" y1="112" x2="395" y2="112" ' . $thin . '/>'
				. '<text x="210" y="130" ' . $text . ' data-acs-dim="0"></text>'
				. '</svg>';
		case 'jpole':
			return '<svg viewBox="0 0 420 230" role="img" aria-label="J-pole diagram">'
				. '<line x1="185" y1="15" x2="185" y2="200" ' . $stroke . '/>'
				. '<line x1="235" y1="105" x2="235" y2="200" ' . $stroke . '/>'
				. '<line x1="185" y1="200" x2="235" y2="200" ' . $stroke . '/>'
				. '<circle cx="185" cy="178" r="4" fill="currentColor"/>'
				. '<circle cx="235" cy="178" r="4" fill="currentColor"/>'
				. '<text x="128" y="55" ' . $text . '>C</text>'
				. '<text x="128" y="72" ' . $text . ' data-acs-dim="2"></text>'
				. '<text x="292" y="148" ' . $text . '>B</text>'
				. '<text x="292" y="165" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="62" y="105" ' . $text . '>A</text>'
				. '<text x="62" y="122" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="330" y="175" ' . $text . '>D</text>'
				. '<text x="330" y="192" ' . $text . ' data-acs-dim="3"></text>'
				. '<text x="210" y="222" ' . $text . '>E</text>'
				. '<text x="262" y="222" ' . $text . ' data-acs-dim="4"></text>'
				. '</svg>';
		case 'yagi':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Yagi diagram">'
				. '<line x1="30" y1="85" x2="395" y2="85" ' . $thin . '/>'
				. '<line x1="55" y1="25" x2="55" y2="145" ' . $stroke . '/>'
				. '<line x1="125" y1="35" x2="125" y2="135" ' . $stroke . '/>'
				. '<line x1="185" y1="42" x2="185" y2="128" ' . $stroke . '/>'
				. '<line x1="255" y1="47" x2="255" y2="123" ' . $stroke . '/>'
				. '<line x1="330" y1="52" x2="330" y2="118" ' . $stroke . '/>'
				. '<circle cx="125" cy="85" r="5" fill="currentColor"/>'
				. '<text x="55" y="162" ' . $text . '>reflector</text>'
				. '<text x="125" y="162" ' . $text . '>driven</text>'
				. '<text x="255" y="162" ' . $text . '>directors</text>'
				. '<text x="392" y="70" ' . $text . '>›</text>'
				. '</svg>';
		case 'quad':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Cubic quad diagram">'
				. '<line x1="30" y1="85" x2="395" y2="85" ' . $thin . '/>'
				. '<rect x="63" y="29" width="112" height="112" ' . $stroke . '/>'
				. '<rect x="158" y="34" width="102" height="102" ' . $stroke . '/>'
				. '<rect x="243" y="39" width="92" height="92" ' . $stroke . '/>'
				. '<circle cx="209" cy="136" r="5" fill="currentColor"/>'
				. '<text x="119" y="162" ' . $text . '>reflector</text>'
				. '<text x="209" y="150" ' . $text . '>driven</text>'
				. '<text x="289" y="162" ' . $text . '>directors</text>'
				. '<text x="392" y="70" ' . $text . '>›</text>'
				. '</svg>';
		case 'moxon':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Moxon rectangle diagram">'
				. '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">typical proportions</text>'
				. '<line x1="140" y1="85" x2="290" y2="85" ' . $thin . '/>'
				. '<line x1="190" y1="33" x2="190" y2="137" ' . $stroke . '/>'
				. '<line x1="190" y1="33" x2="210" y2="33" ' . $stroke . '/>'
				. '<line x1="190" y1="137" x2="210" y2="137" ' . $stroke . '/>'
				. '<line x1="232" y1="33" x2="232" y2="137" ' . $stroke . '/>'
				. '<line x1="232" y1="33" x2="215" y2="33" ' . $stroke . '/>'
				. '<line x1="232" y1="137" x2="215" y2="137" ' . $stroke . '/>'
				. '<circle cx="232" cy="85" r="5" fill="currentColor"/>'
				. '<text x="186" y="162" fill="currentColor" font-size="11" text-anchor="end">reflector</text>'
				. '<text x="236" y="162" fill="currentColor" font-size="11" text-anchor="start">driven (feed)</text>'
				. '</svg>';
		case 'hentenna':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Hentenna diagram">'
				. '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale (plan proportions)</text>'
				. '<line x1="168" y1="33" x2="168" y2="137" ' . $thin . '/>'
				. '<rect x="192" y="33" width="36" height="104" ' . $stroke . '/>'
				. '<line x1="192" y1="116" x2="228" y2="116" ' . $stroke . '/>'
				. '<line x1="210" y1="116" x2="210" y2="137" ' . $stroke . '/>'
				. '<circle cx="210" cy="116" r="5" fill="currentColor"/>'
				. '<text x="160" y="88" fill="currentColor" font-size="11" text-anchor="end">H</text>'
				. '<text x="210" y="24" ' . $text . '>W</text>'
				. '<text x="236" y="130" fill="currentColor" font-size="11" text-anchor="start">S (feed)</text>'
				. '</svg>';
		case 'delta':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Delta loop diagram">'
				. '<text x="402" y="14" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale (equilateral)</text>'
				. '<polygon points="210,33 150,137 270,137" ' . $stroke . '/>'
				. '<circle cx="210" cy="137" r="5" fill="currentColor"/>'
				. '<text x="210" y="162" ' . $text . '>feed</text>'
				. '<text x="132" y="88" fill="currentColor" font-size="11" text-anchor="end">H</text>'
				. '<text x="210" y="24" ' . $text . '>apex</text>'
				. '</svg>';
		case 'collinear':
			return '<svg viewBox="0 0 420 230" role="img" aria-label="Collinear diagram">'
				. '<line x1="210" y1="12" x2="210" y2="88" ' . $stroke . '/>'
				. '<polyline points="210,88 196,98 224,108 196,118 224,128 210,138" ' . $thin . '/>'
				. '<line x1="210" y1="138" x2="210" y2="214" ' . $stroke . '/>'
				. '<text x="285" y="55" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="262" y="117" ' . $text . '>phasing</text>'
				. '<text x="285" y="180" ' . $text . ' data-acs-dim="0"></text>'
				. '</svg>';
		case 'zepp':
			return '<svg viewBox="0 0 420 170" role="img" aria-label="Zepp antenna diagram">'
				. '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale (side view)</text>'
				. '<line x1="90" y1="55" x2="330" y2="55" ' . $stroke . '/>'
				. '<line x1="210" y1="55" x2="210" y2="120" ' . $thin . '/>'
				. '<rect x="196" y="55" width="28" height="14" ' . $thin . '/>'
				. '<text x="210" y="72" ' . $text . '>feed</text>'
				. '<text x="210" y="40" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="210" y="138" ' . $text . ' data-acs-dim="1"></text>'
				. '<text x="150" y="158" fill="currentColor" font-size="11" text-anchor="end">radiator</text>'
				. '<text x="270" y="158" fill="currentColor" font-size="11" text-anchor="start">feed line</text>'
				. '</svg>';
		case 'coil':
			return '<svg viewBox="0 0 420 180" role="img" aria-label="Loading coil antenna diagram">'
				. '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">schematic - coil shown enlarged</text>'
				. '<line x1="40" y1="55" x2="180" y2="55" ' . $stroke . '/>'
				. '<line x1="240" y1="55" x2="380" y2="55" ' . $stroke . '/>'
				. '<path d="M180,55 q7,-14 15,0 q8,14 15,0 q8,-14 15,0 q8,14 15,0" ' . $stroke . '/>'
				. '<circle cx="210" cy="55" r="5" fill="currentColor"/>'
				. '<text x="210" y="82" ' . $text . '>feed</text>'
				. '<text x="210" y="38" ' . $text . '>coil</text>'
				. '<text x="110" y="40" ' . $text . ' data-acs-dim="0"></text>'
				. '<text x="295" y="40" ' . $text . ' data-acs-dim="1"></text>'
				. '<line x1="200" y1="68" x2="200" y2="96" ' . $thin . '/>'
				. '<line x1="220" y1="68" x2="220" y2="96" ' . $thin . '/>'
				. '<text x="210" y="112" ' . $text . ' data-acs-dim="2"></text>'
				. '</svg>';
	}
	return '';
}

/**
 * Register assets (enqueued only when the shortcode renders).
 */
function acs_register_assets() {
	wp_register_style( 'antenna-calculator-suite', ACS_URL . 'assets/antenna-suite.css', array(), ACS_VERSION );
	wp_register_script( 'antenna-calculator-suite', ACS_URL . 'assets/antenna-suite.js', array(), ACS_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'acs_register_assets' );

/**
 * Shortcode: [antenna_calculator]
 *
 * Attributes:
 *  - tabs:    comma-separated subset/order of dipole,vertical,efhw,loop,ocfd,jpole,yagi,quad,moxon,hentenna,delta,collinear,zepp,coil
 *  - default: tab shown first (default dipole)
 *  - band:    preset band label selected initially (default 20 m)
 *
 * @param array $atts Attributes.
 * @return string HTML.
 */
function acs_render_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'tabs'    => '',
			'default' => 'dipole',
			'band'    => '20 m',
		),
		is_array( $atts ) ? $atts : array(),
		'antenna_calculator'
	);

	$all  = acs_antennas();
	$keys = array_keys( $all );
	if ( '' !== trim( (string) $atts['tabs'] ) ) {
		$wanted = array_map( 'trim', explode( ',', strtolower( (string) $atts['tabs'] ) ) );
		$keys   = array_values( array_intersect( $wanted, $keys ) );
		if ( empty( $keys ) ) {
			$keys = array_keys( $all );
		}
	}
	$default = in_array( $atts['default'], $keys, true ) ? $atts['default'] : $keys[0];
	$bands   = acs_bands();
	$band    = isset( $bands[ $atts['band'] ] ) ? $atts['band'] : '20 m';
	$uid     = wp_unique_id( 'acs-' );

	wp_enqueue_style( 'antenna-calculator-suite' );
	wp_enqueue_script( 'antenna-calculator-suite' );

	ob_start();
	?>
	<div class="acs-suite" id="<?php echo esc_attr( $uid ); ?>">
		<div class="acs-tabs" role="tablist" aria-label="Antenna calculators">
			<?php foreach ( $keys as $key ) : ?>
				<button type="button" role="tab"
					id="<?php echo esc_attr( $uid . '-tab-' . $key ); ?>"
					aria-controls="<?php echo esc_attr( $uid . '-panel-' . $key ); ?>"
					aria-selected="<?php echo $key === $default ? 'true' : 'false'; ?>"
					tabindex="<?php echo $key === $default ? '0' : '-1'; ?>"
					class="acs-tab<?php echo $key === $default ? ' acs-tab-active' : ''; ?>"
					data-acs-tab="<?php echo esc_attr( $key ); ?>">
					<?php echo esc_html( $all[ $key ]['label'] ); ?>
				</button>
			<?php endforeach; ?>
		</div>

		<?php foreach ( $keys as $key ) : ?>
			<section role="tabpanel"
				id="<?php echo esc_attr( $uid . '-panel-' . $key ); ?>"
				aria-labelledby="<?php echo esc_attr( $uid . '-tab-' . $key ); ?>"
				class="acs-panel"
				data-acs-panel="<?php echo esc_attr( $key ); ?>"
				<?php echo $key === $default ? '' : 'hidden'; ?>>
				<p class="acs-blurb"><?php echo esc_html( $all[ $key ]['blurb'] ); ?></p>
				<div class="acs-diagram"><?php echo acs_diagram( $key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static SVG markup. ?></div>
				<?php $panel_band = ( isset( $all[ $key ]['default_band'] ) && isset( $bands[ $all[ $key ]['default_band'] ] ) ) ? $all[ $key ]['default_band'] : $band; ?>
				<div class="acs-controls">
					<label>
						Band
						<select data-acs-band>
							<?php foreach ( $bands as $label => $freq ) : ?>
								<option value="<?php echo esc_attr( (string) $freq ); ?>"<?php selected( $label, $panel_band ); ?>>
									<?php echo esc_html( $label ); ?>
								</option>
							<?php endforeach; ?>
							<option value="custom">Custom</option>
						</select>
					</label>
					<label>
						Frequency (MHz)
						<input type="number" data-acs-freq min="0.1" max="2000" step="0.001"
							value="<?php echo esc_attr( (string) $bands[ $panel_band ] ); ?>" />
					</label>
					<?php if ( ! empty( $all[ $key ]['yagi'] ) ) : ?>
						<label>
							Design
							<select data-acs-yagi-type>
								<option value="standard">Standard boom</option>
								<option value="long">Long boom (DL6WU-style)</option>
								<option value="lfa">LFA loop-driven</option>
							</select>
						</label>
						<label>
							Elements
							<input type="number" data-acs-yagi-count min="3" max="15" step="1" value="5" />
						</label>
						<label>
							Element diameter (mm)
							<input type="number" data-acs-yagi-dia min="1" max="50" step="0.5" value="10" />
						</label>
					<?php endif; ?>
					<?php if ( ! empty( $all[ $key ]['quad'] ) ) : ?>
						<label>
							Loops
							<input type="number" data-acs-quad-count min="2" max="5" step="1" value="3" />
						</label>
						<label>
							Shape
							<select data-acs-quad-shape>
								<option value="square">Square loops</option>
								<option value="delta">Delta loops (right-isosceles)</option>
							</select>
						</label>
						<label>
							Spacing
							<select data-acs-quad-spacing>
								<option value="0.15">Close ~0.15λ (50 Ω)</option>
								<option value="0.20" selected>Standard ~0.20λ</option>
								<option value="0.25">Wide ~0.25λ (gain, match needed)</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( ! empty( $all[ $key ]['moxon'] ) ) : ?>
						<label>
							Element diameter (mm)
							<input type="number" data-acs-moxon-dia min="0.1" max="50" step="0.1" value="2" />
						</label>
					<?php endif; ?>
					<?php if ( ! empty( $all[ $key ]['delta'] ) ) : ?>
						<label>
							Shape
							<select data-acs-delta-shape>
								<option value="equilateral">Equilateral (60° apex)</option>
								<option value="right">Right-angle (90° apex)</option>
								<option value="wide">Wide/flat (120° apex)</option>
							</select>
						</label>
						<label>
							Orientation
							<select data-acs-delta-orient>
								<option value="up">Apex up △</option>
								<option value="down">Apex down ▽</option>
							</select>
						</label>
						<label>
							Feed point
							<select data-acs-delta-feed>
								<option value="apex">Apex</option>
								<option value="base" selected>Base centre</option>
								<option value="corner">Base corner</option>
								<option value="quarter">¼λ from apex (vertical pol.)</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( isset( $all[ $key ]['vf'] ) ) : ?>
						<label>
							Velocity factor
							<input type="number" data-acs-vf min="0.5" max="1" step="0.005"
								value="<?php echo esc_attr( (string) $all[ $key ]['vf'] ); ?>" />
						</label>
					<?php endif; ?>
					<?php if ( 'vertical' === $key ) : ?>
						<label>
							Radiator length
							<select data-acs-vert-len>
								<option value="0.25" selected>Quarter-wave (1/4)</option>
								<option value="0.625">5/8-wave</option>
								<option value="0.875">7/8-wave</option>
							</select>
						</label>
						<label>
							Radial droop
							<select data-acs-droop>
								<option value="0">Flat (0°)</option>
								<option value="30">30° droop</option>
								<option value="45" selected>45° droop</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( 'zepp' === $key ) : ?>
						<label>
							Type
							<select data-acs-zepp-type>
								<option value="zepp">Zepp</option>
								<option value="double-zepp">Double Zepp</option>
								<option value="extended-zepp">Extended Double Zepp</option>
							</select>
						</label>
						<label>
							Matching
							<select data-acs-zepp-match>
								<option value="tuner">Antenna tuner / coupler</option>
								<option value="direct">Direct feed</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( 'inverted_v' === $key ) : ?>
						<label>
							Leg angle below horizontal
							<select data-acs-iv-angle>
								<option value="0">0° (flat dipole)</option>
								<option value="15">15°</option>
								<option value="30">30°</option>
								<option value="45" selected>45° (classic inverted-V)</option>
								<option value="60">60°</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( 'nvis' === $key ) : ?>
						<label>
							Type
							<select data-acs-nvis-type>
								<option value="dipole" selected>Horizontal dipole</option>
								<option value="inverted-v">Inverted-V</option>
							</select>
						</label>
						<label>
							Feedpoint height above ground (m)
							<input type="number" data-acs-nvis-height min="0.5" max="200" step="0.1" value="8" />
						</label>
						<label data-acs-nvis-angle-ctrl hidden>
							Leg angle below horizontal
							<select data-acs-nvis-angle>
								<option value="0">0° (flat)</option>
								<option value="15">15°</option>
								<option value="30" selected>30°</option>
								<option value="45">45°</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( 'slot' === $key ) : ?>
						<label>
							Mode
							<select data-acs-slot-mode>
								<option value="flat" selected>Flat plate</option>
								<option value="tube">Alford tube</option>
							</select>
						</label>
						<label>
							Slot width
							<select data-acs-slot-width>
								<option value="0.02">Narrow (0.02 λ)</option>
								<option value="0.05" selected>Standard (0.05 λ)</option>
								<option value="0.10">Wide (0.10 λ)</option>
							</select>
						</label>
					<?php endif; ?>
					<?php if ( 'coil' === $key ) : ?>
						<label>
							Mode
							<select data-acs-coil-mode>
								<option value="load">Loading coil (shorten one band)</option>
								<option value="trap">Trap (add a second band)</option>
							</select>
						</label>
						<label data-acs-coil-load-ctrl>
							Antenna
							<select data-acs-coil-type>
								<option value="vertical">Vertical - base-loaded</option>
								<option value="dipole-centre">Centre-loaded dipole</option>
								<option value="dipole-end">End-loaded dipole</option>
							</select>
						</label>
						<label data-acs-coil-load-ctrl>
							Available wire per half / radiator (m) - or use Target
							<input type="number" data-acs-coil-wire min="0.2" max="200" step="0.01" value="" placeholder="blank = use Target %" />
						</label>
						<label data-acs-coil-load-ctrl>
							Coil position
							<select data-acs-coil-position>
								<option value="base" selected>At feed / base</option>
								<option value="centre">Middle of radiator</option>
								<option value="third">One-third from feed</option>
								<option value="end">Near the tip</option>
							</select>
						</label>
						<label data-acs-coil-load-ctrl>
							Radiation resistance (Ω) - blank = auto-estimate
							<input type="number" data-acs-coil-rad min="0.5" max="500" step="0.5" value="" placeholder="auto" />
						</label>
						<label data-acs-coil-load-ctrl>
							Coil Q (starting estimate)
							<input type="number" data-acs-coil-q min="20" max="400" step="5" value="150" />
						</label>
						<label data-acs-coil-load-ctrl>
							Target shortening (% of full size)
							<input type="number" data-acs-coil-short min="10" max="100" step="1" value="60" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Lower band frequency (MHz)
							<input type="number" data-acs-trap-low min="0.1" max="2000" step="0.001" value="7.10" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Upper band frequency (MHz)
							<input type="number" data-acs-trap-high min="0.1" max="2000" step="0.001" value="14.20" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Trap resonant frequency (MHz) - blank = upper band
							<input type="number" data-acs-trap-f0 min="0.1" max="2000" step="0.001" value="" placeholder="blank = upper band" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Trap capacitance (pF)
							<input type="number" data-acs-trap-cap min="10" max="10000" step="10" value="200" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Trap coil Q (starting estimate)
							<input type="number" data-acs-coil-q-trap min="20" max="400" step="5" value="100" />
						</label>
						<label data-acs-coil-trap-ctrl hidden>
							Power (W) for voltage estimate
							<input type="number" data-acs-trap-power min="1" max="5000" step="1" value="100" />
						</label>
					<?php endif; ?>
				</div>
				<div class="acs-results" data-acs-results aria-live="polite"></div>
				<?php if ( 'vertical' === $key ) : ?>
					<div class="acs-vert-info" data-acs-vert-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'yagi' === $key ) : ?>
					<div class="acs-yagi-info" data-acs-yagi-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'quad' === $key ) : ?>
					<div class="acs-quad-info" data-acs-quad-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'moxon' === $key ) : ?>
					<div class="acs-moxon-info" data-acs-moxon-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'hentenna' === $key ) : ?>
					<div class="acs-hentenna-info" data-acs-hentenna-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'delta' === $key ) : ?>
					<div class="acs-delta-info" data-acs-delta-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'zepp' === $key ) : ?>
					<div class="acs-zepp-info" data-acs-zepp-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'coil' === $key ) : ?>
					<div class="acs-coil-info" data-acs-coil-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'inverted_v' === $key ) : ?>
					<div class="acs-iv-info" data-acs-iv-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'nvis' === $key ) : ?>
					<div class="acs-nvis-info" data-acs-nvis-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'slot' === $key ) : ?>
					<div class="acs-slot-info" data-acs-slot-info aria-live="polite"></div>
				<?php endif; ?>
				<?php if ( 'slot' === $key ) : ?>
					<p class="acs-note"><span data-acs-slot-note-plate>Starting-point slot and plate dimensions for a plate of the size shown or larger. Slot length, width and plate size all shift resonance and feedpoint impedance – trim by bridging the slot ends or with a tuning stub, and measure in place.</span><span data-acs-slot-note-tube hidden>Starting-point slot and tube dimensions for a tube of the diameter shown or larger. Slot length, width and tube diameter all shift resonance and feedpoint impedance – trim by bridging the slot ends or with a tuning stub, and measure in place.</span></p>
				<?php else : ?>
					<p class="acs-note">Practical wire lengths for typical insulated or bare wire. Cut a little long and trim to resonance in place - height, nearby objects and wire type all shift the final length.</p>
				<?php endif; ?>
			</section>
		<?php endforeach; ?>
	</div>
	<?php
	return ob_get_clean();
}
add_shortcode( 'antenna_calculator', 'acs_render_shortcode' );
