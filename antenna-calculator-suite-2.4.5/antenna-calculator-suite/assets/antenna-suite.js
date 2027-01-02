(function () {
	'use strict';

	// Practical constants (metres, f in MHz), matching common wire-antenna
	// practice: half-wave 143/f, quarter-wave 71.5/f, full-wave loop
	// perimeter 306.3/f (1005/f feet).
	var CALCS = {
		dipole: function (f) {
			return [
				['Total wire length', 143 / f],
				['Each leg', 71.5 / f]
			];
		},
		// Inverted-V: centre-fed half-wave dipole with each leg sloping
		// down from the feedpoint at the chosen angle below horizontal.
		// Wire length is unchanged from a flat dipole - only the geometry
		// (vertical drop per leg, horizontal reach, overall span) and the
		// rough feedpoint impedance estimate change with angle.
		inverted_v: function (f, vf, panel) {
			var total = 143 / f;
			var leg = 71.5 / f;
			var angleSel = panel ? panel.querySelector('[data-acs-iv-angle]') : null;
			var angle = angleSel ? parseFloat(angleSel.value) : 45;
			if (!isFinite(angle) || angle < 0 || angle > 75) { angle = 45; }
			var rad = angle * Math.PI / 180;
			var drop = leg * Math.sin(rad);   // feedpoint height above the tips
			var reach = leg * Math.cos(rad);  // horizontal distance per leg
			// Rough estimate anchored on published values: about 73 ohms
			// flat, about 50 ohms at a 45-degree leg angle.
			var impedance = 73 - 0.5 * angle;
			var rows = [
				['Total wire length', total],
				['Each leg', leg],
				['Vertical drop per leg (feedpoint to tips)', drop],
				['Horizontal reach per leg', reach],
				['Overall span (tip to tip)', reach * 2],
				['Feedpoint impedance (rough estimate)', impedance, 'ohms']
			];
			rows.ivAngle = angle;
			return rows;
		},
		// NVIS: half-wave dipole or inverted-V flown low (roughly
		// 0.1-0.25 wavelengths) so the lobe peaks near the zenith.
		// Wire length is the suite half-wave constant; height drives
		// the in-wavelengths figure, tip height, a rough impedance
		// estimate and the image-theory peak elevation angle
		// (sin(theta) = 1/(4h) once h >= 0.25 wavelengths, else 90).
		nvis: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var total = 143 / f;
			var leg = 71.5 / f;
			var typeSel = panel ? panel.querySelector('[data-acs-nvis-type]') : null;
			var type = (typeSel && typeSel.value === 'inverted-v') ? 'inverted-v' : 'dipole';
			var hInput = panel ? panel.querySelector('[data-acs-nvis-height]') : null;
			var height = hInput ? parseFloat(hInput.value) : NaN;
			if (!isFinite(height) || height <= 0) { height = 0.15 * lambda; }
			height = Math.max(0.5, Math.min(200, height));
			var angle = 30;
			if (type === 'inverted-v') {
				var aSel = panel ? panel.querySelector('[data-acs-nvis-angle]') : null;
				angle = aSel ? parseFloat(aSel.value) : 30;
				if (!isFinite(angle) || angle < 0 || angle > 60) { angle = 30; }
			}
			var rad = angle * Math.PI / 180;
			var drop = (type === 'inverted-v') ? leg * Math.sin(rad) : 0;
			var reach = (type === 'inverted-v') ? leg * Math.cos(rad) : leg;
			var tipHeight = Math.max(0, height - drop);
			var effHeight = (type === 'inverted-v') ? (height - drop / 2) : height;
			var effLambda = effHeight / lambda;
			var heightLambda = height / lambda;
			var peak = (effLambda >= 0.25)
				? Math.asin(Math.min(1, 1 / (4 * effLambda))) * 180 / Math.PI
				: 90;
			// Rough resistance estimate anchored on published values:
			// about 25-30 ohms at 0.1 wavelengths, about 50 ohms near
			// 0.16 wavelengths, 73 ohms free-space at 0.25 wavelengths.
			var impedance = 73 * Math.pow(Math.sin(2 * Math.PI * Math.min(effLambda, 0.25)), 2);
			if (type === 'inverted-v') { impedance *= (1 - 0.25 * Math.sin(rad)); }
			impedance = Math.round(impedance * 10) / 10;
			var rows = [
				['Total wire length', total],
				['Each leg', leg],
				[type === 'inverted-v' ? 'Feedpoint (apex) height above ground' : 'Wire height above ground', height],
				['Height in wavelengths', heightLambda, 'lambda'],
				[type === 'inverted-v' ? 'Tip height above ground' : 'End height above ground', tipHeight],
				['Overall span (tip to tip)', (type === 'inverted-v') ? reach * 2 : total],
				['Feedpoint impedance (rough estimate)', impedance, 'ohms'],
				['Peak takeoff angle (estimate)', Math.round(peak), 'deg']
			];
			rows.nvisType = type;
			rows.nvisAngle = angle;
			rows.nvisPeak = Math.round(peak);
			rows.nvisEffLambda = effLambda;
			rows.nvisTipHeight = tipHeight;
			return rows;
		},
		// Slot antenna: half-wave slot in a conductive plate, fed
		// across the centre. Resonant length is just under a half
		// wavelength (0.5 * VF); the complementary-dipole feedpoint
		// impedance is high for a narrow slot and falls as the slot
		// is widened. Plate minimums allow a quarter wavelength of
		// conductor beyond the slot on every side.
		slot: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var slotLen = lambda * 0.5 * vf;
			var wSel = panel ? panel.querySelector('[data-acs-slot-width]') : null;
			var wf = wSel ? parseFloat(wSel.value) : 0.05;
			if (!isFinite(wf) || wf <= 0) { wf = 0.05; }
			var impedance;
			if (wf <= 0.03) { impedance = 500; }
			else if (wf <= 0.07) { impedance = 440; }
			else { impedance = 340; }
			var modeSel = panel ? panel.querySelector('[data-acs-slot-mode]') : null;
			var mode = (modeSel && modeSel.value === 'tube') ? 'tube' : 'flat';
			var rows;
			if (mode === 'tube') {
				// Alford tube: vertical slot along a conductive tube.
				// Around 1/8 wavelength tube diameter keeps the azimuth
				// pattern near-omnidirectional.
				rows = [
					['Slot length', slotLen],
					['Slot width', lambda * wf],
					['Tube diameter – recommended (about ⅛ wavelength)', lambda / 8],
					['Tube length – minimum (slot + ¼λ each end)', slotLen + lambda * 0.5],
					['Feedpoint impedance (rough estimate)', impedance, 'ohms'],
					['Free-space half wavelength (for comparison)', lambda * 0.5]
				];
			} else {
				rows = [
					['Slot length', slotLen],
					['Slot width', lambda * wf],
					['Plate length – minimum (slot + ¼λ each end)', slotLen + lambda * 0.5],
					['Plate height – minimum (¼λ either side of slot centre)', lambda * 0.5],
					['Feedpoint impedance (rough estimate)', impedance, 'ohms'],
					['Free-space half wavelength (for comparison)', lambda * 0.5]
				];
			}
			rows.slotWidthFactor = wf;
			rows.slotMode = mode;
			return rows;
		},
		vertical: function (f, vf, panel) {
			var lenSel = panel ? panel.querySelector('[data-acs-vert-len]') : null;
			var frac = lenSel ? parseFloat(lenSel.value) : 0.25;
			if (!isFinite(frac) || frac <= 0) { frac = 0.25; }
			var names = { '0.25': 'quarter-wave', '0.625': '5/8-wave', '0.875': '7/8-wave' };
			var q = 71.5 / f;
			var rad = q * (frac / 0.25);
			var rows = [
				['Radiator (' + (names[String(frac)] || 'vertical') + ')', rad],
				['Each radial (quarter-wave)', q],
				['Pole needed (minimum)', Math.ceil(rad)]
			];
			rows.radFrac = frac;
			return rows;
		},
		efhw: function (f) {
			return [
				['Wire length (half-wave)', 143 / f],
				['Counterpoise (0.05 wavelength)', 15 / f]
			];
		},
		loop: function (f) {
			var perimeter = 306.3 / f;
			return [
				['Perimeter', perimeter],
				['Each side, square loop', perimeter / 4],
				['Each side, delta loop', perimeter / 3]
			];
		},
		ocfd: function (f) {
			var total = 143 / f;
			return [
				['Total wire length', total],
				['Long leg (2/3)', total * 2 / 3],
				['Short leg (1/3)', total / 3]
			];
		},
		// J-pole dimensions in metres; A = 3/4 wave total, B = 1/4 wave
		// stub, C = 1/2 wave radiator, D = feedpoint tap height above the
		// stub base (~0.024 wavelength), E = element spacing (~0.022
		// wavelength). At 145.5 MHz, VF 0.955: A 1475.8, B 491.9,
		// C 983.9, D 49.2, E 45.3 mm.
		jpole: function (f, vf) {
			var lambda = 299.8 / f;
			return [
				['A — total height (3/4 wave)', lambda * 0.75 * vf],
				['B — matching stub (1/4 wave)', lambda * 0.25 * vf],
				['C — radiator (1/2 wave)', lambda * 0.5 * vf],
				['D — feedpoint tap from stub base', lambda * 0.0239],
				['E — element spacing', lambda * 0.022]
			];
		},
		// Yagi: standard-boom and long-boom (DL6WU-style) starting
		// dimensions. Lengths as fractions of a wavelength with a simple
		// element-diameter correction; positions from the reflector.
		yagi: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var type = panel.querySelector('[data-acs-yagi-type]').value;
			var count = Math.max(3, Math.min(15, parseInt(panel.querySelector('[data-acs-yagi-count]').value, 10) || 5));
			var dia = parseFloat(panel.querySelector('[data-acs-yagi-dia]').value) || 10;
			// Fatter elements resonate shorter: modest linear correction.
			var corr = 1 - Math.min(0.06, (dia / 1000) / lambda * 0.9);
			if (type === 'lfa') {
				// LFA loop-driven: closed rectangular loop laid flat
				// along the boom (DE1/DE2 joined at the ends), fed at
				// the centre of DE2. Starting fractions scaled by
				// wavelength: sides 0.43 lambda, loop depth 0.08 lambda
				// (perimeter about 1.02 lambda), close first director,
				// then director gaps ramping to 0.40 lambda.
				var lrows = [];
				var lpos = 0;
				lrows.push(['Reflector — position ' + lpos.toFixed(2) + ' m', 0.495 * lambda * corr]);
				lpos += 0.14 * lambda;
				lrows.push(['Driven loop side 1 (DE1) — position ' + lpos.toFixed(2) + ' m', 0.43 * lambda * corr]);
				lpos += 0.08 * lambda;
				lrows.push(['Driven loop side 2 (DE2, feed) — position ' + lpos.toFixed(2) + ' m', 0.43 * lambda * corr]);
				var ld;
				for (ld = 1; ld <= count - 2; ld++) {
					var lgap = ld === 1 ? 0.12 : Math.min(0.40, 0.16 + 0.04 * ld);
					lpos += lgap * lambda;
					var llen = Math.max(0.40, 0.460 - 0.004 * (ld - 1));
					lrows.push(['Director ' + ld + ' — position ' + lpos.toFixed(2) + ' m', llen * lambda * corr]);
				}
				lrows.push(['Boom length (reflector to last director)', lpos]);
				lrows.push(['Boom length in wavelengths', lpos / lambda, 'lambda']);
				return lrows;
			}
			var lengths = [0.495, 0.473];
			var spacings = type === 'long' ? [0.20, 0.10, 0.18, 0.22] : [0.18, 0.15, 0.18, 0.18];
			var taper = type === 'long' ? 0.004 : 0.008;
			var d;
			for (d = 0; d < count - 2; d++) {
				lengths.push(Math.max(0.40, 0.455 - taper * d));
			}
			var rows = [];
			var pos = 0;
			var names = ['Reflector', 'Driven element'];
			for (d = 0; d < count; d++) {
				if (d > 0) {
					pos += (spacings[Math.min(d - 1, spacings.length - 1)] + (type === 'long' && d > 4 ? 0.03 : 0)) * lambda;
				}
				var name = names[d] || ('Director ' + (d - 1));
				rows.push([name + ' — position ' + pos.toFixed(2) + ' m', lengths[d] * lambda * corr]);
			}
			rows.push(['Boom length (reflector to last director)', pos]);
			rows.push(['Boom length in wavelengths', pos / lambda, 'lambda']);
			return rows;
		},
		collinear: function (f, vf) {
			// Wire constant scaled by VF relative to 0.95, so at the
			// default VF a 5/8 section matches the Vertical tab length.
			var section = (71.5 / f) * 2.5 * (vf / 0.95);
			return [
				['Each 5/8-wave section', section],
				['Overall length (2 sections, excl. phasing network)', section * 2]
			];
		},
		// Cubic quad: full-wave loops on a boom. Perimeters scale from
		// the driven loop (306.3/f): reflector x1.04, directors x0.96
		// tapering. Square side = P/4; delta is a right-isosceles
		// triangle (sloping side P/(2+sqrt(2)), base = side*sqrt(2),
		// height = base/2). Spacing is a chosen fraction of a wavelength.
		quad: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var loops = 3;
			var shape = 'square';
			var spacing = 0.20;
			if (panel) {
				var cEl = panel.querySelector('[data-acs-quad-count]');
				if (cEl) { loops = parseInt(cEl.value, 10) || 3; }
				var sEl = panel.querySelector('[data-acs-quad-shape]');
				if (sEl) { shape = sEl.value; }
				var spEl = panel.querySelector('[data-acs-quad-spacing]');
				if (spEl) { spacing = parseFloat(spEl.value) || 0.20; }
			}
			loops = Math.max(2, Math.min(5, loops));
			if (!isFinite(spacing) || spacing <= 0) { spacing = 0.20; }
			var basePerimeter = 306.3 / f;
			var rows = [];
			var pos = 0;
			var i;
			for (i = 0; i < loops; i++) {
				if (i > 0) { pos += spacing * lambda; }
				var name = i === 0 ? 'Reflector' : (i === 1 ? 'Driven' : 'Director ' + (i - 1));
				var factor = i === 0 ? 1.04 : (i === 1 ? 1.0 : Math.max(0.92, 0.96 - 0.005 * (i - 2)));
				var perim = basePerimeter * factor;
				if (shape === 'delta') {
					var dside = perim / (2 + Math.SQRT2);
					var dbase = dside * Math.SQRT2;
					rows.push([name + ' sloping side — position ' + pos.toFixed(2) + ' m', dside]);
					rows.push([name + ' base (width)', dbase]);
					rows.push([name + ' height', dbase / 2]);
				} else {
					var sside = perim / 4;
					rows.push([name + ' side — position ' + pos.toFixed(2) + ' m', sside]);
					rows.push([name + ' diagonal (spreader)', sside * Math.SQRT2]);
				}
				rows.push([name + ' perimeter', perim]);
			}
			if (spacing >= 0.24) {
				rows.push(['70 ohm quarter-wave matching section (physical length, VF 0.66)', lambda * 0.25 * 0.66]);
			}
			rows.push([loops <= 2 ? 'Boom length (reflector to driven)' : 'Boom length (reflector to last director)', pos]);
			rows.push(['Boom length in wavelengths', pos / lambda, 'lambda']);
			return rows;
		},
		// Moxon rectangle: Cebik (W4RNL) regression equations in
		// x = log10(wire diameter / wavelength), dimensions as
		// fractions of a wavelength. A = overall width, B = driven
		// bend (each end), C = gap between element ends, D =
		// reflector bend (each end), E = B+C+D overall depth.
		moxon: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var diaMm = 2;
			if (panel) {
				var diaEl = panel.querySelector('[data-acs-moxon-dia]');
				if (diaEl) {
					var dv = parseFloat(diaEl.value);
					if (isFinite(dv) && dv > 0) { diaMm = dv; }
				}
			}
			var dLambda = (diaMm / 1000) / lambda;
			var x = Math.log10(dLambda);
			var A = -0.0008571428571 * x * x - 0.009571428571 * x + 0.3398571429;
			var B = -0.002142857143 * x * x - 0.02035714286 * x + 0.008285714286;
			var C = 0.001809523381 * x * x + 0.01780952381 * x + 0.05164285714;
			var D = 0.001 * x + 0.07178571429;
			var E = B + C + D;
			var rows = [
				['A — overall width (both elements)', A * lambda],
				['B — driven bend, each end', B * lambda],
				['C — gap between element ends', C * lambda],
				['D — reflector bend, each end', D * lambda],
				['E — overall depth (B + C + D)', E * lambda],
				['Driven wire total (A + 2B)', (A + 2 * B) * lambda],
				['Reflector wire total (A + 2D)', (A + 2 * D) * lambda]
			];
			rows.moxonX = x;
			return rows;
		},
		// Hentenna (classic Japanese dimensions, free-space lambda):
		// outer rectangle height lambda/2, width lambda/6, feed
		// crossbar lambda/10 above the bottom wire. Outer loop
		// perimeter 4/3 lambda; the crossbar plus bottom wire form
		// the lower matching loop.
		hentenna: function (f) {
			var lambda = 299.8 / f;
			var H = lambda / 2;
			var W = lambda / 6;
			var S = lambda / 10;
			return [
				['Long sides (height), each', H],
				['Top and bottom wires, each', W],
				['Feed crossbar (width)', W],
				['Feed height above bottom wire (start point)', S],
				['Outer loop perimeter', 2 * (H + W)],
				['Upper loop perimeter', 2 * ((H - S) + W)]
			];
		},
		// Delta loop: perimeter from the suite wire-loop constant
		// (306.3/f). Shape presets by apex angle: equilateral 60deg
		// (side = P/3), right-angle 90deg (side = P/(2+sqrt(2))),
		// wide 120deg (side = P/(2+sqrt(3))). Heights from geometry.
		delta: function (f, vf, panel) {
			var perim = 306.3 / f;
			var shape = 'equilateral';
			var feed = 'base';
			if (panel) {
				var shEl = panel.querySelector('[data-acs-delta-shape]');
				if (shEl) { shape = shEl.value; }
				var fdEl = panel.querySelector('[data-acs-delta-feed]');
				if (fdEl) { feed = fdEl.value; }
			}
			var side;
			var base;
			var height;
			if (shape === 'right') {
				side = perim / (2 + Math.SQRT2);
				base = side * Math.SQRT2;
				height = base / 2;
			} else if (shape === 'wide') {
				side = perim / (2 + Math.sqrt(3));
				base = side * Math.sqrt(3);
				height = side / 2;
			} else {
				side = perim / 3;
				base = side;
				height = side * Math.sqrt(3) / 2;
			}
			var rows = [
				['Overall perimeter (total wire)', perim],
				['Sloping sides, each', side],
				['Base (width)', base],
				['Triangle height', height]
			];
			if (feed !== 'quarter') {
				rows.push(['75 ohm quarter-wave matching section (physical length, VF 0.66)', (299.8 / f) * 0.25 * 0.66]);
			}
			return rows;
		},

		// Zepp / Double Zepp / Extended Double Zepp. Classic wire
		// antennas derived from the Zeppelin design: a half-wave
		// radiator fed against a quarter-wave open-wire matching
		// section (Zepp); two half-waves centre-fed (Double Zepp);
		// or each side lengthened to 5/8 wave (Extended Double Zepp).
		// All present high feedpoint impedance and need an antenna
		// tuner or coupler.
		zepp: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var typeSel = panel ? panel.querySelector('[data-acs-zepp-type]') : null;
			var type = typeSel ? typeSel.value : 'zepp';
			var matchSel = panel ? panel.querySelector('[data-acs-zepp-match]') : null;
			var match = matchSel ? matchSel.value : 'tuner';

			var rows = [];
			if (type === 'zepp') {
				rows.push(['Radiator (half-wave)', lambda * 0.5]);
				rows.push(['Matching section (quarter-wave open wire)', lambda * 0.25]);
				rows.push(['Total wire length', lambda * 0.75]);
				rows.matchNote = 'Very high feedpoint impedance (~2000-3000 ohms at the end of the matching section). Use an antenna tuner or coupler — do not connect directly to 50 ohm coax.';
			} else if (type === 'double-zepp') {
				rows.push(['Total wire length (two half-waves)', lambda * 1.0]);
				rows.push(['Each half-wave side', lambda * 0.5]);
				rows.matchNote = 'Feed at centre between the two halves. Published feedpoint roughly 100-200 ohms — use a 1:1 or 2:1 current balun and a tuner for final trim.';
			} else {
				// extended-zepp: 5/8 wave per side
				rows.push(['Total wire length (2 x 5/8 wave)', lambda * 1.25]);
				rows.push(['Each side (5/8 wave)', lambda * 0.625]);
				rows.matchNote = 'Longer sides give lower take-off angles than a Double Zepp. Feedpoint roughly 300-400 ohms — matching section or tuner required.';
			}
			rows.match = match;
			return rows;
		},

		// Loading coils for shortened horizontal and vertical antennas.
		// Starting-point model: a shortened wire of electrical length
		// theta presents X = -Z0 * cot(theta) (Z0 = 600 ohms assumed
		// for HF wire). The coil position weights the required
		// reactance by 1/cos^2 of the position angle along the
		// radiator, because a coil away from the current maximum
		// must supply more reactance for the same effect. Inductance
		// follows L = X / (2*pi*f). Radiation resistance defaults to
		// an estimate from electrical length (short-monopole / short-
		// dipole scaling) unless the user overrides it. This gives a
		// trim-from value, not a winding pattern.
		coil: function (f, vf, panel) {
			var lambda = 299.8 / f;
			var Z0 = 600;
			var type = 'vertical';
			var position = 'base';
			var wireM = null;
			var radR = null;
			var coilQ = 150;
			var targetPct = 60;
			var mode = 'load';
			var lowF = 7.10;
			var highF = 14.20;
			var f0 = null;
			var capPF = 200;
			var trapQ = 100;
			var trapPower = 100;
			if (panel) {
				var modeEl = panel.querySelector('[data-acs-coil-mode]');
				if (modeEl) { mode = modeEl.value || 'load'; }
				var typeEl = panel.querySelector('[data-acs-coil-type]');
				if (typeEl) { type = typeEl.value; }
				var posEl = panel.querySelector('[data-acs-coil-position]');
				if (posEl) { position = posEl.value; }
				var wireEl = panel.querySelector('[data-acs-coil-wire]');
				if (wireEl && wireEl.value.trim() !== '') {
					var wv = parseFloat(wireEl.value);
					if (isFinite(wv) && wv > 0) { wireM = wv; }
				}
				var radEl = panel.querySelector('[data-acs-coil-rad]');
				if (radEl && radEl.value.trim() !== '') {
					var rv = parseFloat(radEl.value);
					if (isFinite(rv) && rv > 0) { radR = rv; }
				}
				var qEl = panel.querySelector('[data-acs-coil-q]');
				if (qEl) {
					var qv = parseFloat(qEl.value);
					if (isFinite(qv) && qv >= 20) { coilQ = qv; }
				}
				var shortEl = panel.querySelector('[data-acs-coil-short]');
				if (shortEl) {
					var sv = parseFloat(shortEl.value);
					if (isFinite(sv) && sv >= 10 && sv <= 100) { targetPct = sv; }
				}
				var lowEl = panel.querySelector('[data-acs-trap-low]');
				if (lowEl) {
					var lv = parseFloat(lowEl.value);
					if (isFinite(lv) && lv > 0) { lowF = lv; }
				}
				var highEl = panel.querySelector('[data-acs-trap-high]');
				if (highEl) {
					var hv = parseFloat(highEl.value);
					if (isFinite(hv) && hv > 0) { highF = hv; }
				}
				var f0El = panel.querySelector('[data-acs-trap-f0]');
				if (f0El && f0El.value.trim() !== '') {
					var fv = parseFloat(f0El.value);
					if (isFinite(fv) && fv > 0) { f0 = fv; }
				}
				var capEl = panel.querySelector('[data-acs-trap-cap]');
				if (capEl) {
					var cv = parseFloat(capEl.value);
					if (isFinite(cv) && cv > 0) { capPF = cv; }
				}
				var tqEl = panel.querySelector('[data-acs-coil-q-trap]');
				if (tqEl) {
					var tqv = parseFloat(tqEl.value);
					if (isFinite(tqv) && tqv >= 20) { trapQ = tqv; }
				}
				var tpEl = panel.querySelector('[data-acs-trap-power]');
				if (tpEl) {
					var tpv = parseFloat(tpEl.value);
					if (isFinite(tpv) && tpv > 0) { trapPower = tpv; }
				}
			}

			if (mode === 'trap') {
				function trapImpedance(freqMHz, f0MHz, capP, q) {
					var w0 = 2 * Math.PI * f0MHz * 1e6;
					var L = 1 / (w0 * w0 * capP * 1e-12);
					var w = 2 * Math.PI * freqMHz * 1e6;
					var Xl = w * L;
					var Xc = 1 / (w * capP * 1e-12);
					var R = Xl / q;
					var d = Xl - Xc;
					var denom = R * R + d * d;
					var Zr = R * Xc * Xc / denom;
					var Zi = -Xc * (Xl * d + R * R) / denom;
					return { re: Zr, im: Zi, mag: Math.sqrt(Zr * Zr + Zi * Zi) };
				}
				if (!f0) { f0 = highF; }
				var capF = capPF * 1e-12;
				var w0calc = 2 * Math.PI * f0 * 1e6;
				var L = 1 / (w0calc * w0calc * capF);
				var lMicroH = L * 1e6;
				var zLow = trapImpedance(lowF, f0, capPF, trapQ);
				var zHigh = trapImpedance(highF, f0, capPF, trapQ);
				var zAtQ = trapImpedance(f, f0, capPF, trapQ);
				var rpAtRes = trapQ * Math.sqrt(L / capF);
				var pwr = Math.max(0, trapPower);
				var vTrapRMS = Math.sqrt(pwr * rpAtRes);
				var vTrapPeak = vTrapRMS * Math.SQRT2;
				var qLoss = isFinite(zAtQ.re) ? Math.abs(zAtQ.re) : 0;
				var rowsT = [
					['Trap resonant frequency', f0, 'trapMHz'],
					['Trap capacitance (chosen)', capPF, 'trapPF'],
					['Required trap inductance', lMicroH, 'microH'],
					['Trap parallel resistance at resonance (Rp)', rpAtRes, 'ohms'],
					['Trap impedance at lower band', zLow, 'trapZ'],
					['Trap impedance at upper band (isolation)', zHigh, 'trapZ'],
					['Trap impedance at design frequency', zAtQ, 'trapZ'],
					['Trap voltage at resonance (peak, est.)', vTrapPeak, 'volts']
				];
				rowsT.coilMeta = {
					type: type,
					position: position,
					mode: mode,
					lowF: lowF,
					highF: highF,
					f0: f0,
					capPF: capPF,
					trapQ: trapQ,
					trapPower: trapPower,
					rpAtRes: rpAtRes,
					vTrapPeak: vTrapPeak,
					thetaDeg: 0,
					xBase: 0,
					radAuto: true,
					radR: 0,
					pctActual: 100
				};
				return rowsT;
			}

			var frac = targetPct / 100;
			var fullLen = 71.5 / f; // quarter-wave per half / radiator
			var wireLen = wireM !== null ? wireM : fullLen * frac;
			var pctActual = fullLen > 0 ? (wireLen / fullLen) * 100 : 0;

			var theta = wireLen / lambda * 2 * Math.PI;
			if (theta >= Math.PI / 2) { theta = Math.PI / 2 - 0.001; }
			if (theta <= 0.01) { theta = 0.01; }

			var posFrac;
			if (position === 'base') { posFrac = 0; }
			else if (position === 'third') { posFrac = 1 / 3; }
			else if (position === 'end') { posFrac = 0.95; }
			else { posFrac = 0.5; }
			var cosPos = Math.cos(posFrac * Math.PI / 2);
			if (cosPos < 0.05) { cosPos = 0.05; }

			// Auto-estimate radiation resistance from electrical length
			// when the user leaves the field blank. Short monopole
			// (vertical over ground): Rr ~ 40*pi^2*(h/lambda)^2 for
			// h << lambda/4, capped at the quarter-wave value of 36
			// ohms. Short dipole (per total length): Rr ~ 80*pi^2*
			// (L/lambda)^2, capped at 73 ohms for a full half-wave.
			if (radR === null) {
				var hLam = wireLen / lambda;
				if (type === 'vertical') {
					radR = 40 * Math.PI * Math.PI * hLam * hLam;
					if (radR > 36) { radR = 36; }
				} else {
					var totalLam = 2 * hLam;
					radR = 80 * Math.PI * Math.PI * totalLam * totalLam / 4;
					if (radR > 73) { radR = 73; }
				}
				if (!isFinite(radR) || radR < 0.5) { radR = 0.5; }
			}
			var radAuto = true;

			var xBase = Z0 / Math.tan(theta);
			var xNeeded = xBase / (cosPos * cosPos);
			var lMicroH = xNeeded / (2 * Math.PI * f);
			var coilLoss = xNeeded / coilQ;
			var efficiency = radR / (radR + coilLoss);

			var rows = [
				[type === 'vertical' ? 'Radiator wire (before coil)' : 'Wire per half (before coil)', wireLen],
				['Full-size wire for comparison', fullLen],
				['Actual length vs full size', pctActual, 'pct'],
				['Radiation resistance used', radR, 'ohms'],
				['Required coil reactance', xNeeded, 'ohms'],
				['Required inductance', lMicroH, 'microH'],
				['Estimated coil loss resistance', coilLoss, 'ohms'],
				['Estimated radiation efficiency', efficiency * 100, 'pct']
			];
			rows.coilMeta = {
				type: type,
				position: position,
				mode: mode,
				lowF: lowF,
				highF: highF,
				f0: f0,
				capPF: capPF,
				thetaDeg: theta * 180 / Math.PI,
				xBase: xBase,
				radAuto: radAuto,
				radR: radR,
				pctActual: pctActual
			};
			return rows;
		}
	};

	// Vertical-tab guidance: published typical impedance ranges (labelled),
	// matching notes and article links. Impedance varies strongly with
	// height, radials and ground - these are starting ranges, not promises.
	function verticalInfo(f, frac, droop) {
		var links = '<p>Guides: <a href="https://mm0zif.radio/current/2026/12/quarter-wave-vertical-raised-radials/">Quarter-wave build</a> · '
			+ '<a href="https://mm0zif.radio/current/2026/12/five-eighths-wave-vertical-raised-radials/">5/8-wave article</a> · '
			+ '<a href="https://mm0zif.radio/current/2026/12/seven-eighths-wave-vertical/">7/8-wave article</a> · '
			+ '<a href="https://mm0zif.radio/current/antennas-and-feeder/">Antennas and feeder hub</a></p>';
		if (frac === 0.625) {
			var coil = (80 / (2 * Math.PI * f)).toFixed(2);
			return '<p><strong>Feedpoint (published typical):</strong> tens of ohms resistive (roughly 30-60 ohms in published examples) with capacitive reactance.</p>'
				+ '<p><strong>Matching:</strong> series base coil to cancel the capacitive reactance. Starting guide for an assumed -j80 ohms reactance: L ≈ ' + coil + ' µH at ' + f.toFixed(3) + ' MHz — measure your feedpoint and adjust taps/slug. No L-network needed in most installs.</p>'
				+ '<p><strong>Pattern note:</strong> the modelled low-angle sweet spot — main lobe on the horizon in the perfect-ground model (see 5/8-wave article chart).</p>'
				+ links;
		}
		if (frac === 0.875) {
			return '<p><strong>Feedpoint (published typical):</strong> hundreds of ohms, strongly installation-dependent (published examples roughly 200-1000 ohms resistive range).</p>'
				+ '<p><strong>Matching:</strong> L-network at the base designed from your <em>measured</em> impedance — do not guess component values. Measure with an analyser at the feedpoint first.</p>'
				+ '<p><strong>Warning:</strong> high feedpoint voltage — enclose the match, keep it out of reach, never touch the radiator while transmitting. In the model the main lobe peaks at medium elevation angles, not on the horizon.</p>'
				+ links;
		}
		var imp = droop === 0
			? 'about 36 ohms resistive with flat radials'
			: (droop === 30 ? 'roughly 40-50 ohms with radials drooped 30°' : 'roughly 48-52 ohms with radials drooped 45°');
		return '<p><strong>Feedpoint (published typical):</strong> ' + imp + '.</p>'
			+ '<p><strong>Matching:</strong> none needed — droop tunes the resistance. Fit a 1:1 choke at the feedpoint.</p>'
			+ links;
	}

	// Front-view delta loop diagram, drawn to scale with H and W
	// dimensions and the feed point marked for the selected feed.
	function buildDeltaDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData || rowsData.length < 4) { return; }
		var side = rowsData[1][1];
		var base = rowsData[2][1];
		var height = rowsData[3][1];
		if (!(height > 0) || !(base > 0)) { return; }
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var dash = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55" stroke-dasharray="3 3"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round"';
		var orientSel = panel.querySelector('[data-acs-delta-orient]');
		var up = !(orientSel && orientSel.value === 'down');
		var feedSel = panel.querySelector('[data-acs-delta-feed]');
		var feed = feedSel ? feedSel.value : 'base';
		var scale = 104 / height;
		var wPx = base * scale;
		var xL = 210 - wPx / 2;
		var xR = 210 + wPx / 2;
		var apexY = up ? 33 : 137;
		var baseY = up ? 137 : 33;
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Delta loop diagram">';
		svg += '<text x="402" y="14" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale</text>';
		var pts = '210,' + apexY + ' ' + xL.toFixed(1) + ',' + baseY + ' ' + xR.toFixed(1) + ',' + baseY;
		svg += '<polygon points="' + pts + '" ' + thick + '/>';
		// Feed point.
		var fx;
		var fy;
		if (feed === 'apex') {
			fx = 210; fy = apexY;
		} else if (feed === 'corner') {
			fx = xL; fy = baseY;
		} else if (feed === 'quarter') {
			var lambdaFree = rowsData[0][1] * (299.8 / 306.3);
			var frac = side > 0 ? (0.25 * lambdaFree) / side : 0.5;
			if (frac > 1) { frac = 1; }
			if (frac < 0) { frac = 0; }
			fx = 210 + (xL - 210) * frac;
			fy = apexY + (baseY - apexY) * frac;
		} else {
			fx = 210; fy = baseY;
		}
		svg += '<circle cx="' + fx.toFixed(1) + '" cy="' + fy + '" r="5" fill="currentColor"/>';
		if (feed === 'apex') {
			svg += '<text x="210" y="' + (up ? apexY - 8 : apexY + 16) + '" fill="currentColor" font-size="10" text-anchor="middle">feed · side ' + fmtMetres(side) + '</text>';
		} else {
			svg += '<text x="210" y="' + (up ? apexY - 8 : apexY + 16) + '" fill="currentColor" font-size="10" text-anchor="middle">side ' + fmtMetres(side) + '</text>';
			var labelAnchor = fx < 200 ? 'end' : (fx > 220 ? 'start' : 'middle');
			var labelX = fx;
			var labelY = fy - 8;
			if (feed === 'base') { labelY = fy + (up ? -8 : 16); }
			svg += '<text x="' + labelX.toFixed(1) + '" y="' + labelY.toFixed(1) + '" fill="currentColor" font-size="10" text-anchor="' + labelAnchor + '">feed</text>';
		}
		// H dimension (vertical, left).
		var xDimH = xL - 24;
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + apexY + '" x2="' + (xL - 4).toFixed(1) + '" y2="' + apexY + '" ' + dash + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + baseY + '" x2="' + (xL - 4).toFixed(1) + '" y2="' + baseY + '" ' + dash + '/>';
		svg += '<line x1="' + xDimH.toFixed(1) + '" y1="' + apexY + '" x2="' + xDimH.toFixed(1) + '" y2="' + baseY + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + apexY + '" x2="' + (xDimH + 4).toFixed(1) + '" y2="' + apexY + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + baseY + '" x2="' + (xDimH + 4).toFixed(1) + '" y2="' + baseY + '" ' + thin + '/>';
		svg += '<text x="' + (xDimH - 8).toFixed(1) + '" y="88" fill="currentColor" font-size="10" text-anchor="end">H ' + fmtMetres(height) + '</text>';
		// W dimension (horizontal, on the base side away from apex).
		var yDimW = up ? baseY + 16 : baseY - 16;
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + baseY + '" x2="' + xL.toFixed(1) + '" y2="' + (yDimW + (up ? -3 : 3)) + '" ' + dash + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + baseY + '" x2="' + xR.toFixed(1) + '" y2="' + (yDimW + (up ? -3 : 3)) + '" ' + dash + '/>';
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + yDimW + '" x2="' + xR.toFixed(1) + '" y2="' + yDimW + '" ' + thin + '/>';
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + (yDimW - 3) + '" x2="' + xL.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + thin + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + (yDimW - 3) + '" x2="' + xR.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + thin + '/>';
		svg += '<text x="210" y="' + (up ? yDimW + 13 : yDimW - 5) + '" fill="currentColor" font-size="10" text-anchor="middle">W ' + fmtMetres(base) + '</text>';
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Front-view Zepp diagram, drawn to scale: half-wave radiator
	// with the matching section dropping down from the feed point.
	// Dimension 0 = radiator, dimension 1 = matching section.
	// Slot diagram by mode: the server-rendered drawing is the flat
	// plate; in Alford tube mode swap in a cylinder with a vertical slot.
	function buildSlotDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData) { return; }
		if (rowsData.slotMode !== 'tube') {
			if (panel.dataset.acsStaticDiagram) { box.innerHTML = panel.dataset.acsStaticDiagram; }
			return;
		}
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"';
		var text = 'fill="currentColor" font-size="12" text-anchor="middle"';
		var svg = '<svg viewBox="0 0 420 215" role="img" aria-label="Alford tube slot antenna diagram">';
		svg += '<rect x="160" y="40" width="100" height="135" ' + thin + '/>';
		svg += '<ellipse cx="210" cy="40" rx="50" ry="11" ' + thin + '/>';
		svg += '<ellipse cx="210" cy="175" rx="50" ry="11" ' + thin + '/>';
		svg += '<rect x="201" y="75" width="18" height="75" ' + thick + '/>';
		svg += '<line x1="195" y1="112" x2="225" y2="112" ' + thick + '/>';
		svg += '<circle cx="210" cy="112" r="4" fill="currentColor"/>';
		svg += '<text x="210" y="24" ' + text + ' data-acs-dim="2"></text>';
		svg += '<text x="228" y="80" fill="currentColor" font-size="12" text-anchor="start" data-acs-dim="1"></text>';
		svg += '<text x="292" y="116" ' + text + ' data-acs-dim="0"></text>';
		svg += '<text x="122" y="112" ' + text + ' data-acs-dim="3"></text>';
		svg += '</svg>';
		box.innerHTML = svg;
	}

	function buildZeppDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData || rowsData.length < 3) { return; }
		var radiator = rowsData[0][1];
		var matchSec = rowsData[1][1];
		var total = rowsData[2][1];
		if (!(radiator > 0) || !(matchSec > 0)) { return; }
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var dash = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55" stroke-dasharray="3 3"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"';
		var scale = 104 / total;
		var radPx = radiator * scale;
		var matchPx = matchSec * scale;
		var xL = 210 - radPx / 2;
		var xR = 210 + radPx / 2;
		var yRad = 55;
		var yMatch = yRad + matchPx;
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Zepp antenna diagram">';
		svg += '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale (side view)</text>';
		// Radiator.
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + yRad + '" x2="' + xR.toFixed(1) + '" y2="' + yRad + '" ' + thick + '/>';
		svg += '<circle cx="' + xL.toFixed(1) + '" cy="' + yRad + '" r="4" fill="currentColor"/>';
		svg += '<circle cx="' + xR.toFixed(1) + '" cy="' + yRad + '" r="4" fill="currentColor"/>';
		// Matching section dropping from feed point at centre of radiator.
		svg += '<line x1="210" y1="' + yRad + '" x2="210" y2="' + yMatch.toFixed(1) + '" ' + thick + '/>';
		svg += '<circle cx="210" cy="' + yRad + '" r="5" fill="currentColor"/>';
		svg += '<circle cx="210" cy="' + yMatch.toFixed(1) + '" r="4" fill="currentColor"/>';
		// Radiator dimension.
		var xDimRad = xL - 24;
		svg += '<line x1="' + (xDimRad - 4).toFixed(1) + '" y1="' + yRad + '" x2="' + (xL - 4).toFixed(1) + '" y2="' + yRad + '" ' + dash + '/>';
		svg += '<line x1="' + (xDimRad - 4).toFixed(1) + '" y1="' + yRad + '" x2="' + (xDimRad - 4).toFixed(1) + '" y2="' + yRad + '" ' + thin + '/>';
		svg += '<line x1="' + xDimRad.toFixed(1) + '" y1="' + yRad + '" x2="' + xDimRad.toFixed(1) + '" y2="' + yRad + '" ' + thin + '/>';
		svg += '<text x="' + (xDimRad - 8).toFixed(1) + '" y="55" fill="currentColor" font-size="10" text-anchor="end">Radiator ' + fmtMetres(radiator) + '</text>';
		// Matching section dimension (right side).
		var xDimMatch = xR + 24;
		svg += '<line x1="' + (xDimMatch - 4).toFixed(1) + '" y1="' + yRad + '" x2="' + (xDimMatch - 4).toFixed(1) + '" y2="' + yRad + '" ' + dash + '/>';
		svg += '<line x1="' + (xDimMatch - 4).toFixed(1) + '" y1="' + yMatch.toFixed(1) + '" x2="' + (xDimMatch - 4).toFixed(1) + '" y2="' + yMatch.toFixed(1) + '" ' + dash + '/>';
		svg += '<line x1="' + xDimMatch.toFixed(1) + '" y1="' + yRad + '" x2="' + xDimMatch.toFixed(1) + '" y2="' + yMatch.toFixed(1) + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimMatch - 4).toFixed(1) + '" y1="' + yRad + '" x2="' + (xDimMatch + 4).toFixed(1) + '" y2="' + yRad + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimMatch - 4).toFixed(1) + '" y1="' + yMatch.toFixed(1) + '" x2="' + (xDimMatch + 4).toFixed(1) + '" y2="' + yMatch.toFixed(1) + '" ' + thin + '/>';
		svg += '<text x="' + (xDimMatch + 8).toFixed(1) + '" y="' + ((yRad + yMatch) / 2 + 3).toFixed(1) + '" fill="currentColor" font-size="10" text-anchor="start">Match ' + fmtMetres(matchSec) + '</text>';
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Loading-coil diagram: schematic side view with physical wire
	// lengths scaled to the full-size reference so the shortening
	// reads clearly. The coil itself is drawn enlarged and placed
	// at the selected position. Rows: 0 = wire, 1 = full-size.
	// In trap mode the diagram shows a dipole with a trap near the
	// centre of each half, labelling the inner segment.
	function buildCoilDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData || rowsData.length < 3) { return; }
		var meta = rowsData.coilMeta || {};
		var wireLen = rowsData[0][1];
		var fullLen = rowsData[1][1];
		if (!(wireLen > 0) || !(fullLen > 0)) { return; }
		var typeSel = panel.querySelector('[data-acs-coil-type]');
		var posSel = panel.querySelector('[data-acs-coil-position]');
		var isVertical = typeSel && typeSel.value === 'vertical';
		var isTrap = meta.mode === 'trap';
		var position = posSel ? posSel.value : 'base';
		var posFrac = position === 'base' ? 0 : position === 'third' ? 1 / 3 : position === 'end' ? 0.95 : 0.5;
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var dash = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55" stroke-dasharray="3 3"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"';
		var scale = 260 / fullLen;
		var wirePx = wireLen * scale;
		if (wirePx < 10) { wirePx = 10; }
		var coilHalf = 18;
		var svg = '<svg viewBox="0 0 420 180" role="img" aria-label="Loading coil antenna diagram">';
		svg += '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">schematic — coil enlarged</text>';
		if (isTrap) {
			var y = 90;
			var xMid = 210;
			var halfW = 150;
			var xL = xMid - halfW;
			var xR = xMid + halfW;
			var trapOff = 70;
			svg += '<line x1="' + xL + '" y1="' + y + '" x2="' + xR + '" y2="' + y + '" ' + thick + '/>';
			svg += '<circle cx="' + (xMid - trapOff) + '" cy="' + y + '" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/>';
			svg += '<circle cx="' + (xMid + trapOff) + '" cy="' + y + '" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/>';
			svg += '<circle cx="' + xMid + '" cy="' + y + '" r="5" fill="currentColor"/>';
			svg += '<text x="' + xMid + '" y="' + (y + 30) + '" fill="currentColor" font-size="10" text-anchor="middle">feed</text>';
			svg += '<text x="' + (xMid - trapOff) + '" y="' + (y - 18) + '" fill="currentColor" font-size="10" text-anchor="middle">trap</text>';
			svg += '<text x="' + (xMid + trapOff) + '" y="' + (y - 18) + '" fill="currentColor" font-size="10" text-anchor="middle">trap</text>';
			svg += '<text x="210" y="' + (y - 36) + '" fill="currentColor" font-size="10" text-anchor="middle">inner segment</text>';
			svg += '</svg>';
			box.innerHTML = svg;
			return;
		}
		if (isVertical) {
			var xBase = 110;
			var yBase = 150;
			var tipY = yBase - wirePx;
			if (tipY < 26) { tipY = 26; }
			var coilY = yBase - posFrac * (yBase - tipY);
			var coilBotY = Math.min(coilY + coilHalf, yBase);
			var coilTopY = Math.max(coilY - coilHalf, tipY);
			// Wire below coil (feed to coil bottom) and above coil (coil top to tip).
			svg += '<line x1="' + xBase + '" y1="' + yBase + '" x2="' + xBase + '" y2="' + coilBotY + '" ' + thick + '/>';
			svg += '<path d="M' + xBase + ',' + coilTopY + ' q-10,-8 -20,0 q10,8 20,0 q10,-8 20,0 q-10,8 -20,0" ' + thick + '/>';
			svg += '<line x1="' + xBase + '" y1="' + coilTopY + '" x2="' + xBase + '" y2="' + tipY + '" ' + thick + '/>';
			svg += '<circle cx="' + xBase + '" cy="' + yBase + '" r="5" fill="currentColor"/>';
			svg += '<text x="' + (xBase + 14) + '" y="' + yBase + '" fill="currentColor" font-size="10" text-anchor="start">feed</text>';
			svg += '<text x="' + (xBase + 14) + '" y="' + (coilY + 3) + '" fill="currentColor" font-size="10" text-anchor="start">coil</text>';
			var xDim = xBase + 88;
			svg += '<line x1="' + xBase + '" y1="' + tipY + '" x2="' + xDim + '" y2="' + tipY + '" ' + dash + '/>';
			svg += '<line x1="' + xBase + '" y1="' + yBase + '" x2="' + xDim + '" y2="' + yBase + '" ' + dash + '/>';
			svg += '<line x1="' + xDim + '" y1="' + tipY + '" x2="' + xDim + '" y2="' + yBase + '" ' + thin + '/>';
			svg += '<line x1="' + (xDim - 4) + '" y1="' + tipY + '" x2="' + (xDim + 4) + '" y2="' + tipY + '" ' + thin + '/>';
			svg += '<line x1="' + (xDim - 4) + '" y1="' + yBase + '" x2="' + (xDim + 4) + '" y2="' + yBase + '" ' + thin + '/>';
			svg += '<text x="' + (xDim + 8) + '" y="' + ((tipY + yBase) / 2 + 3) + '" fill="currentColor" font-size="10" text-anchor="start">' + fmtMetres(wireLen) + '</text>';
		} else {
			var y = 90;
			var xMid = 210;
			var xL = xMid - wirePx / 2;
			var xR = xMid + wirePx / 2;
			if (xL < 24) { xL = 24; }
			if (xR > 396) { xR = 396; }
			var coilX = xMid - posFrac * (xMid - xL);
			// Left wire, left coil, centre wire, right coil, right wire.
			svg += '<line x1="' + xL.toFixed(1) + '" y1="' + y + '" x2="' + xMid + '" y2="' + y + '" ' + thick + '/>';
			svg += '<line x1="' + xMid + '" y1="' + y + '" x2="' + xR.toFixed(1) + '" y2="' + y + '" ' + thick + '/>';
			svg += '<path d="M' + (coilX - coilHalf) + ',' + y + ' q7,-14 15,0 q8,14 15,0 q8,-14 15,0" ' + thick + '/>';
			svg += '<path d="M' + (2 * xMid - coilX - coilHalf) + ',' + y + ' q7,-14 15,0 q8,14 15,0 q8,-14 15,0" ' + thick + '/>';
			svg += '<circle cx="' + xMid + '" cy="' + y + '" r="5" fill="currentColor"/>';
			svg += '<text x="' + xMid + '" y="' + (y + 26) + '" fill="currentColor" font-size="10" text-anchor="middle">feed</text>';
			svg += '<text x="' + coilX.toFixed(0) + '" y="' + (y - 20) + '" fill="currentColor" font-size="10" text-anchor="middle">coil</text>';
			var yDim = y - 38;
			svg += '<line x1="' + xL.toFixed(1) + '" y1="' + yDim + '" x2="' + xR.toFixed(1) + '" y2="' + yDim + '" ' + thin + '/>';
			svg += '<line x1="' + xL.toFixed(1) + '" y1="' + (yDim - 4) + '" x2="' + xL.toFixed(1) + '" y2="' + (yDim + 4) + '" ' + thin + '/>';
			svg += '<line x1="' + xR.toFixed(1) + '" y1="' + (yDim - 4) + '" x2="' + xR.toFixed(1) + '" y2="' + (yDim + 4) + '" ' + thin + '/>';
			svg += '<text x="210" y="' + (yDim - 6) + '" fill="currentColor" font-size="10" text-anchor="middle">wire per half ' + fmtMetres(wireLen) + '</text>';
		}
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Front-view Hentenna diagram, drawn to scale: outer rectangle
	// (height H, width W) with the feed crossbar S above the bottom
	// wire, dimensioned H, W and S.
	function buildHentennaDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData || rowsData.length < 4) { return; }
		var H = rowsData[0][1];
		var W = rowsData[1][1];
		var S = rowsData[3][1];
		if (!(H > 0) || !(W > 0)) { return; }
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var dash = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55" stroke-dasharray="3 3"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round"';
		var scale = 104 / H;
		var wPx = W * scale;
		var xL = 210 - wPx / 2;
		var xR = 210 + wPx / 2;
		var y1 = 33;
		var y2 = 137;
		var crossY = y2 - S * scale;
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Hentenna diagram">';
		svg += '<text x="402" y="14" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale</text>';
		// Outer rectangle, feed crossbar and centre feed stub.
		svg += '<rect x="' + xL.toFixed(1) + '" y="' + y1 + '" width="' + wPx.toFixed(1) + '" height="' + (y2 - y1) + '" ' + thick + '/>';
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + crossY.toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + crossY.toFixed(1) + '" ' + thick + '/>';
		svg += '<line x1="210" y1="' + crossY.toFixed(1) + '" x2="210" y2="' + y2 + '" ' + thick + '/>';
		svg += '<circle cx="210" cy="' + crossY.toFixed(1) + '" r="5" fill="currentColor"/>';
		// H dimension (vertical, left).
		var xDimH = xL - 24;
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + y1 + '" x2="' + (xL - 4).toFixed(1) + '" y2="' + y1 + '" ' + dash + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xL - 4).toFixed(1) + '" y2="' + y2 + '" ' + dash + '/>';
		svg += '<line x1="' + xDimH.toFixed(1) + '" y1="' + y1 + '" x2="' + xDimH.toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + y1 + '" x2="' + (xDimH + 4).toFixed(1) + '" y2="' + y1 + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimH - 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xDimH + 4).toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<text x="' + (xDimH - 8).toFixed(1) + '" y="88" fill="currentColor" font-size="10" text-anchor="end">H ' + fmtMetres(H) + '</text>';
		// W dimension (horizontal, above).
		var yDimW = y1 - 14;
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + (y1 - 4) + '" x2="' + xL.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + dash + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + (y1 - 4) + '" x2="' + xR.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + dash + '/>';
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + yDimW + '" x2="' + xR.toFixed(1) + '" y2="' + yDimW + '" ' + thin + '/>';
		svg += '<line x1="' + xL.toFixed(1) + '" y1="' + (yDimW - 3) + '" x2="' + xL.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + thin + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + (yDimW - 3) + '" x2="' + xR.toFixed(1) + '" y2="' + (yDimW + 3) + '" ' + thin + '/>';
		svg += '<text x="210" y="' + (yDimW - 4) + '" fill="currentColor" font-size="10" text-anchor="middle">W ' + fmtMetres(W) + '</text>';
		// S dimension (vertical, right of the rectangle).
		var xDimS = xR + 24;
		svg += '<line x1="' + (xR + 4).toFixed(1) + '" y1="' + crossY.toFixed(1) + '" x2="' + (xDimS + 4).toFixed(1) + '" y2="' + crossY.toFixed(1) + '" ' + dash + '/>';
		svg += '<line x1="' + (xR + 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xDimS + 4).toFixed(1) + '" y2="' + y2 + '" ' + dash + '/>';
		svg += '<line x1="' + xDimS.toFixed(1) + '" y1="' + crossY.toFixed(1) + '" x2="' + xDimS.toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimS - 4).toFixed(1) + '" y1="' + crossY.toFixed(1) + '" x2="' + (xDimS + 4).toFixed(1) + '" y2="' + crossY.toFixed(1) + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimS - 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xDimS + 4).toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<text x="' + (xDimS + 8).toFixed(1) + '" y="' + ((crossY + y2) / 2 + 3).toFixed(1) + '" fill="currentColor" font-size="10" text-anchor="start">S (feed) ' + fmtMetres(S) + '</text>';
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Plan-view Moxon diagram, drawn to scale: one shared
	// px-per-metre scale on both axes (width A against depth E as
	// built), with leader-line dimension labels for A-E.
	function buildMoxonDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box || !rowsData || rowsData.length < 5) { return; }
		var A = rowsData[0][1];
		var B = rowsData[1][1];
		var C = rowsData[2][1];
		var D = rowsData[3][1];
		var E = rowsData[4][1];
		if (!(A > 0) || !(E > 0)) { return; }
		var thin = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"';
		var dash = 'stroke="currentColor" stroke-width="1" fill="none" opacity="0.55" stroke-dasharray="3 3"';
		var thick = 'stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"';
		var scale = 104 / A;
		var depthPx = E * scale;
		var xR = 210 - depthPx / 2;
		var xD = 210 + depthPx / 2;
		var y1 = 85 - 104 / 2;
		var y2 = 85 + 104 / 2;
		var tipR = xR + D * scale;
		var tipD = xD - B * scale;
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Moxon rectangle diagram">';
		svg += '<text x="402" y="14" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">to scale (plan view)</text>';
		svg += '<line x1="' + (xR - 54).toFixed(1) + '" y1="85" x2="' + (xD + 54).toFixed(1) + '" y2="85" ' + thin + '/>';
		// Reflector main + tails towards driven.
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + y1 + '" x2="' + xR.toFixed(1) + '" y2="' + y2 + '" ' + thick + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + y1 + '" x2="' + tipR.toFixed(1) + '" y2="' + y1 + '" ' + thick + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + y2 + '" x2="' + tipR.toFixed(1) + '" y2="' + y2 + '" ' + thick + '/>';
		// Driven main + tails towards reflector, feed at centre.
		svg += '<line x1="' + xD.toFixed(1) + '" y1="' + y1 + '" x2="' + xD.toFixed(1) + '" y2="' + y2 + '" ' + thick + '/>';
		svg += '<line x1="' + xD.toFixed(1) + '" y1="' + y1 + '" x2="' + tipD.toFixed(1) + '" y2="' + y1 + '" ' + thick + '/>';
		svg += '<line x1="' + xD.toFixed(1) + '" y1="' + y2 + '" x2="' + tipD.toFixed(1) + '" y2="' + y2 + '" ' + thick + '/>';
		svg += '<circle cx="' + xD.toFixed(1) + '" cy="85" r="5" fill="currentColor"/>';
		// A dimension (vertical, left of reflector).
		var xDimA = xR - 26;
		svg += '<line x1="' + (xDimA - 4).toFixed(1) + '" y1="' + y1 + '" x2="' + (xR - 4).toFixed(1) + '" y2="' + y1 + '" ' + dash + '/>';
		svg += '<line x1="' + (xDimA - 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xR - 4).toFixed(1) + '" y2="' + y2 + '" ' + dash + '/>';
		svg += '<line x1="' + xDimA.toFixed(1) + '" y1="' + y1 + '" x2="' + xDimA.toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimA - 4).toFixed(1) + '" y1="' + y1 + '" x2="' + (xDimA + 4).toFixed(1) + '" y2="' + y1 + '" ' + thin + '/>';
		svg += '<line x1="' + (xDimA - 4).toFixed(1) + '" y1="' + y2 + '" x2="' + (xDimA + 4).toFixed(1) + '" y2="' + y2 + '" ' + thin + '/>';
		svg += '<text x="' + (xDimA - 8).toFixed(1) + '" y="88" fill="currentColor" font-size="10" text-anchor="end">A ' + fmtMetres(A) + '</text>';
		// B/C/D leader labels above the tails.
		var midR = (xR + tipR) / 2;
		var midGap = (tipR + tipD) / 2;
		var midD = (tipD + xD) / 2;
		svg += '<line x1="' + midR.toFixed(1) + '" y1="' + y1 + '" x2="' + (xR - 8).toFixed(1) + '" y2="' + (y1 - 7) + '" ' + dash + '/>';
		svg += '<text x="' + (xR - 10).toFixed(1) + '" y="' + (y1 - 9) + '" fill="currentColor" font-size="10" text-anchor="end">D ' + fmtMetres(D) + '</text>';
		svg += '<line x1="' + midGap.toFixed(1) + '" y1="' + y1 + '" x2="' + midGap.toFixed(1) + '" y2="18" ' + dash + '/>';
		svg += '<text x="' + midGap.toFixed(1) + '" y="14" fill="currentColor" font-size="10" text-anchor="middle">C ' + fmtMetres(C) + '</text>';
		svg += '<line x1="' + midD.toFixed(1) + '" y1="' + y1 + '" x2="' + (xD + 8).toFixed(1) + '" y2="' + (y1 - 7) + '" ' + dash + '/>';
		svg += '<text x="' + (xD + 10).toFixed(1) + '" y="' + (y1 - 9) + '" fill="currentColor" font-size="10" text-anchor="start">B ' + fmtMetres(B) + '</text>';
		// E dimension (overall depth, below).
		var yDimE = 154;
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + y2 + '" x2="' + xR.toFixed(1) + '" y2="' + yDimE + '" ' + dash + '/>';
		svg += '<line x1="' + xD.toFixed(1) + '" y1="' + y2 + '" x2="' + xD.toFixed(1) + '" y2="' + yDimE + '" ' + dash + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + yDimE + '" x2="' + xD.toFixed(1) + '" y2="' + yDimE + '" ' + thin + '/>';
		svg += '<line x1="' + xR.toFixed(1) + '" y1="' + (yDimE - 3) + '" x2="' + xR.toFixed(1) + '" y2="' + (yDimE + 3) + '" ' + thin + '/>';
		svg += '<line x1="' + xD.toFixed(1) + '" y1="' + (yDimE - 3) + '" x2="' + xD.toFixed(1) + '" y2="' + (yDimE + 3) + '" ' + thin + '/>';
		svg += '<text x="210" y="' + (yDimE - 4) + '" fill="currentColor" font-size="10" text-anchor="middle">E ' + fmtMetres(E) + '</text>';
		// Element labels anchored outward (mains are close together).
		svg += '<text x="' + (xR - 4).toFixed(1) + '" y="167" fill="currentColor" font-size="11" text-anchor="end">reflector</text>';
		svg += '<text x="' + (xD + 4).toFixed(1) + '" y="167" fill="currentColor" font-size="11" text-anchor="start">driven (feed)</text>';
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Rebuild the cubic quad diagram from the current loop count,
	// shape and positions.
	function buildQuadDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box) { return; }
		var shapeSel = panel.querySelector('[data-acs-quad-shape]');
		var isDelta = !!(shapeSel && shapeSel.value === 'delta');
		var elems = [];
		var i;
		for (i = 0; i < rowsData.length; i++) {
			if (rowsData[i][0].indexOf('Boom length') === 0) { break; }
			var m = rowsData[i][0].match(/position ([\d.]+) m/);
			if (m) {
				elems.push({ pos: parseFloat(m[1]), len: rowsData[i][1] });
			}
		}
		if (!elems.length) { return; }
		var maxPos = 0;
		var lens = [];
		elems.forEach(function (e) {
			if (e.pos > maxPos) { maxPos = e.pos; }
			lens.push(e.len);
		});
		var lmax = Math.max.apply(null, lens);
		// Proportional glyphs: one shared px-per-metre scale from the
		// largest loop dimension, capped only to avoid overlap. The
		// boom axis uses its own scale, so the drawing as a whole is
		// schematic - dimension figures above each loop give the
		// true cut lengths.
		var scale = lmax > 0 ? 104 / lmax : 0;
		// Inset the boom axis by the widest glyph half-width so the
		// first/last loops are never clipped by the viewBox edges.
		var halfMax = isDelta ? (lmax * Math.SQRT2 * scale) / 2 : (lmax * scale) / 2;
		if (halfMax > 90) { halfMax = 90; }
		var xMin = 15 + halfMax;
		var xMax = 405 - halfMax;
		function X(pos) { return maxPos > 0 ? xMin + (pos / maxPos) * (xMax - xMin) : xMin; }
		var gapPx = 80;
		for (i = 1; i < elems.length; i++) {
			var gp = X(elems[i].pos) - X(elems[i - 1].pos);
			if (gp > 0 && gp < gapPx) { gapPx = gp; }
		}
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Cubic quad diagram">';
		svg += '<text x="402" y="16" fill="currentColor" opacity="0.65" font-size="9" text-anchor="end">not to scale</text>';
		svg += '<line x1="40" y1="85" x2="400" y2="85" stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"/>';
		elems.forEach(function (e, idx) {
			var x = X(e.pos);
			if (isDelta) {
				var bw = Math.min(e.len * Math.SQRT2 * scale, gapPx * 0.85);
				var bh = bw / 2;
				var pts = x.toFixed(1) + ',' + (85 - bh / 2).toFixed(1) + ' '
					+ (x - bw / 2).toFixed(1) + ',' + (85 + bh / 2).toFixed(1) + ' '
					+ (x + bw / 2).toFixed(1) + ',' + (85 + bh / 2).toFixed(1);
				svg += '<polygon points="' + pts + '" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round"/>';
				if (idx === 1) {
					svg += '<circle cx="' + x.toFixed(1) + '" cy="' + (85 + bh / 2).toFixed(1) + '" r="4.5" fill="currentColor"/>';
				}
				svg += '<text x="' + x.toFixed(1) + '" y="' + (85 - bh / 2 - 7).toFixed(1) + '" fill="currentColor" font-size="10" text-anchor="middle">' + fmtMetres(e.len) + '</text>';
			} else {
				var gw = Math.min(e.len * scale, gapPx * 0.8);
				var gh = gw;
				svg += '<rect x="' + (x - gw / 2).toFixed(1) + '" y="' + (85 - gh / 2).toFixed(1) + '" width="' + gw.toFixed(1) + '" height="' + gh.toFixed(1) + '" stroke="currentColor" stroke-width="2.5" fill="none"/>';
				if (idx === 1) {
					svg += '<circle cx="' + x.toFixed(1) + '" cy="' + (85 + gh / 2).toFixed(1) + '" r="4.5" fill="currentColor"/>';
				}
				svg += '<text x="' + x.toFixed(1) + '" y="' + (85 - gh / 2 - 7).toFixed(1) + '" fill="currentColor" font-size="10" text-anchor="middle">' + fmtMetres(e.len) + '</text>';
			}
		});
		function labelAt(idx, txt, y) {
			if (!elems[idx]) { return ''; }
			return '<text x="' + X(elems[idx].pos).toFixed(1) + '" y="' + (y || 162) + '" fill="currentColor" font-size="11" text-anchor="middle">' + txt + '</text>';
		}
		svg += labelAt(0, 'reflector') + labelAt(1, 'driven', 146);
		if (elems.length > 2) {
			svg += labelAt(elems.length - 1, 'directors');
		}
		svg += '</svg>';
		box.innerHTML = svg;
	}

	// Rebuild the Yagi diagram from the current element count/positions
	// so the drawing always matches the calculated elements.
	function buildYagiDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box) { return; }
		var countInput = panel.querySelector('[data-acs-yagi-count]');
		var count = countInput ? Math.max(3, Math.min(15, parseInt(countInput.value, 10) || 5)) : 5;
		var typeSel = panel.querySelector('[data-acs-yagi-type]');
		var isLfa = !!(typeSel && typeSel.value === 'lfa');
		var elems = [];
		var i;
		for (i = 0; i < rowsData.length; i++) {
			if (rowsData[i][0].indexOf('Boom length') === 0) { break; }
			var m = rowsData[i][0].match(/position ([\d.]+) m/);
			elems.push({ pos: m ? parseFloat(m[1]) : 0, len: rowsData[i][1] });
		}
		if (!elems.length) { return; }
		var maxPos = 0;
		var lens = [];
		elems.forEach(function (e) {
			if (e.pos > maxPos) { maxPos = e.pos; }
			lens.push(e.len);
		});
		if (!isLfa && rowsData[count] && typeof rowsData[count][1] === 'number') { maxPos = rowsData[count][1]; }
		var lmin = Math.min.apply(null, lens);
		var lmax = Math.max.apply(null, lens);
		function X(pos) { return maxPos > 0 ? 55 + (pos / maxPos) * 335 : 55; }
		function H(len) { return lmax === lmin ? 90 : 55 + ((len - lmin) / (lmax - lmin)) * 65; }
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Yagi diagram">';
		svg += '<line x1="40" y1="85" x2="400" y2="85" stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"/>';
		var feedIdx = isLfa ? 2 : 1;
		elems.forEach(function (e, idx) {
			var x = X(e.pos).toFixed(1);
			var h = H(e.len);
			svg += '<line x1="' + x + '" y1="' + (85 - h / 2).toFixed(1) + '" x2="' + x + '" y2="' + (85 + h / 2).toFixed(1) + '" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
			if (idx === feedIdx) {
				svg += '<circle cx="' + x + '" cy="85" r="5" fill="currentColor"/>';
			}
		});
		if (isLfa && elems[1] && elems[2]) {
			var lx1 = X(elems[1].pos).toFixed(1);
			var lx2 = X(elems[2].pos).toFixed(1);
			var lh1 = H(elems[1].len);
			var lh2 = H(elems[2].len);
			svg += '<line x1="' + lx1 + '" y1="' + (85 - lh1 / 2).toFixed(1) + '" x2="' + lx2 + '" y2="' + (85 - lh2 / 2).toFixed(1) + '" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
			svg += '<line x1="' + lx1 + '" y1="' + (85 + lh1 / 2).toFixed(1) + '" x2="' + lx2 + '" y2="' + (85 + lh2 / 2).toFixed(1) + '" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
		}
		function labelAt(idx, txt, y) {
			if (!elems[idx]) { return ''; }
			return '<text x="' + X(elems[idx].pos).toFixed(1) + '" y="' + (y || 162) + '" fill="currentColor" font-size="11" text-anchor="middle">' + txt + '</text>';
		}
		svg += labelAt(0, 'reflector') + (isLfa ? labelAt(2, 'driven loop', 146) : labelAt(1, 'driven'));
		if (elems.length > 2) {
			svg += labelAt(elems.length - 1, 'directors');
		}
		svg += '</svg>';
		box.innerHTML = svg;
	}

	function fmtMetres(m) {
		// Always metres (the results column is headed "Metres"):
		// sub-metre values keep millimetre precision at 3 decimals.
		return m >= 1 ? m.toFixed(2) + ' m' : m.toFixed(3) + ' m';
	}

	function fmtFeetInches(m) {
		var totalInches = m / 0.0254;
		var feet = Math.floor(totalInches / 12);
		var inches = totalInches - feet * 12;
		if (inches >= 11.95) {
			feet += 1;
			inches = 0;
		}
		return feet + ' ft ' + inches.toFixed(1) + ' in';
	}

	function render(panel) {
		var key = panel.getAttribute('data-acs-panel');
		var freqInput = panel.querySelector('[data-acs-freq]');
		var vfInput = panel.querySelector('[data-acs-vf]');
		var results = panel.querySelector('[data-acs-results]');
		var f = parseFloat(freqInput.value);
		var vf = vfInput ? parseFloat(vfInput.value) : 1;

		if (!CALCS[key] || !isFinite(f) || f <= 0 || !isFinite(vf) || vf <= 0) {
			results.innerHTML = '<p class="acs-error">Enter a frequency in MHz.</p>';
			// Clear stale dimension figures and guidance from the
			// last valid calculation, and restore the static diagram.
			panel.querySelectorAll('[data-acs-dim]').forEach(function (el) { el.textContent = ''; });
			var diagEl = panel.querySelector('.acs-diagram');
			if (diagEl && panel.dataset.acsStaticDiagram) {
				diagEl.innerHTML = panel.dataset.acsStaticDiagram;
			}
			panel.querySelectorAll('[data-acs-vert-info],[data-acs-yagi-info],[data-acs-quad-info],[data-acs-moxon-info],[data-acs-hentenna-info],[data-acs-delta-info],[data-acs-zepp-info],[data-acs-coil-info],[data-acs-iv-info],[data-acs-nvis-info],[data-acs-slot-info]').forEach(function (el) { el.innerHTML = ''; });
			return;
		}

		var rowsData = CALCS[key](f, vf, panel);

		if (key === 'yagi') {
			buildYagiDiagram(panel, rowsData);
		}
		if (key === 'quad') {
			buildQuadDiagram(panel, rowsData);
		}
		if (key === 'moxon') {
			buildMoxonDiagram(panel, rowsData);
		}
		if (key === 'hentenna') {
			buildHentennaDiagram(panel, rowsData);
		}
		if (key === 'delta') {
			buildDeltaDiagram(panel, rowsData);
		}
		if (key === 'zepp') {
			buildZeppDiagram(panel, rowsData);
		}
		if (key === 'coil') {
			buildCoilDiagram(panel, rowsData);
		}
		if (key === 'slot') {
			buildSlotDiagram(panel, rowsData);
		}

		// Fill any diagram dimension labels with live values.
		panel.querySelectorAll('[data-acs-dim]').forEach(function (el) {
			var idx = parseInt(el.getAttribute('data-acs-dim'), 10);
			el.textContent = rowsData[idx] ? fmtMetres(rowsData[idx][1]) : '';
		});

		var rows = rowsData.map(function (row) {
			if (row[2] === 'lambda') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(2) + ' λ</td><td>—</td></tr>';
			}
			if (row[2] === 'deg') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(0) + '°</td><td>—</td></tr>';
			}
			if (row[2] === 'pct') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(1) + ' %</td><td>—</td></tr>';
			}
			if (row[2] === 'ohms') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(1) + ' Ω</td><td>—</td></tr>';
			}
			if (row[2] === 'ohmsTrap') {
				if (!isFinite(row[1])) {
					return '<tr><td>' + row[0] + '</td><td>resonant (∞)</td><td>—</td></tr>';
				}
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(0) + ' Ω</td><td>—</td></tr>';
			}
			if (row[2] === 'trapZ') {
				var z = row[1];
				var sign = z.im >= 0 ? '+' : '−';
				return '<tr><td>' + row[0] + '</td><td>' + z.re.toFixed(0) + ' ' + sign + ' j' + Math.abs(z.im).toFixed(0) + ' Ω (|Z| ' + z.mag.toFixed(0) + ')</td><td>—</td></tr>';
			}
			if (row[2] === 'volts') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(0) + ' V pk</td><td>—</td></tr>';
			}
			if (row[2] === 'microH') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(2) + ' µH</td><td>—</td></tr>';
			}
			if (row[2] === 'trapMHz') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(3) + ' MHz</td><td>—</td></tr>';
			}
			if (row[2] === 'trapPF') {
				return '<tr><td>' + row[0] + '</td><td>' + row[1].toFixed(0) + ' pF</td><td>—</td></tr>';
			}
			return '<tr><td>' + row[0] + '</td><td>' + fmtMetres(row[1]) +
				'</td><td>' + fmtFeetInches(row[1]) + '</td></tr>';
		}).join('');

		results.innerHTML = '<table class="acs-table"><thead><tr>' +
			'<th>Element</th><th>Metres</th><th>Feet / inches</th>' +
			'</tr></thead><tbody>' + rows + '</tbody></table>';

		var ivInfo = panel.querySelector('[data-acs-iv-info]');
		if (ivInfo && key === 'inverted_v') {
			var ivAngle = isFinite(rowsData.ivAngle) ? rowsData.ivAngle : 45;
			var included = 180 - 2 * ivAngle;
			ivInfo.innerHTML = '<p><strong>Geometry:</strong> legs at ' + ivAngle + '° below horizontal, ' + included + '° included angle at the feedpoint. The feedpoint sits the vertical drop (above) higher than the tips - add the tips\' clearance above ground for the support height you need.</p>'
				+ '<p><strong>Feed:</strong> centre feed, roughly 50 ohms at 45° legs (published typical; height above ground and nearby objects shift it). Fit a 1:1 choke balun at the feedpoint.</p>';
		}

		var nvisInfo = panel.querySelector('[data-acs-nvis-info]');
		if (nvisInfo && key === 'nvis') {
			var nType = rowsData.nvisType || 'dipole';
			var nAng = isFinite(rowsData.nvisAngle) ? rowsData.nvisAngle : 30;
			var nEff = isFinite(rowsData.nvisEffLambda) ? rowsData.nvisEffLambda : 0;
			var nPeak = isFinite(rowsData.nvisPeak) ? rowsData.nvisPeak : 90;
			var nTip = isFinite(rowsData.nvisTipHeight) ? rowsData.nvisTipHeight : 0;
			var verdict;
			if (nEff < 0.08) {
				verdict = 'very low - radiation stays near-vertical, but feed impedance drops away and efficiency suffers; raise it if you can';
			} else if (nEff <= 0.22) {
				verdict = 'ideal NVIS height - the main lobe stays near-vertical for regional coverage with no skip hole overhead';
			} else if (nEff <= 0.30) {
				verdict = 'good NVIS height - the peak is still high, with some energy tilting outward';
			} else if (nEff <= 0.45) {
				verdict = 'marginal for NVIS - the main lobe has dropped well below the zenith';
			} else {
				verdict = 'not really NVIS any more - treat it as a normal low dipole with a skip zone overhead';
			}
			nvisInfo.innerHTML = '<p><strong>Geometry:</strong> '
				+ (nType === 'inverted-v' ? ('inverted-V, legs at ' + nAng + '° below horizontal; ') : 'flat horizontal dipole; ')
				+ 'mean wire height is ' + nEff.toFixed(2) + ' wavelengths, peak takeoff roughly ' + nPeak + '° elevation.'
				+ (nType === 'inverted-v' && nTip < 1 ? ' <strong>The tips are within a metre of the ground - lower the angle or raise the apex.</strong>' : '')
				+ '</p>'
				+ '<p><strong>NVIS verdict for this height:</strong> ' + verdict + '.</p>'
				+ '<p><strong>Feed:</strong> centre-fed with a 1:1 choke balun. Expect a modest feedpoint impedance at NVIS heights (see the estimate above) - a tuner makes life easier. Keep the wire ends clear of ground, gutters and metalwork, and remember NVIS is an 80/60/40 m game: on 20 m and up, a sky-wave antenna belongs much higher.</p>';
		}

		var slotInfo = panel.querySelector('[data-acs-slot-info]');
		if (slotInfo && key === 'slot') {
			var slotMode = rowsData.slotMode || 'flat';
			slotInfo.innerHTML = '<p><strong>Feed:</strong> solder or bolt the coax across the centre of the slot, inner to one side and outer to the other, with a choke balun (a few turns of coax) at the feedpoint. Expect a high feedpoint impedance (see estimate above) – a tuner or hairpin match will usually be needed for a tidy match. Widening the slot lowers the impedance and broadens the bandwidth at the cost of pattern purity.</p>'
				+ (slotMode === 'tube'
					? '<p><strong>Tube:</strong> an Alford tube slot runs along the axis of a vertical conductive tube. Around an eighth of a wavelength in diameter the azimuth pattern stays near-omnidirectional; a fatter tube becomes more directional broadside to the slot. The tube circumference also influences impedance, so expect to trim with a tuner. Cut the slot a little short and trim by bridging the slot ends until resonance.</p>'
						+ '<p><strong>Polarisation &amp; orientation:</strong> polarisation is across the slot. With the tube vertical and the slot along its axis, radiation is horizontally polarised with a near-omnidirectional horizontal pattern – the classic mast-top Alford arrangement.</p>'
					: '<p><strong>Plate:</strong> the conductor around the slot is part of the antenna. The minimums above leave a quarter wavelength of plate beyond the slot centre on every side (plate height is measured from the centreline, not the slot edges) – a workable floor, not the ideal. Around a wavelength of plate in every direction behaves much more like the infinite sheet the design assumes, so bigger is better; a smaller plate still works, but pattern and impedance drift from the figures above. Cut the slot a little short and trim with a tuning stub or by bridging the slot ends until resonance.</p>'
						+ '<p><strong>Polarisation &amp; orientation:</strong> polarisation is across the slot: the electric field runs across the slot. As drawn – slot horizontal in a vertical plate – radiation is vertically polarised and bidirectional broadside to the plate (front and back), with nulls along the slot axis. Turn the plate so the slot is vertical and the broadside radiation becomes horizontally polarised.</p>');
		}

		var vertInfo = panel.querySelector('[data-acs-vert-info]');
		if (vertInfo && key === 'vertical') {
			var lenSel2 = panel.querySelector('[data-acs-vert-len]');
			var droopSel = panel.querySelector('[data-acs-droop]');
			var frac2 = lenSel2 ? parseFloat(lenSel2.value) : 0.25;
			var droop2 = droopSel ? parseInt(droopSel.value, 10) : 45;
			vertInfo.innerHTML = verticalInfo(f, isFinite(frac2) ? frac2 : 0.25, isFinite(droop2) ? droop2 : 45);
		}

		var yagiInfo = panel.querySelector('[data-acs-yagi-info]');
		if (yagiInfo && key === 'yagi') {
			var typeSel2 = panel.querySelector('[data-acs-yagi-type]');
			if (typeSel2 && typeSel2.value === 'lfa') {
				yagiInfo.innerHTML = '<p><strong>Feed:</strong> centre of driven side 2 (DE2). Optimised LFA designs present about 50 ohms directly - the loop is the matching system, so no gamma/T match is needed in principle. Fit a 1:1 choke balun (or a G0KSC-style Pawsey stub) at the feedpoint.</p>'
					+ '<p><strong>Trimming:</strong> loop width and depth set the presented impedance in real designs, so expect to adjust the DE1-DE2 spacing and side lengths with an analyser for lowest SWR. These are starting dimensions scaled by wavelength - model or measure before committing to metal.</p>'
					+ '<p>Published optimised designs: <a href="https://g0ksc.co.uk/antennas">G0KSC free LFA Yagi designs</a></p>';
			} else {
				yagiInfo.innerHTML = '';
			}
		}

		var quadInfo = panel.querySelector('[data-acs-quad-info]');
		if (quadInfo && key === 'quad') {
			var shapeSel2 = panel.querySelector('[data-acs-quad-shape]');
			var spacingSel2 = panel.querySelector('[data-acs-quad-spacing]');
			var isDelta2 = !!(shapeSel2 && shapeSel2.value === 'delta');
			var spacing2 = spacingSel2 ? parseFloat(spacingSel2.value) : 0.20;
			var feedText = isDelta2
				? 'centre of the driven loop base'
				: 'centre of the driven loop bottom side';
			var impText;
			if (spacing2 <= 0.16) {
				impText = 'about 50 ohms - feed directly with a 1:1 choke balun.';
			} else if (spacing2 >= 0.24) {
				impText = 'of the order of 100-120 ohms - add matching, for example a quarter-wave 70 ohm coax transformer or a gamma/balun match.';
			} else {
				impText = 'roughly 65-90 ohms - a 1:1 choke balun is the minimum, with matching or slight shortening at the feedpoint to centre the SWR.';
			}
			var loopCountEl = panel.querySelector('[data-acs-quad-count]');
			var loopCount = loopCountEl ? (parseInt(loopCountEl.value, 10) || 3) : 3;
			var trimTarget = loopCount <= 2 ? 'then the reflector' : 'then reflector/directors';
			quadInfo.innerHTML = '<p><strong>Feed:</strong> ' + feedText + ' for horizontal polarisation. Presented impedance at this spacing: ' + impText + '</p>'
				+ (isDelta2 ? '<p><strong>Delta geometry:</strong> right-isosceles triangle with a 90° apex - base = sloping side × √2, height = base ÷ 2.</p>' : '')
				+ '<p><strong>Trimming:</strong> adjust the driven perimeter first, ' + trimTarget + ' in small steps. Cut a little long, keep the bottom wire as high as practicable (at least about a quarter wavelength above ground on HF where possible), and model or measure before committing to metal. Diagram is schematic (not to scale); the figures above each loop are the cut lengths.</p>';
		}

		var moxonInfo = panel.querySelector('[data-acs-moxon-info]');
		if (moxonInfo && key === 'moxon') {
			var mx = rowsData.moxonX;
			var outOfRange = !isFinite(mx) || mx < -5 || mx > -2;
			moxonInfo.innerHTML = '<p><strong>Feed:</strong> centre of the driven element. Cebik models for this design present about 50 ohms across the usual wire-size range (roughly 52 + j0 ohms in the model table) - feed directly with a 1:1 choke balun.</p>'
				+ '<p><strong>Modelled performance (free space):</strong> about 6.0 dBi gain with strong front-to-back (35-45 dB in the models, but the peak is narrowband). Real results over ground and across the band will be less.</p>'
				+ '<p><strong>Trimming:</strong> the end gap C is critical - adjust driven length and gap in small steps for lowest SWR and best front-to-back. Equations: Cebik (W4RNL) Moxon rectangle regressions for uniform-diameter wire/tube (stepped tubing needs an equivalent diameter or modelling). Diagram is a to-scale plan view.</p>'
				+ (outOfRange ? '<p><strong>Wire size warning:</strong> diameter/wavelength is outside the modelled range (1e-5 to 1e-2) - these dimensions are extrapolations, treat with caution.</p>' : '');
		}

		var hentennaInfo = panel.querySelector('[data-acs-hentenna-info]');
		if (hentennaInfo && key === 'hentenna') {
			hentennaInfo.innerHTML = '<p><strong>Feed:</strong> across the lower matching loop - centre of the feed crossbar to centre of the bottom wire (marked dot). Start with the crossbar about 0.10 wavelengths above the bottom wire, then slide it up or down watching SWR: that movement tunes the match (typically landing around 50-75 ohms) without cutting the loop. Fit a 1:1 choke balun at the feedpoint.</p>'
				+ '<p><strong>Pattern:</strong> bidirectional, broadside to the loop plane, with a low take-off angle when the bottom wire has height. With the long sides vertical the polarisation is horizontal; rotate the whole antenna 90° for vertical polarisation. Modelled free-space gain is about 5 dBi (Cebik), height- and ground-dependent in practice.</p>'
				+ '<p><strong>Trimming:</strong> published dimensions run a touch long for easier final tuning - cut long and trim the long sides to peak resonance. Bandwidth is relatively narrow; the feed crossbar position does most of the matching work. Diagram is a to-scale front view.</p>'
				+ '<p>Background and build notes: <a href="https://mm0zif.radio/current/2026/11/hentenna-antenna/">The Hentenna Antenna article</a></p>';
		}

		var deltaInfo = panel.querySelector('[data-acs-delta-info]');
		if (deltaInfo && key === 'delta') {
			var feedSel2 = panel.querySelector('[data-acs-delta-feed]');
			var orientSel2 = panel.querySelector('[data-acs-delta-orient]');
			var feedVal = feedSel2 ? feedSel2.value : 'base';
			var feedNames = {
				apex: 'the apex',
				base: 'the centre of the base',
				corner: 'a base corner',
				quarter: 'a quarter wavelength from the apex along a sloping side'
			};
			var feedName = feedNames[feedVal] || 'the centre of the base';
			var impText2;
			var polText2;
			if (feedVal === 'quarter') {
				impText2 = 'roughly 50-70 ohms in published models - feed directly with a 1:1 choke balun.';
				polText2 = 'Polarisation is predominantly vertical.';
			} else if (feedVal === 'base') {
				impText2 = 'around 110-125 ohms (mid-side feed in free-space models) - use the 75 ohm quarter-wave section with a choke balun.';
				polText2 = 'Polarisation is predominantly horizontal.';
			} else {
				impText2 = 'around 100-125 ohms (corner/apex feed in free-space models) - use the 75 ohm quarter-wave section with a choke balun.';
				polText2 = 'Polarisation is predominantly horizontal.';
			}
			var orientText = orientSel2 && orientSel2.value === 'down'
				? 'Apex-down needs two supports for the top base wire; apex-up can hang from a single centre support.'
				: 'Apex-up can hang from a single centre support; apex-down needs two supports for the top base wire.';
			deltaInfo.innerHTML = '<p><strong>Feed:</strong> ' + feedName + '. Presented impedance: ' + impText2 + ' ' + polText2 + '</p>'
				+ '<p><strong>Pattern:</strong> bidirectional, broadside to the loop plane, with modelled free-space gain around 2.8-3.0 dBi for a delta loop - height above ground matters more than exact shape. Loops tolerate shape changes well; keep the lowest wire as high as practicable for HF DX work.</p>'
				+ '<p><strong>Trimming:</strong> cut the perimeter long and trim to resonance. ' + orientText + ' Diagram is a to-scale front view.</p>';
		}

		var zeppInfo = panel.querySelector('[data-acs-zepp-info]');
		if (zeppInfo && key === 'zepp') {
			var matchSel2 = panel.querySelector('[data-acs-zepp-match]');
			var match2 = matchSel2 ? matchSel2.value : 'tuner';
			zeppInfo.innerHTML = rowsData.matchNote
				+ '<p><strong>Pattern:</strong> bidirectional, broadside to the radiator for a single Zepp; figure-8 off the ends with nulls off the sides for a Double Zepp or Extended Double Zepp. Free-space modelled gain roughly 2 dBi over a dipole for a Zepp, rising toward 3-4 dBi for the extended version — height above ground dominates real results.</p>'
				+ '<p><strong>Trimming:</strong> cut all wires a little long and trim to resonance with an analyser. Zepp feedpoint impedance varies strongly with height and ground — expect several attempts to centre the SWR. Diagram shows the matching section dropping from the centre of the radiator.</p>'
				+ (match2 === 'tuner'
					? '<p><strong>Feed:</strong> through an antenna tuner or coupler at the base of the matching section — never connect the high-impedance end directly to 50 ohm coax. A 1:1 choke balun at the tuner input keeps RF off the coax outer.</p>'
					: '<p><strong>Feed:</strong> direct feed at the centre of the radiator (Double Zepp / Extended Double Zepp). Use a 1:1 or 2:1 current balun and expect to trim with a tuner for lowest SWR.</p>');
		}

		var coilInfo = panel.querySelector('[data-acs-coil-info]');
		if (coilInfo && key === 'coil') {
			var meta = rowsData.coilMeta || {};
			if (meta.mode === 'trap') {
				var zLowM = rowsData[4] ? rowsData[4][1] : null;
				var zHighM = rowsData[5] ? rowsData[5][1] : null;
				var plaus = '';
				if (!isFinite(meta.rpAtRes) || meta.rpAtRes < 500 || meta.lMicroH > 250 || meta.capPF < 10 || meta.capPF > 1000 || Math.abs(zLowM && zLowM.im) > 20000 || Math.abs(zHighM && zHighM.im) > 20000) {
					plaus = '<p><strong>Warning — implausible values:</strong> the capacitance, inductance or Q you entered gives extreme reactances. Very small capacitances demand impractically large coils with vanishing self-resonant frequency. Use a larger capacitor and fewer turns, and keep the trap Q realistic for HF hand-wound coils.</p>';
				} else if (meta.rpAtRes < 1500) {
					plaus = '<p><strong>Note:</strong> the parallel resistance at resonance is low for this Q and capacitance, so isolation at the upper band will be modest. A higher-Q coil (better wire, spacing and former) improves it.</p>';
				}
				coilInfo.innerHTML = plaus
					+ '<p><strong>How a classic trap dipole works:</strong> the trap resonates at (or very near) the <strong>upper</strong> band. At resonance a lossless parallel LC is an open circuit; with real coil loss it presents Rp = Q·√(L/C) — typically 1–3 kΩ — which isolates the outer wire, so the inner segment alone is the upper-band antenna. Below resonance, on the lower band, the trap is inductive and loads the full wire, electrically lengthening it. Above resonance it turns capacitive, which is why detuning the trap above the upper band destroys the isolation — keep f₀ at the upper band unless you are deliberately modelling a special case.</p>'
					+ '<p><strong>Design:</strong> resonant frequency ' + meta.f0.toFixed(3) + ' MHz with ' + meta.capPF.toFixed(0) + ' pF chosen capacitance. Set the coil (or tap) to f₀ with an analyser, then trim the inner segment for the upper band and the outer segment for the lower band, iterating in small steps.</p>'
					+ '<p><strong>Voltage:</strong> at ' + meta.trapPower.toFixed(0) + ' W the trap sees roughly ' + Math.round(meta.vTrapPeak) + ' V peak at resonance (estimate via √(P·|Z|²/Re) at the upper band). SSB/CW peaks exceed average power, so rate the capacitor well above this figure and keep the coil Q high.</p>'
					+ '<p><strong>Warnings:</strong> traps carry high voltage and current. Weatherproof the assembly, keep it out of reach while transmitting, and expect some loss on both bands from a lossy trap.</p>';
			} else {
			var effRow = rowsData[7] ? rowsData[7][1] : 0;
			var effTxt = isFinite(effRow) ? Math.round(effRow) + '%' : '—';
			var lossRow = rowsData[6] ? rowsData[6][1] : 0;
			var lossTxt = isFinite(lossRow) ? lossRow.toFixed(1) + ' Ω' : '—';
			var radRow = rowsData[3] ? rowsData[3][1] : 0;
			var radTxt = isFinite(radRow) ? radRow.toFixed(1) + ' Ω' : '—';
			var pctRow = meta.pctActual || 0;
			var posText = {
				base: 'at the feed/base, where the current is highest',
				centre: 'mid-radiator, balancing current and voltage',
				third: 'one-third along the radiator',
				end: 'near the tip, where the current is low and a very large reactance would be needed'
			}[meta.position] || 'at the feed/base';
			var warn = '';
			if (pctRow < 25) {
				warn = '<p><strong>Warning — heavily shortened:</strong> at under 25% of full size this is impractical for most purposes. The required inductance is very large, coil losses dominate, and bandwidth and efficiency collapse. Consider a different band, a top hat/capacity hat, or accepting a tuner-matched non-resonant wire.</p>';
			}
			coilInfo.innerHTML = warn
				+ '<p><strong>What this is:</strong> a starting inductance to resonate the shortened wire you entered, using a 600 Ω wire model. It is not a physical winding pattern — height, ground, nearby metal and coil self-capacitance all shift the real value.</p>'
				+ '<p><strong>Coil position:</strong> ' + esc(posText) + '. Moving the coil away from the feed raises the required reactance and inductance, and a coil near the tip is inefficient in practice even when the maths balances.</p>'
				+ '<p><strong>Loss estimate:</strong> about ' + esc(lossTxt) + ' in series at the assumed Q, against an estimated radiation resistance of ' + esc(radTxt) + ', giving roughly ' + esc(effTxt) + ' radiation efficiency. Heavier shortening and lower Q both cost efficiency — this is the price of fitting the wire in.</p>'
				+ '<p><strong>Trimming:</strong> cut the wire long, add the coil, then slide taps or trim the wire with an analyser until reactive reads near zero at the design frequency. Keep the coil away from metalwork, enclose it against weather, and keep it out of reach while transmitting.</p>';
			}
		}
	}

	function initSuite(suite) {
		var tabs = suite.querySelectorAll('[data-acs-tab]');
		var panels = suite.querySelectorAll('[data-acs-panel]');

		function activateTab(tab, focusTab) {
			var key = tab.getAttribute('data-acs-tab');
			tabs.forEach(function (t) {
				var active = t === tab;
				t.classList.toggle('acs-tab-active', active);
				t.setAttribute('aria-selected', active ? 'true' : 'false');
				t.setAttribute('tabindex', active ? '0' : '-1');
			});
			panels.forEach(function (panel) {
				panel.hidden = panel.getAttribute('data-acs-panel') !== key;
			});
			// Keep the URL fragment in step so a tab can be linked to
			// directly (e.g. #nvis). replaceState does not fire
			// hashchange and does not scroll the page.
			try { window.history.replaceState(null, '', '#' + key); } catch (e) {}
			if (focusTab) { tab.focus(); }
		}

		// Deep-linking: accept #<key>, #tab-<key>, #panel-<key> and the
		// generated element ids (acs-<n>-tab-<key> / acs-<n>-panel-<key>),
		// with hyphens tolerated in place of underscores (inverted-v).
		function tabKeyFromHash() {
			var raw = '';
			try { raw = decodeURIComponent(window.location.hash || ''); } catch (e) { raw = window.location.hash || ''; }
			var h = raw.replace(/^#/, '').trim().toLowerCase();
			if (!h) { return null; }
			var stripped = h.replace(/^acs-\d+-(?:tab|panel)-/, '').replace(/^(?:tab|panel)-/, '');
			var candidates = [h, stripped, stripped.replace(/-/g, '_')];
			for (var i = 0; i < candidates.length; i++) {
				if (candidates[i] && suite.querySelector('[data-acs-tab="' + candidates[i] + '"]')) {
					return candidates[i];
				}
			}
			var el = document.getElementById(h);
			if (el && el.closest && el.closest('.acs-suite') === suite) {
				return el.getAttribute('data-acs-tab') || el.getAttribute('data-acs-panel');
			}
			return null;
		}

		function activateTabFromHash(scroll) {
			var key = tabKeyFromHash();
			if (!key) { return false; }
			var tab = suite.querySelector('[data-acs-tab="' + key + '"]');
			if (!tab) { return false; }
			activateTab(tab, false);
			if (scroll) {
				var target = suite.querySelector('[data-acs-panel="' + key + '"]') || suite;
				if (target && target.scrollIntoView) { target.scrollIntoView(); }
			}
			return true;
		}

		window.addEventListener('hashchange', function () { activateTabFromHash(true); });
		activateTabFromHash(true);

		tabs.forEach(function (tab, index) {
			tab.addEventListener('click', function () {
				activateTab(tab, false);
			});
			tab.addEventListener('keydown', function (e) {
				var list = Array.prototype.slice.call(tabs);
				var i = list.indexOf(tab);
				var next = -1;
				if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { next = (i + 1) % list.length; }
				else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { next = (i - 1 + list.length) % list.length; }
				else if (e.key === 'Home') { next = 0; }
				else if (e.key === 'End') { next = list.length - 1; }
				if (next !== -1) {
					e.preventDefault();
					activateTab(list[next], true);
				}
			});
		});

		panels.forEach(function (panel) {
			var band = panel.querySelector('[data-acs-band]');
			var freq = panel.querySelector('[data-acs-freq]');

			band.addEventListener('change', function () {
				if (band.value !== 'custom') {
					freq.value = band.value;
				}
				render(panel);
			});
			freq.addEventListener('input', function () {
				// Keep the band selector honest when typing a custom frequency.
				var match = Array.prototype.some.call(band.options, function (opt) {
					return opt.value !== 'custom' && parseFloat(opt.value) === parseFloat(freq.value);
				});
				if (!match) {
					band.value = 'custom';
				}
				render(panel);
			});

			var vf = panel.querySelector('[data-acs-vf]');
			if (vf) {
				vf.addEventListener('input', function () {
					render(panel);
				});
			}
			panel.querySelectorAll('[data-acs-yagi-type],[data-acs-yagi-count],[data-acs-yagi-dia],[data-acs-vert-len],[data-acs-droop],[data-acs-quad-count],[data-acs-quad-shape],[data-acs-quad-spacing],[data-acs-moxon-dia],[data-acs-delta-shape],[data-acs-delta-orient],[data-acs-delta-feed],[data-acs-zepp-type],[data-acs-zepp-match],[data-acs-coil-type],[data-acs-coil-position],[data-acs-coil-wire],[data-acs-coil-rad],[data-acs-coil-q],[data-acs-coil-short],[data-acs-coil-mode],[data-acs-trap-low],[data-acs-trap-high],[data-acs-trap-f0],[data-acs-trap-cap],[data-acs-coil-q-trap],[data-acs-trap-power],[data-acs-iv-angle],[data-acs-nvis-type],[data-acs-nvis-height],[data-acs-nvis-angle],[data-acs-slot-width],[data-acs-slot-mode]').forEach(function (el) {
				el.addEventListener('input', function () { render(panel); });
				el.addEventListener('change', function () { render(panel); });
			});

			// Keep coil position consistent with antenna type: a
			// base-loaded vertical uses the base position, a centre-
			// loaded dipole the centre, end-loaded stays where it is.
			var coilTypeEl = panel.querySelector('[data-acs-coil-type]');
			var coilPosEl = panel.querySelector('[data-acs-coil-position]');
			if (coilTypeEl && coilPosEl) {
				coilTypeEl.addEventListener('change', function () {
					if (coilTypeEl.value === 'vertical') {
						coilPosEl.value = 'base';
					} else if (coilTypeEl.value === 'dipole-centre') {
						coilPosEl.value = 'centre';
					}
					render(panel);
				});
			}

			// Show loop-count clamping in the field itself (on change,
			// so typing is not interrupted) instead of silently
			// calculating with a different number.
			var quadCountEl = panel.querySelector('[data-acs-quad-count]');
			if (quadCountEl) {
				quadCountEl.addEventListener('change', function () {
					var v = parseInt(quadCountEl.value, 10);
					if (!isFinite(v)) { v = 3; }
					quadCountEl.value = String(Math.max(2, Math.min(5, v)));
					render(panel);
				});
			}

			// Loading-coil / trap mode: show the relevant control group
			// and keep the coil position consistent with antenna type.
			var coilModeEl = panel.querySelector('[data-acs-coil-mode]');
			var coilTypeEl2 = panel.querySelector('[data-acs-coil-type]');
			var coilPosEl2 = panel.querySelector('[data-acs-coil-position]');
			function syncCoilMode() {
				var isTrap = coilModeEl && coilModeEl.value === 'trap';
				panel.querySelectorAll('[data-acs-coil-load-ctrl]').forEach(function (el) { el.hidden = isTrap; });
				panel.querySelectorAll('[data-acs-coil-trap-ctrl]').forEach(function (el) { el.hidden = !isTrap; });
			}
			if (coilModeEl) {
				coilModeEl.addEventListener('change', function () { syncCoilMode(); render(panel); });
				syncCoilMode();
			}
			if (coilTypeEl2 && coilPosEl2) {
				coilTypeEl2.addEventListener('change', function () {
					if (coilTypeEl2.value === 'vertical') {
						coilPosEl2.value = 'base';
					} else if (coilTypeEl2.value === 'dipole-centre') {
						coilPosEl2.value = 'centre';
					}
					render(panel);
				});
			}

			// NVIS: leg-angle control only applies to the inverted-V type.
			var nvisTypeEl = panel.querySelector('[data-acs-nvis-type]');
			function syncNvisType() {
				var isIv = nvisTypeEl && nvisTypeEl.value === 'inverted-v';
				panel.querySelectorAll('[data-acs-nvis-angle-ctrl]').forEach(function (el) { el.hidden = !isIv; });
			}
			if (nvisTypeEl) {
				nvisTypeEl.addEventListener('change', function () { syncNvisType(); render(panel); });
				syncNvisType();
			}

			// Slot: footnote wording follows the mode (plate vs tube).
			var slotModeEl = panel.querySelector('[data-acs-slot-mode]');
			function syncSlotMode() {
				var isTube = slotModeEl && slotModeEl.value === 'tube';
				panel.querySelectorAll('[data-acs-slot-note-plate]').forEach(function (el) { el.hidden = isTube; });
				panel.querySelectorAll('[data-acs-slot-note-tube]').forEach(function (el) { el.hidden = !isTube; });
			}
			if (slotModeEl) {
				slotModeEl.addEventListener('change', function () { syncSlotMode(); });
				syncSlotMode();
			}

			// Remember the static (server-rendered) diagram so an
			// invalid frequency can restore it instead of leaving
			// stale dynamic dimension labels on screen.
			var diagramEl = panel.querySelector('.acs-diagram');
			if (diagramEl) {
				panel.dataset.acsStaticDiagram = diagramEl.innerHTML;
			}

			render(panel);
		});
	}

	document.querySelectorAll('.acs-suite').forEach(initSuite);
})();
