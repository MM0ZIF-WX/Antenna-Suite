=== Antenna Calculator Suite ===
Author: Marcus Hazel-McGown - MM0ZIF - https://mm0zif.radio
Tags: amateur radio, antenna, calculator, dipole, vertical, loop, yagi
Requires at least: 5.8
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 2.4.5
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Tabbed antenna build calculators in one shortcode: dipole, inverted-V, NVIS low horizontal dipole and inverted-V, slot antenna, vertical (1/4, 5/8 and 7/8-wave), end-fed half-wave, full-wave loop, off-centre fed dipole, J-pole, collinear, Yagi (standard, long boom and LFA loop-driven), cubic quad (square or delta loops), Moxon rectangle, Hentenna, delta loop, Zepp / Double Zepp / Extended Double Zepp and loading coils and traps for shortened and multiband horizontal and vertical antennas.

== Description ==

One shortcode, `[antenna_calculator]`, renders a tabbed set of practical wire-antenna calculators:

* **Dipole** — total wire and each leg.
* **Inverted V** — centre-fed half-wave dipole with sloping legs: same wire length as a dipole, with leg angle below horizontal (0-60 degrees, 45 degrees classic) driving vertical drop per leg, horizontal reach, overall span and a rough feedpoint impedance estimate (about 73 ohms flat, about 50 ohms at 45 degrees).
* **NVIS Antenna** — near-vertical incidence skywave wire: half-wave dipole or inverted-V flown low (roughly 0.1-0.25 wavelengths) for regional coverage with no skip hole overhead. Type selector (flat dipole or inverted-V with leg angle), feedpoint height input; outputs total wire, each leg, height in wavelengths, wire-end/tip height, overall span, a rough feedpoint impedance estimate and estimated peak takeoff angle, with an NVIS suitability verdict for the height (ideal / good / marginal / not NVIS) and feed guidance.
* **Slot Antenna** — half-wave slot, fed across the centre: flat-plate mode (slot length and width, minimum recommended plate length and height) or Alford tube mode (vertical slot in a tube of about 1/8 wavelength diameter, tube-length minimum), with a rough feedpoint impedance estimate (falling as the slot widens), the free-space half-wavelength for comparison, choke-balun feed guidance and polarisation/orientation explained for both modes (flat plate broadside; Alford tube near-omnidirectional horizontal).
* **Vertical (1/4, 5/8, 7/8-wave)** — radiator and radials for a ground-plane, with a 1/4 / 5/8 / 7/8 length selector, radial droop input, pole-needed output, published-typical feedpoint impedance ranges and matching guidance (droop / base coil / L-network warning).
* **End-Fed Half-Wave** — wire length plus a 0.05-wavelength counterpoise, with the 49:1 unun note.
* **Full-Wave Loop** — perimeter, square-loop sides and delta-loop sides.
* **Off-Centre Fed Dipole** — total, long leg and short leg for the classic 4:1-balun multiband wire.
* **J-Pole** — A/B/C/D/E matching-stub and radiator dimensions with velocity factor.
* **Yagi** — standard-boom, long-boom (DL6WU-style) and LFA loop-driven designs; reflector, driven element (or closed loop sides DE1/DE2 for LFA) and director lengths with positions from the reflector, boom length, element count, element diameter and diameter correction. LFA guidance covers the ~50 ohm loop feedpoint, choke/Pawsey-stub balun and loop trimming. Starting dimensions — model or measure before committing to metal.
* **Cubic Quad** — two to five full-wave loops (reflector, driven, directors) on a boom, square or delta shapes; perimeters scaled from the driven loop (reflector +4%, directors −4% tapering), side/base/height lengths, spreader diagonals for square loops, positions and boom length. Spacing selector (close ~0.15λ, standard ~0.20λ, wide ~0.25λ) with feedpoint-impedance guidance per spacing. Starting dimensions — model or measure before committing to metal.
* **Moxon** — two-element Moxon rectangle from Cebik regression equations: overall width A, driven bend B, end gap C, reflector bend D, overall depth E, and total driven/reflector wire lengths (A+2B / A+2D), with an element-diameter input. Guidance covers the ~50 ohm feedpoint, modelled gain/front-to-back, the critical end gap, and an out-of-range warning when diameter/wavelength leaves the modelled range. Starting dimensions — model or measure before committing to metal.
* **Hentenna** — classic Japanese Hentenna dimensions: long sides 1/2 wavelength, top/bottom wires and feed crossbar 1/6 wavelength, feed crossbar starting point 1/10 wavelength above the bottom wire, outer-loop and upper-loop perimeters. Guidance covers feeding across the lower matching loop, sliding the crossbar to tune the match (typically 50-75 ohms), polarisation by orientation, and trimming. Starting dimensions — model or measure before committing to metal.
* **Delta Loop** — single full-wave delta (triangular) loop with shape presets (equilateral 60° apex, right-angle 90°, wide/flat 120°), apex-up/apex-down orientation, and feed-point selection (apex, base centre, base corner, or a quarter wavelength from the apex for vertical polarisation). Outputs overall perimeter (suite loop constant), sloping sides, base width, triangle height and, except at the quarter feed point, the 75 ohm quarter-wave matching-section length. Guidance covers feedpoint impedance and polarisation by feed position. Starting dimensions — cut long and trim to resonance.
* **Collinear (2 x 5/8)** — two 5/8-wave section lengths and overall length; phasing network not included.
* **Zepp / Double Zepp / Extended Double Zepp** — classic wire antennas from the Zeppelin design. Zepp: half-wave radiator with quarter-wave open-wire matching section. Double Zepp: two half-waves centre-fed. Extended Double Zepp: 5/8 wave per side for lower take-off angles. Type and matching selector; all present high feedpoint impedance needing a tuner or coupler.
* **Loading Coils & Traps** — two modes in one tab. Loading-coil mode sizes a starting-point inductance to resonate a shortened horizontal dipole or vertical (antenna type, available wire, coil position, radiation resistance with auto-estimate, coil Q and target shortening; outputs required reactance/inductance, estimated loss and efficiency with position and trimming guidance). Trap mode sizes a parallel LC trap from a chosen capacitor and resonant frequency (default midway between the two bands), showing its reactance on each band — inductive below resonance, capacitive above — with voltage/current and trimming warnings. Both need in-place trimming with an analyser.

Each tab has band presets from 160 m to 70 cm, a custom frequency input, and results in metres and feet/inches that update as you type. Lengths use the practical constants (half-wave 143/f, quarter-wave 71.5/f, loop perimeter 306.3/f) and every tab reminds builders to cut long and trim to resonance in place.

Attributes:

* `tabs="dipole,ocfd"` — show only some antennas, in your order.
* `default="ocfd"` — tab shown first.
* `band="40 m"` — preset band selected initially.

== Installation ==

1. Upload the plugin folder to `wp-content/plugins/`, or install the zip via Plugins → Add New.
2. Activate it.
3. Add `[antenna_calculator]` to any page.

== Automatic updates ==

The plugin checks the GitHub repository at https://github.com/MM0ZIF-WX/Antenna-Suite for published Releases, with versioned Git tags as a fallback. Versioned tags such as `v1.2.3` or `1.2.3` are supported; the plugin header in a release must report the matching version. WordPress offers an update when the released version is newer than the installed version.

A WordPress-ready zip release asset named `antenna-calculator-suite-1.2.3.zip` (or `antenna-calculator-suite.zip`) is preferred; attach one when available. The release source archive can also be scanned for `antenna-calculator-suite.php`, whether at the package root or inside `antenna-calculator-suite/`. Results are cached briefly; WordPress's **Check again** action forces a fresh check.

Public repositories need no credentials. For a **private repository**, define a read-only GitHub token in `wp-config.php`, never in this repository or in shortcode:

`define( 'ACS_GITHUB_TOKEN', 'your-read-only-token' );`

A fine-grained token needs **Contents: read** and **Metadata: read** for this repository. A classic `repo` token also works but grants broader access; prefer a fine-grained read-only token. The token is sent only to GitHub API checks and downloads belonging to `MM0ZIF-WX/Antenna-Suite`. Alternatively, return a token through the `acs_github_updater_token` filter. The WordPress server must also be allowed to make outbound HTTPS requests.

== Changelog ==

= 2.4.5 =
* Slot footnote is now mode-specific: Alford tube mode shows tube wording (tube diameter/length) instead of the plate wording, toggled with the Mode selector.

= 2.4.4 =
* Wording fixes: slot blurb now states polarisation is across the slot (not "follows slot orientation"); slot plate-height minimum clarified as a quarter wavelength either side of the slot centre; en dashes used consistently in slot row labels and guidance.

= 2.4.3 =
* Slot Antenna gains an Alford tube mode (vertical slot in a conductive tube of about 1/8 wavelength diameter: tube diameter and minimum tube length outputs, tube diagram) alongside the flat-plate mode, plus explicit polarisation and orientation guidance for both (flat plate broadside radiation, vertical polarisation as drawn / horizontal when turned; Alford tube near-omnidirectional horizontal polarisation).

= 2.4.2 =
* Fixes: Zepp tab label now reads Extended Double Zepp, matching the blurb, selector and docs; Slot tab gets a plate-specific footnote instead of the generic wire-length note; slot feed guidance no longer duplicates choke balun/coax choke; slot plate minimums are relabelled (slot + quarter wavelength each end) with the ideal wavelength-of-plate guidance clarified; slot diagram plate-height label moved inside the plate so it no longer overlaps the edge.

= 2.4.1 =
* Slot Antenna tab now defaults to the 70 cm band (433.50 MHz) on load - a practical plate-sized slot (about 33 cm in a roughly 68 x 35 cm plate) instead of the suite-wide 20 m default. Other tabs keep the shortcode band default.

= 2.4.0 =
* Added Slot Antenna tab: half-wave slot in a conductive plate, centre-fed across the slot. Slot-width selector (narrow/standard/wide), velocity-factor input; outputs slot length and width, minimum recommended plate length and height, rough feedpoint impedance estimate (about 500 ohms narrow falling to about 340 wide) and free-space half-wavelength for comparison, with choke-balun feed and plate-size guidance. Seventeen tabs in total.

= 2.3.2 =
* NVIS tab defaults changed to a friendlier first view: 40 m (7.10 MHz), 8 m feedpoint height, horizontal dipole - about 0.19 wavelengths up with a roughly 20 m span, squarely in NVIS territory, instead of the suite-wide 20 m default and 12 m height. Other tabs keep the shortcode band default.

= 2.3.1 =
* Deep-linking: tabs can now be linked to directly. Loading the page with a fragment such as #nvis, #inverted-v, #tab-nvis or a generated panel id (acs-1-panel-nvis) activates that tab and scrolls the suite into view; clicking or keyboard-switching a tab updates the fragment via history.replaceState (no page jump), and later hash changes (back/forward, in-page links) switch tabs to match.

= 2.3.0 =
* Added NVIS Antenna tab: near-vertical incidence skywave half-wave dipole or inverted-V flown low. Type selector (flat dipole / inverted-V with leg angle), feedpoint-height input; outputs total wire, each leg, height in wavelengths, end/tip height, overall span, rough feedpoint impedance estimate and estimated peak takeoff angle, with an NVIS suitability verdict for the height and choke-balun feed guidance. Sixteen tabs in total.

= 2.2.3 =
* Added Inverted V tab: centre-fed half-wave dipole with legs sloping down from the feedpoint. Leg-angle selector below horizontal (0, 15, 30, 45, 60 degrees; 45 selected, the classic 90-degree included angle). Outputs total wire, each leg, vertical drop per leg, horizontal reach per leg, overall span and a rough feedpoint impedance estimate, with geometry and choke-balun guidance. Dipole tab now stands alone as Dipole.

= 2.2.2 =
* Accessibility: calculator tab buttons now use roving tabindex (active tab 0, others -1) and support Arrow Left/Right/Up/Down/Home/End keyboard navigation.
* Accessibility: tab ARIA state (aria-selected/tabindex) kept in sync when switching tabs.

= 2.2.1 =
* Trap fixes: resonant frequency now defaults to the upper band (the classic trap-dipole design point, where the parallel LC isolates the outer wire) instead of midway between bands; lossy parallel impedance with Rp = Q*sqrt(L/C) replaces the lossless reactance figure; estimated trap voltage at resonance from a power input; plausibility warnings for extreme capacitances/inductances; trap fields are now properly hidden in loading-coil mode.

= 2.2.0 =
* Added Trap mode to the Loading Coils tab (now Loading Coils & Traps): parallel LC trap sized from a chosen capacitance and resonant frequency (blank = geometric mean of the two band frequencies). Shows resonant frequency, chosen capacitance, required inductance, and trap reactance on the lower band (inductive), upper band (capacitive) and at the design frequency, plus estimated trap loss. Schematic dipole diagram with traps in each half. Fourteen tabs in total (trap is a mode, not a new tab).

= 2.1.1 =
* Loading Coils fixes: coil position now defaults to base for a vertical (and follows the antenna-type selector); the Target shortening percentage drives the wire length when the wire field is left blank; radiation resistance is now estimated from electrical length by default (manual field overrides), giving realistic efficiency for shortened radiators; a warning appears below 25% of full size; the diagram places the coil at the selected position and no longer overlaps labels on very short wires.

= 2.1.0 =
* Added Loading Coils tab: starting-point inductance for shortened horizontal dipoles and verticals. Antenna-type selector (base-loaded vertical, centre-loaded dipole, end-loaded dipole), available wire per half/radiator, coil position, assumed radiation resistance, coil Q and target shortening percentage. Outputs shortened wire, full-size comparison, required reactance and inductance, estimated coil loss resistance and radiation efficiency, with guidance on coil position, loss trade-offs and trimming in place. Fourteen tabs in total.
* Schematic side-view diagram showing shortened wire against full size, with the coil drawn enlarged (not to scale).

= 2.0.0 =
* Added Zepp / Double Zepp / Extended Double Zepp tab: classic wire antennas from the Zeppelin design. Zepp: half-wave radiator with quarter-wave open-wire matching section. Double Zepp: two half-waves centre-fed. Extended Double Zepp: 5/8 wave per side. Type and matching selector per variant; published-typical feedpoint impedance guidance for each. Thirteen tabs in total; suite page copy updated.
* Type selector (Zepp / Double Zepp / Extended Double Zepp) and matching selector (tuner / direct) in the Zepp tab controls.
* To-scale side-view diagram marking radiator and matching section lengths.
* Updated plugin and author URLs to https://mm0zif.radio; updates still come from GitHub MM0ZIF-WX/Antenna-Suite.

= 1.9.0 =
* Added Delta Loop tab: single full-wave triangular loop with equilateral (60 degree apex), right-angle (90 degree) and wide/flat (120 degree) shape presets, apex-up/apex-down orientation, and feed-point selection (apex, base centre, base corner, quarter wavelength from the apex for vertical polarisation). Perimeter uses the suite loop constant (306.3/f); outputs sloping sides, base width, triangle height and the 75 ohm quarter-wave matching-section length (except at the quarter feed point), with feedpoint-impedance and polarisation guidance per feed position and a to-scale dimensioned diagram. Thirteen tabs in total; suite page copy updated to thirteen designs.

= 1.8.1 =
* Invalid-frequency handling: clearing the frequency (or entering an invalid value) now clears stale diagram dimension figures and guidance and restores the static diagram, instead of leaving the last valid values on screen.
* Results column is always in metres (sub-metre values show three decimal places in metres instead of switching to centimetres under the Metres heading).
* Hentenna guidance now links to the Hentenna article on mm0zif.radio.

= 1.8.0 =
* Added Hentenna tab: classic dimensions (long sides 1/2 wavelength, width 1/6 wavelength, feed crossbar starting point 1/10 wavelength above the bottom wire), outer-loop and upper-loop perimeters, a to-scale dimensioned front-view diagram (H, W and S), and guidance on feeding across the lower matching loop, sliding the crossbar to tune the match, polarisation by orientation, and trimming. Eleven tabs in total; suite page copy updated to eleven designs.

= 1.7.1 =
* Moxon diagram redrawn to scale (plan view, one shared px-per-metre scale on both axes, so width A against depth E is drawn as built instead of the previous exaggerated-depth schematic) with leader-line dimension labels for A, B, C, D and E, and element labels anchored outward from the close-spaced mains.

= 1.7.0 =
* Added Moxon tab: two-element Moxon rectangle wire beam using Cebik (W4RNL) regression equations in log10(wire diameter / wavelength). Outputs A (overall width), B (driven bend, each end), C (gap between element ends), D (reflector bend, each end), E (overall depth), plus total driven (A+2B) and reflector (A+2D) wire lengths, with an element-diameter input. Guidance covers the ~50 ohm modelled feedpoint, free-space modelled gain/front-to-back cautions, the critical end gap, and a warning outside the modelled diameter/wavelength range. Ten tabs in total; suite page copy updated to ten designs.

= 1.6.2 =
* Cubic Quad diagram: boom axis is now inset by the widest loop glyph half-width, so first/last loops are never clipped by the diagram edges (previously the rightmost square loop ran past the viewBox at some counts/spacings).
* Cubic Quad two-loop boom row now reads "Boom length (reflector to driven)" instead of referring to a director that is not there.

= 1.6.1 =
* Cubic Quad fixes: reflector/director percentage wording corrected to 4% to match the calculation factors; delta shape now labelled right-isosceles in the selector, blurb and guidance (base = sloping side x sqrt(2), height = base / 2); per-loop perimeter rows added, plus a 70 ohm quarter-wave matching-section length (physical, VF 0.66) at wide spacing; diagram glyphs are now proportional with true cut-length figures above each loop and a not-to-scale caption; two-loop guidance no longer refers to directors; loop-count clamping is now written back into the field on change instead of happening silently.
* Plugin header link now points at the GitHub repository.

= 1.6.0 =
* Added Cubic Quad tab: two to five full-wave loops on a boom (reflector, driven, directors), square or delta (right-isosceles) loop shapes, loop count, and spacing selector (close ~0.15 wavelengths for about 50 ohms direct feed, standard ~0.20, wide ~0.25 for gain with matching). Perimeters scale from the driven loop using the suite loop constant (reflector x1.04, directors x0.96 tapering); outputs include side/sloping-side cut lengths, delta base and height, square spreader diagonals, positions from the reflector and boom length, plus spacing-dependent feedpoint guidance. Dynamic diagram draws the loops along the boom with the feed marked on the driven loop. Starting dimensions — model or measure before committing to metal.

= 1.5.0 =
* Yagi tab: added LFA loop-driven design option. The driven element becomes a closed rectangular loop laid flat along the boom (DE1/DE2 sides joined at the ends, fed at the centre of DE2), with close-spaced first director and director gaps ramping to 0.40 wavelengths. Guidance block covers the ~50 ohm presented feedpoint in optimised designs (no gamma/T match in principle), 1:1 choke or Pawsey-stub balun advice, loop trimming for SWR, and a link to G0KSC free LFA designs. The diagram now draws the joined loop with the feed marked on DE2. Dimensions are LFA-style starting dimensions scaled by wavelength — model or measure before committing to metal.

= 1.4.1 =
* Yagi diagram now rebuilds from the current element count and positions instead of a static five-element drawing.
* Collinear 5/8 section length now uses the suite wire constant scaled by velocity factor relative to 0.95, matching the Vertical tab length at the default VF.

= 1.4.0 =
* Vertical tab (renamed from Quarter-Wave Vertical): radiator length selector (1/4-wave, 5/8-wave, 7/8-wave) and radial droop input (flat, 30°, 45°). Outputs now include radiator length scaled by electrical length, unchanged quarter-wave radials, minimum pole height, published-typical feedpoint impedance ranges (labelled), and matching guidance: droop tuning for 1/4, base-coil starting guide for 5/8, and a measure-first L-network warning for 7/8. Links to the quarter-wave, 5/8-wave and 7/8-wave build articles and the antennas hub.

= 1.3.1 =
* Added Yagi tab: standard-boom and long-boom (DL6WU-style); reflector, driven element and director lengths with positions measured from the reflector, boom length (metres, feet/inches and wavelengths); boom type, element count (3-15), element diameter (mm) and modest element-diameter correction; new diagram. Lengths are starting dimensions — model or measure before committing to metal.
* Added `yagi` to the shortcode `tabs` list.
* Merged the 1.3.1 calculator update onto the master while keeping automatic GitHub release updates, and pointed plugin and author URLs at https://mm0zif.radio; updates still come from GitHub `MM0ZIF-WX/Antenna-Suite`.

= 1.3.0 =
* Added automatic version checks against published GitHub Releases for `MM0ZIF-WX/Antenna-Suite`, with versioned-tag fallback, release-asset selection, source-package normalization, cached checks, private-repository tokens, and authenticated GitHub downloads.
* Changed the project URL to the GitHub repository.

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
