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

	// Rebuild the Yagi diagram from the current element count/positions
	// so the drawing always matches the calculated elements.
	function buildYagiDiagram(panel, rowsData) {
		var box = panel.querySelector('.acs-diagram');
		if (!box) { return; }
		var countInput = panel.querySelector('[data-acs-yagi-count]');
		var count = countInput ? Math.max(3, Math.min(15, parseInt(countInput.value, 10) || 5)) : 5;
		var elems = [];
		var i;
		for (i = 0; i < count && i < rowsData.length; i++) {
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
		if (rowsData[count] && typeof rowsData[count][1] === 'number') { maxPos = rowsData[count][1]; }
		var lmin = Math.min.apply(null, lens);
		var lmax = Math.max.apply(null, lens);
		function X(pos) { return maxPos > 0 ? 55 + (pos / maxPos) * 335 : 55; }
		function H(len) { return lmax === lmin ? 90 : 55 + ((len - lmin) / (lmax - lmin)) * 65; }
		var svg = '<svg viewBox="0 0 420 170" role="img" aria-label="Yagi diagram">';
		svg += '<line x1="40" y1="85" x2="400" y2="85" stroke="currentColor" stroke-width="1" fill="none" opacity="0.55"/>';
		elems.forEach(function (e, idx) {
			var x = X(e.pos).toFixed(1);
			var h = H(e.len);
			svg += '<line x1="' + x + '" y1="' + (85 - h / 2).toFixed(1) + '" x2="' + x + '" y2="' + (85 + h / 2).toFixed(1) + '" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
			if (idx === 1) {
				svg += '<circle cx="' + x + '" cy="85" r="5" fill="currentColor"/>';
			}
		});
		function labelAt(idx, txt) {
			if (!elems[idx]) { return ''; }
			return '<text x="' + X(elems[idx].pos).toFixed(1) + '" y="162" fill="currentColor" font-size="11" text-anchor="middle">' + txt + '</text>';
		}
		svg += labelAt(0, 'reflector') + labelAt(1, 'driven');
		if (elems.length > 2) {
			svg += labelAt(elems.length - 1, 'directors');
		}
		svg += '</svg>';
		box.innerHTML = svg;
	}

	function fmtMetres(m) {
		return m >= 1 ? m.toFixed(2) + ' m' : (m * 100).toFixed(1) + ' cm';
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
			return;
		}

		var rowsData = CALCS[key](f, vf, panel);

		if (key === 'yagi') {
			buildYagiDiagram(panel, rowsData);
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
			return '<tr><td>' + row[0] + '</td><td>' + fmtMetres(row[1]) +
				'</td><td>' + fmtFeetInches(row[1]) + '</td></tr>';
		}).join('');

		results.innerHTML = '<table class="acs-table"><thead><tr>' +
			'<th>Element</th><th>Metres</th><th>Feet / inches</th>' +
			'</tr></thead><tbody>' + rows + '</tbody></table>';

		var vertInfo = panel.querySelector('[data-acs-vert-info]');
		if (vertInfo && key === 'vertical') {
			var lenSel2 = panel.querySelector('[data-acs-vert-len]');
			var droopSel = panel.querySelector('[data-acs-droop]');
			var frac2 = lenSel2 ? parseFloat(lenSel2.value) : 0.25;
			var droop2 = droopSel ? parseInt(droopSel.value, 10) : 45;
			vertInfo.innerHTML = verticalInfo(f, isFinite(frac2) ? frac2 : 0.25, isFinite(droop2) ? droop2 : 45);
		}
	}

	function initSuite(suite) {
		var tabs = suite.querySelectorAll('[data-acs-tab]');
		var panels = suite.querySelectorAll('[data-acs-panel]');

		tabs.forEach(function (tab) {
			tab.addEventListener('click', function () {
				var key = tab.getAttribute('data-acs-tab');
				tabs.forEach(function (t) {
					var active = t === tab;
					t.classList.toggle('acs-tab-active', active);
					t.setAttribute('aria-selected', active ? 'true' : 'false');
				});
				panels.forEach(function (panel) {
					panel.hidden = panel.getAttribute('data-acs-panel') !== key;
				});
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
			panel.querySelectorAll('[data-acs-yagi-type],[data-acs-yagi-count],[data-acs-yagi-dia],[data-acs-vert-len],[data-acs-droop]').forEach(function (el) {
				el.addEventListener('input', function () { render(panel); });
				el.addEventListener('change', function () { render(panel); });
			});

			render(panel);
		});
	}

	document.querySelectorAll('.acs-suite').forEach(initSuite);
})();
