=== Antenna Calculator Suite ===
Author: Marcus Hazel-McGown - MM0ZIF - https://mm0zif.radio
Tags: amateur radio, antenna, calculator, dipole, vertical, loop
Requires at least: 5.8
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.2.2
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Tabbed antenna build calculators in one shortcode: dipole / inverted-V, quarter-wave vertical, end-fed half-wave, full-wave loop and off-centre fed dipole.

== Description ==

One shortcode, `[antenna_calculator]`, renders a tabbed set of practical wire-antenna calculators:

* **Dipole / Inverted-V** — total wire and each leg.
* **Quarter-Wave Vertical** — radiator and radials for a ground-plane.
* **End-Fed Half-Wave** — wire length plus a 0.05-wavelength counterpoise, with the 49:1 unun note.
* **Full-Wave Loop** — perimeter, square-loop sides and delta-loop sides.
* **Off-Centre Fed Dipole** — total, long leg and short leg for the classic 4:1-balun multiband wire.

Each tab has band presets from 160 m to 70 cm, a custom frequency input, and results in metres and feet/inches that update as you type. Lengths use the practical constants (half-wave 143/f, quarter-wave 71.5/f, loop perimeter 306.3/f) and every tab reminds builders to cut long and trim to resonance in place.

Attributes:

* `tabs="dipole,ocfd"` — show only some antennas, in your order.
* `default="ocfd"` — tab shown first.
* `band="40 m"` — preset band selected initially.

== Installation ==

1. Upload the plugin folder to `wp-content/plugins/`, or install the zip via Plugins → Add New.
2. Activate it.
3. Add `[antenna_calculator]` to any page.

== Changelog ==

= 1.0.0 =
* Initial release: five tabbed calculators (dipole/inverted-V, quarter-wave vertical, EFHW, full-wave loop, off-centre fed dipole), band presets, live results in metres and feet/inches.

= 1.1.0 =
* Added J-pole tab (A/B/C/D/E dimensions with velocity factor input, matching the standalone J-pole calculator defaults) and two-section 5/8-wave collinear tab.

= 1.1.1 =
* Result table values no longer wrap their unit onto a second line.

= 1.1.2 =
* Results table scrolls within the card on narrow screens instead of overflowing it (Firefox); element names may wrap.

= 1.2.0 =
* Labelled SVG diagram on every tab, with dimension labels that update live with frequency and velocity factor.

= 1.2.1 =
* J-pole diagram dimension values sit beside their elements, including D and E.

= 1.2.2 =
* Quarter-wave vertical diagram marks the feedpoint.
