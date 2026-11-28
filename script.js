(() => {
	const grid = document.getElementById("padGrid");
	const outputSelect = document.getElementById("midiOutput");
	const messageInput = document.getElementById("message");
	const speedInput = document.getElementById("speed");
	const colorInput = document.getElementById("color");
	const brightnessInput = document.getElementById("brightness");
	const connectBtn = document.getElementById("connectBtn");
	const startBtn = document.getElementById("startBtn");
	const stopBtn = document.getElementById("stopBtn");
	const clearBtn = document.getElementById("clearBtn");
	const statusText = document.getElementById("statusText");
	const statusDot = document.getElementById("statusDot");
	const textPreview = document.getElementById("textPreview");
	const chipsEl = document.getElementById("chips");
	const dirInput = document.getElementById("direction");
	const loopInput = document.getElementById("loop");
	const fxInput = document.getElementById("fx");
	const previewBtn = document.getElementById("previewBtn");

	let midiAccess = null,
		timer = null,
		offset = 0;
	const cells = [];
	let hwMode = false; // true = sending to the Launchpad, false = preview only
	let mode = "marquee"; // "marquee" | "draw"
	const sent = new Array(64).fill(-1); // last velocity per pad, so only changes are sent

	// Compact 5x7 bitmap font. Unsupported characters fall back to a blank glyph.
	const FONT = {
		A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
		B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
		C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
		D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
		E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
		F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
		G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
		H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
		I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
		J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
		K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
		L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
		M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
		N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
		O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
		P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
		Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
		R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
		S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
		T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
		U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
		V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
		W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
		X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
		Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
		Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
		0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
		1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
		2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
		3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
		4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
		5: ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
		6: ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
		7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
		8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
		9: ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
		"!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
		"?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
		".": ["00000", "00000", "00000", "00000", "00000", "00110", "00110"],
		",": ["00000", "00000", "00000", "00000", "00110", "00100", "01000"],
		"-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
		":": ["00000", "00110", "00110", "00000", "00110", "00110", "00000"],
		"/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
		Ä: ["01010", "00000", "01110", "10001", "11111", "10001", "10001"],
		Ö: ["01010", "00000", "01110", "10001", "10001", "10001", "01110"],
		Ü: ["01010", "00000", "10001", "10001", "10001", "10001", "01110"],
		"+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
		"=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
		"(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
		")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
		"<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
		">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
		"'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
		_: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
		"♥": ["01010", "11111", "11111", "11111", "01110", "00100", "00000"],
		" ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
	};

	for (let i = 0; i < 64; i++) {
		const el = document.createElement("div");
		el.className = "pad";
		grid.appendChild(el);
		cells.push(el);
	}

	function setStatus(message, kind = "") {
		statusText.textContent = message;
		statusDot.className = "dot" + (kind ? " " + kind : "");
	}

	function selectedOutput() {
		return midiAccess && midiAccess.outputs.get(outputSelect.value);
	}

	function refreshOutputs() {
		const previous = outputSelect.value;
		outputSelect.innerHTML = "";
		const outputs = midiAccess ? [...midiAccess.outputs.values()] : [];
		if (!outputs.length) {
			outputSelect.add(new Option("No MIDI output found", ""));
		} else {
			outputs.forEach((out) =>
				outputSelect.add(new Option(out.name || "MIDI output", out.id))
			);
			if (outputs.some((out) => out.id === previous))
				outputSelect.value = previous;
			else {
				const launchpad = outputs.find((out) => /launchpad/i.test(out.name || ""));
				if (launchpad) outputSelect.value = launchpad.id;
			}
		}
		startBtn.disabled = !selectedOutput() || !!timer;
	}

	async function connectMIDI() {
		if (!("requestMIDIAccess" in navigator)) {
			setStatus("Web MIDI is unavailable. Try Chrome or Edge on desktop.", "bad");
			return;
		}
		try {
			midiAccess = await navigator.requestMIDIAccess({ sysex: false });
			midiAccess.onstatechange = () => {
				refreshOutputs();
				bindInputs();
				if (mode === "draw") {
					sent.fill(-1);
					drawRender();
				}
				setStatus("MIDI devices refreshed.", selectedOutput() ? "ok" : "");
			};
			refreshOutputs();
			bindInputs();
			if (mode === "draw") {
				sent.fill(-1);
				drawRender();
			}
			setStatus(
				selectedOutput()
					? "Connected — MIDI output ready."
					: "MIDI enabled. Select an output.",
				selectedOutput() ? "ok" : ""
			);
		} catch (err) {
			setStatus("MIDI access denied or unavailable: " + err.message, "bad");
		}
	}

	// MK1 LEDs: red level 0-3 and green level 0-3.
	// Velocity = 12 + 16*green + red  (12 = clear + copy flags, no double buffering).
	// Brightness slider picks the level: up to 40% = 1, up to 70% = 2, above = 3.
	function brightLevel() {
		const b = Number(brightnessInput.value);
		return b <= 40 ? 1 : b <= 70 ? 2 : 3;
	}
	// cap lowers the level further (used by the pulse effect)
	function scaleRG(r0, g0, cap = 3) {
		const lvl = Math.min(brightLevel(), cap);
		let r = Math.round((r0 * lvl) / 3),
			g = Math.round((g0 * lvl) / 3);
		if (!r && !g) {
			if (r0 >= g0) r = 1;
			else g = 1;
		}
		return [r, g];
	}
	function velocityFor(r, g) {
		return 12 + 16 * g + r;
	}
	function previewColor(r, g) {
		return `rgb(${Math.round((r / 3) * 255)}, ${Math.round((g / 3) * 200)}, 0)`;
	}

	function sendPad(row, col, velocity) {
		const out = selectedOutput();
		if (!out) return;
		const idx = row * 8 + col;
		if (sent[idx] === velocity) return;
		// MK1 grid: note = row*16 + column, row 0 is the top row. Note On, channel 1.
		out.send([0x90, row * 16 + col, velocity]);
		sent[idx] = velocity;
	}

	// Tags: 1-9 = palette colour, R = rainbow, B = blink,
	// W = wave, S = sparkle, P = pulse.  Open #X#  ·  close *X*
	const PALETTE = {
		1: [3, 0],
		2: [3, 1],
		3: [3, 3],
		4: [1, 3],
		5: [0, 3],
		6: [1, 0],
		7: [0, 1],
		8: [2, 3],
		9: [1, 1]
	};
	const PALETTE_NAMES = {
		1: "Red",
		2: "Orange",
		3: "Amber",
		4: "Yellow-green",
		5: "Green",
		6: "Dark red",
		7: "Dark green",
		8: "Lime",
		9: "Dim amber"
	};
	const RAINBOW = [1, 2, 3, 8, 4, 5];
	const TAG_OPEN = /^#([1-9RBWSP])#/i;
	const TAG_CLOSE = /^\*([1-9RBWSP])\*/i;
	const BLANK = {
		ch: " ",
		color: null,
		rb: false,
		bl: false,
		wv: false,
		sp: false,
		pl: false
	};
	let tick = 0; // frame counter for all animations

	function tokenize(text) {
		const src = text || " ";
		const stack = [],
			out = [];
		let i = 0;
		while (i < src.length) {
			const head = src.slice(i, i + 3);
			let m = TAG_OPEN.exec(head);
			if (m) {
				stack.push(m[1].toUpperCase());
				i += 3;
				continue;
			}
			m = TAG_CLOSE.exec(head);
			if (m) {
				const k = stack.lastIndexOf(m[1].toUpperCase());
				if (k >= 0) stack.splice(k, 1);
				i += 3;
				continue;
			}
			const cp = String.fromCodePoint(src.codePointAt(i));
			i += cp.length;
			let color = null;
			for (let k = stack.length - 1; k >= 0; k--) {
				if (/\d/.test(stack[k])) {
					color = Number(stack[k]);
					break;
				}
			}
			const fl = {
				color,
				rb: stack.includes("R"),
				bl: stack.includes("B"),
				wv: stack.includes("W"),
				sp: stack.includes("S"),
				pl: stack.includes("P")
			};
			for (const ch of cp.toUpperCase()) out.push({ ch, ...fl });
		}
		return out;
	}

	function hasText() {
		return tokenize(messageInput.value).some((t) => t.ch.trim() !== "");
	}

	function glyphFor(ch) {
		if (FONT[ch]) return FONT[ch];
		// Accents (é, è, ç, ñ …) fall back to the base letter.
		const base = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
		return FONT[base] || FONT[" "];
	}

	function buildColumns(text) {
		const toks = [
			...Array(8).fill(BLANK),
			...tokenize(text),
			...Array(8).fill(BLANK)
		];
		const cols = [];
		toks.forEach((t, ci) => {
			const glyph = glyphFor(t.ch);
			for (let x = 0; x < 6; x++) {
				const bits = [];
				for (let y = 0; y < 7; y++) bits.push(x < 5 && glyph[y][x] === "1");
				cols.push({
					bits,
					color: t.color,
					rb: t.rb,
					bl: t.bl,
					wv: t.wv,
					sp: t.sp,
					pl: t.pl,
					ci
				});
			}
		});
		return cols;
	}

	function baseRG(t, ci) {
		if (t && t.rb) return PALETTE[RAINBOW[(ci + (tick >> 1)) % RAINBOW.length]];
		if (t && t.color) return PALETTE[t.color];
		return colorInput.value.split(",").map(Number);
	}

	// ---------- Background FX ----------
	// Each effect fills an 8x8 buffer with null or { c: [r0, g0], k } (k = 0..1 fade).
	const fxState = {};
	function fxReset() {
		for (const key in fxState) delete fxState[key];
	}
	const rnd = (n) => Math.floor(Math.random() * n);
	function put(buf, x, y, c, k) {
		x = Math.round(x);
		y = Math.round(y);
		if (x < 0 || x > 7 || y < 0 || y > 7) return;
		const i = y * 8 + x,
			cur = buf[i];
		if (!cur || k >= cur.k) buf[i] = { c, k };
	}
	const FW_COLORS = [
		[3, 0],
		[3, 1],
		[0, 3],
		[3, 3],
		[1, 3]
	];
	const TW_COLORS = [
		[3, 3],
		[3, 0],
		[0, 3],
		[3, 1]
	];
	const PLASMA = [7, 5, 4, 8, 3, 2, 1, 6];

	const FX = {
		fireworks(buf) {
			const st = fxState.fw || (fxState.fw = { rockets: [], parts: [] });
			if (Math.random() < 0.2 && st.rockets.length < 2)
				st.rockets.push({ x: 1 + rnd(6), y: 7, ty: 1 + rnd(3) });
			st.rockets = st.rockets.filter((r) => {
				put(buf, r.x, r.y, [3, 3], 1);
				r.y -= 1;
				if (r.y > r.ty) return true;
				const col = FW_COLORS[rnd(FW_COLORS.length)];
				const n = 10 + rnd(6);
				for (let i = 0; i < n; i++) {
					const a = Math.random() * Math.PI * 2,
						sp = 0.35 + Math.random() * 0.5;
					st.parts.push({
						x: r.x,
						y: r.y,
						vx: Math.cos(a) * sp,
						vy: Math.sin(a) * sp,
						life: 6 + rnd(4),
						max: 9,
						c: col
					});
				}
				put(buf, r.x, r.y, [3, 3], 1); // flash
				return false;
			});
			st.parts = st.parts.filter((p) => {
				p.x += p.vx;
				p.y += p.vy;
				p.vy += 0.06;
				p.life--;
				if (p.life <= 0) return false;
				put(buf, p.x, p.y, p.c, p.life / p.max);
				return true;
			});
		},
		matrix(buf) {
			const fresh = () => ({
				y: -Math.random() * 6,
				s: 0.5 + Math.random() * 0.8,
				len: 3 + rnd(3)
			});
			const st = fxState.mx || (fxState.mx = Array.from({ length: 8 }, fresh));
			st.forEach((d, x) => {
				d.y += d.s;
				if (d.y - d.len > 8) Object.assign(d, fresh());
				for (let i = 0; i < d.len; i++)
					put(
						buf,
						x,
						Math.floor(d.y) - i,
						i === 0 ? [1, 3] : [0, 3],
						i === 0 ? 1 : Math.max(0.3, 1 - i / d.len)
					);
			});
		},
		twinkle(buf) {
			let st = fxState.tw || (fxState.tw = []);
			for (let n = 0; n < 2; n++)
				if (Math.random() < 0.7)
					st.push({
						x: rnd(8),
						y: rnd(8),
						life: 4,
						max: 4,
						c: TW_COLORS[rnd(TW_COLORS.length)]
					});
			st = fxState.tw = st.filter((p) => {
				p.life--;
				if (p.life <= 0) return false;
				put(buf, p.x, p.y, p.c, p.life / p.max);
				return true;
			});
		},
		fire(buf) {
			const h =
				fxState.fire ||
				(fxState.fire = Array.from({ length: 8 }, () => Array(8).fill(0)));
			for (let x = 0; x < 8; x++) h[7][x] = 0.55 + Math.random() * 0.45;
			for (let y = 0; y < 7; y++)
				for (let x = 0; x < 8; x++) {
					const a = h[y + 1][Math.max(0, x - 1)],
						b = h[y + 1][x],
						c = h[y + 1][Math.min(7, x + 1)],
						d = h[Math.min(7, y + 2)][x];
					h[y][x] = Math.max(0, (a + b + c + d) / 4 - 0.2);
				}
			for (let y = 0; y < 8; y++)
				for (let x = 0; x < 8; x++) {
					const v = h[y][x];
					if (v < 0.15) continue;
					if (v < 0.35) put(buf, x, y, [3, 0], 0.34);
					else if (v < 0.55) put(buf, x, y, [3, 0], 1);
					else if (v < 0.75) put(buf, x, y, [3, 1], 1);
					else put(buf, x, y, [3, 3], 1);
				}
		},
		plasma(buf) {
			const t = tick * 0.25;
			for (let y = 0; y < 8; y++)
				for (let x = 0; x < 8; x++) {
					const v =
						Math.sin(x * 0.8 + t) +
						Math.sin(y * 0.8 + t * 1.3) +
						Math.sin((x + y) * 0.55 + t * 0.7);
					const idx = Math.max(
						0,
						Math.min(PLASMA.length - 1, Math.floor(((v + 3) / 6) * PLASMA.length))
					);
					put(buf, x, y, PALETTE[PLASMA[idx]], 1);
				}
		},
		ripple(buf) {
			const t = tick * 0.4;
			for (let y = 0; y < 8; y++)
				for (let x = 0; x < 8; x++) {
					const d = Math.hypot(x - 3.5, y - 3.5);
					for (let ring = 0; ring < 2; ring++) {
						const diff = Math.abs(d - ((t + ring * 3.5) % 7));
						if (diff < 0.9)
							put(buf, x, y, ring ? [0, 3] : [3, 0], 1 - (diff / 0.9) * 0.6);
					}
				}
		},
		scanner(buf) {
			const p = tick % 14,
				x = p < 8 ? p : 14 - p,
				dir = p < 7 ? 1 : -1;
			for (let y = 0; y < 8; y++) {
				put(buf, x, y, [3, 0], 1);
				put(buf, x - dir, y, [3, 0], 0.67);
				put(buf, x - 2 * dir, y, [3, 0], 0.34);
			}
		}
	};

	function makeFx() {
		const buf = new Array(64).fill(null);
		const fn = FX[fxInput.value];
		if (fn) fn(buf);
		return buf;
	}
	function fxPixel(p, lvl) {
		const r = Math.round((p.c[0] * p.k * lvl) / 3),
			g = Math.round((p.c[1] * p.k * lvl) / 3);
		return r || g ? [r, g] : null;
	}

	// ---------- Painting ----------
	const PULSE_CAPS = [3, 2, 1, 2];

	function paint(cols, sendToHardware, pos, fxOn) {
		const blinkOn = ((tick / 3) | 0) % 2 === 0;
		const fx = fxOn && fxInput.value !== "none" ? makeFx() : null;
		const fxLvl = hasText() ? 1 : brightLevel(); // dim FX behind text
		for (let col = 0; col < 8; col++) {
			const c = cols[pos + col];
			const base = baseRG(c, c ? c.ci : 0);
			const cap = c && c.pl ? PULSE_CAPS[(tick >> 1) % 4] : 3;
			const [r, g] = scaleRG(base[0], base[1], cap);
			const textVel = velocityFor(r, g),
				textCss = previewColor(r, g);
			const shift =
				c && c.wv
					? Math.round((Math.sin((pos + col) * 0.9 + tick * 0.5) - 1) / 2)
					: 0;
			const visible = c && (!c.bl || blinkOn);
			for (let row = 0; row < 8; row++) {
				const y = row - 1 - shift;
				const lit = Boolean(
					visible && y >= 0 && y < 7 && c.bits[y] && !(c.sp && Math.random() < 0.3)
				);
				let vel = 0,
					css = null;
				if (lit) {
					vel = textVel;
					css = textCss;
				} else if (fx && fx[row * 8 + col]) {
					const rg = fxPixel(fx[row * 8 + col], fxLvl);
					if (rg) {
						vel = velocityFor(rg[0], rg[1]);
						css = previewColor(rg[0], rg[1]);
					}
				}
				const cell = cells[row * 8 + col];
				cell.classList.toggle("lit", Boolean(css));
				cell.style.background = css || "#242633";
				cell.style.color = css || textCss;
				if (sendToHardware) sendPad(row, col, vel);
			}
		}
	}

	function renderFrame() {
		const cols = buildColumns(messageInput.value);
		const max = cols.length - 8;
		if (offset > max) offset = 0;
		const pos = dirInput.value === "-1" ? max - offset : offset;
		paint(cols, hwMode, pos, true);
		tick++;
		offset++;
		if (offset > max) {
			const fxOnly = fxInput.value !== "none" && !hasText();
			if (loopInput.value === "1" || fxOnly) offset = 0;
			else {
				stop();
				setStatus("Finished — played once.", "ok");
			}
		}
	}

	function renderPreviewOnly() {
		const cols = buildColumns(messageInput.value);
		paint(cols, false, Math.min(48, cols.length - 8), false); // 48 = first text column
	}

	function updateTextPreview() {
		textPreview.textContent = "";
		const toks = tokenize(messageInput.value);
		toks.forEach((t, i) => {
			const span = document.createElement("span");
			span.textContent = t.ch;
			const base = baseRG(t, i);
			const [r, g] = scaleRG(base[0], base[1]);
			span.style.color = previewColor(r, g);
			const cls = [
				t.bl && "blink",
				t.wv && "wave",
				t.pl && "pulse",
				t.sp && "spark"
			].filter(Boolean);
			if (cls.length) {
				span.className = cls.join(" ");
				if (t.wv) span.style.animationDelay = i * 0.07 + "s";
			}
			textPreview.appendChild(span);
		});
	}

	function insertTag(tag) {
		const el = messageInput;
		const v = el.value;
		const s = el.selectionStart ?? v.length;
		const e = el.selectionEnd ?? s;
		const open = "#" + tag + "#",
			close = "*" + tag + "*";
		el.value = v.slice(0, s) + open + v.slice(s, e) + close + v.slice(e);
		const caret = s === e ? s + open.length : e + open.length + close.length;
		el.focus();
		el.setSelectionRange(caret, caret);
		el.dispatchEvent(new Event("input"));
	}

	function buildChips() {
		const mk = (tag, label, title) => {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "chip";
			btn.dataset.tag = tag;
			btn.title = title;
			btn.textContent = label;
			chipsEl.appendChild(btn);
			return btn;
		};
		Object.keys(PALETTE).forEach((k) => {
			const [r, g] = PALETTE[k];
			mk(k, k, k + " · " + PALETTE_NAMES[k]).style.background = previewColor(r, g);
		});
		const rb = mk("R", "R", "Rainbow");
		rb.style.background =
			"linear-gradient(90deg," +
			RAINBOW.map((k) => previewColor(...PALETTE[k])).join(",") +
			")";
		mk("B", "B", "Blink").classList.add("fx", "blink");
		mk("W", "W", "Wave").classList.add("fx");
		mk("S", "S", "Sparkle").classList.add("fx");
		mk("P", "P", "Pulse").classList.add("fx");
	}

	function start(hw) {
		stop();
		if (hw && !selectedOutput()) {
			setStatus("Connect and select a MIDI output first.", "bad");
			return;
		}
		hwMode = hw;
		sent.fill(-1);
		offset = 0;
		tick = 0;
		fxReset();
		renderFrame();
		timer = window.setInterval(renderFrame, Number(speedInput.value));
		startBtn.disabled = true;
		previewBtn.disabled = true;
		stopBtn.disabled = false;
		setStatus(
			hw
				? "Marquee running on " + (selectedOutput().name || "MIDI output") + "."
				: "Preview running (no MIDI).",
			"ok"
		);
	}

	function stop() {
		if (timer) window.clearInterval(timer);
		timer = null;
		startBtn.disabled = !selectedOutput();
		previewBtn.disabled = false;
		stopBtn.disabled = true;
	}

	function clearLEDs() {
		stop();
		fxReset();
		const out = selectedOutput();
		if (out) out.send([0xb0, 0x00, 0x00]); // MK1 reset: turns all LEDs off
		sent.fill(-1);
		cells.forEach((cell) => {
			cell.classList.remove("lit");
			cell.style.background = "#242633";
		});
		setStatus(
			out ? "Grid cleared." : "Preview cleared. Connect MIDI to clear hardware.",
			out ? "ok" : ""
		);
	}

	// ---------- Draw mode ----------
	const frameLabel = document.getElementById("frameLabel");
	const drawPalette = document.getElementById("drawPalette");
	const mirrorBtn = document.getElementById("mirrorBtn");
	const playBtn = document.getElementById("playBtn");
	const importFile = document.getElementById("importFile");
	let frames = [new Array(64).fill(0)]; // each pad: 0 = off, 1-9 = palette colour
	let cur = 0,
		brush = 1,
		mirror = false,
		drawing = false,
		playTimer = null;
	const undoStack = [];

	function snapshot() {
		undoStack.push(JSON.stringify({ frames, cur }));
		if (undoStack.length > 50) undoStack.shift();
	}

	function drawRender() {
		const f = frames[cur];
		for (let i = 0; i < 64; i++) {
			let css = null,
				vel = 0;
			if (f[i]) {
				const [r0, g0] = PALETTE[f[i]];
				const [r, g] = scaleRG(r0, g0);
				css = previewColor(r, g);
				vel = velocityFor(r, g);
			}
			const cell = cells[i];
			cell.classList.toggle("lit", Boolean(css));
			cell.style.background = css || "#242633";
			cell.style.color = css || "#242633";
			sendPad(i >> 3, i & 7, vel);
		}
		frameLabel.textContent = cur + 1 + " / " + frames.length;
	}

	function setPad(idx, v) {
		const f = frames[cur];
		f[idx] = v;
		if (mirror) f[(idx >> 3) * 8 + (7 - (idx & 7))] = v;
	}

	function paintAt(e) {
		const el = document.elementFromPoint(e.clientX, e.clientY);
		const idx = cells.indexOf(el);
		if (idx < 0) return;
		setPad(idx, e.buttons === 2 ? 0 : brush);
		drawRender();
	}

	function editable() {
		return mode === "draw" && !playTimer;
	}

	function startPlay() {
		if (playTimer) window.clearInterval(playTimer);
		playTimer = window.setInterval(() => {
			cur = (cur + 1) % frames.length;
			drawRender();
		}, Number(speedInput.value));
		playBtn.textContent = "Stop animation";
	}
	function stopPlay() {
		if (playTimer) window.clearInterval(playTimer);
		playTimer = null;
		playBtn.textContent = "Play animation";
	}

	function setMode(m) {
		if (m === mode) return;
		stop();
		stopPlay();
		fxReset();
		mode = m;
		document
			.querySelectorAll(".mq")
			.forEach((el) => el.classList.toggle("hidden", m === "draw"));
		document
			.querySelectorAll(".dw")
			.forEach((el) => el.classList.toggle("hidden", m !== "draw"));
		document
			.querySelectorAll("#tabs .tab")
			.forEach((el) => el.classList.toggle("active", el.dataset.mode === m));
		grid.classList.toggle("drawing", m === "draw");
		if (m === "draw") {
			sent.fill(-1);
			drawRender();
			setStatus(
				selectedOutput()
					? "Draw mode — live on " + (selectedOutput().name || "MIDI output") + "."
					: "Draw mode — preview only. Connect MIDI to draw on the Launchpad.",
				selectedOutput() ? "ok" : ""
			);
		} else {
			renderPreviewOnly();
			setStatus("Marquee mode.", "");
		}
	}

	function buildDrawPalette() {
		const mk = (id, label, title, bg) => {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "chip";
			btn.dataset.brush = String(id);
			btn.title = title;
			btn.textContent = label;
			btn.style.background = bg;
			drawPalette.appendChild(btn);
		};
		Object.keys(PALETTE).forEach((k) => {
			const [r, g] = PALETTE[k];
			mk(Number(k), k, k + " · " + PALETTE_NAMES[k], previewColor(r, g));
		});
		mk(0, "✕", "Eraser", "#242633");
		markBrush();
	}
	function markBrush() {
		Array.from(drawPalette.children).forEach((btn) =>
			btn.classList.toggle("sel", Number(btn.dataset.brush) === brush)
		);
	}

	// Launchpad pads as input (notes row*16+col, columns 0-7 = the grid)
	function onMidiIn(e) {
		if (!editable()) return;
		const [st, note, vel] = e.data;
		if ((st & 0xf0) !== 0x90 || !vel) return;
		const row = note >> 4,
			col = note & 15;
		if (row > 7 || col > 7) return;
		const idx = row * 8 + col;
		snapshot();
		setPad(idx, frames[cur][idx] === brush ? 0 : brush);
		drawRender();
	}
	function bindInputs() {
		if (!midiAccess) return;
		midiAccess.inputs.forEach((inp) => {
			inp.onmidimessage = /launchpad/i.test(inp.name || "") ? onMidiIn : null;
		});
	}

	function validFrames(d) {
		return (
			d &&
			Array.isArray(d.frames) &&
			d.frames.length > 0 &&
			d.frames.length <= 200 &&
			d.frames.every(
				(f) =>
					Array.isArray(f) &&
					f.length === 64 &&
					f.every((v) => Number.isInteger(v) && v >= 0 && v <= 9)
			)
		);
	}

	document.getElementById("tabs").addEventListener("click", (e) => {
		const btn = e.target.closest("[data-mode]");
		if (btn) setMode(btn.dataset.mode);
	});
	drawPalette.addEventListener("click", (e) => {
		const btn = e.target.closest("[data-brush]");
		if (!btn) return;
		brush = Number(btn.dataset.brush);
		markBrush();
	});
	grid.addEventListener("pointerdown", (e) => {
		if (!editable()) return;
		snapshot();
		drawing = true;
		try {
			grid.setPointerCapture(e.pointerId);
		} catch (err) {}
		paintAt(e);
	});
	grid.addEventListener("pointermove", (e) => {
		if (drawing && editable()) paintAt(e);
	});
	["pointerup", "pointercancel"].forEach((ev) =>
		grid.addEventListener(ev, () => {
			drawing = false;
		})
	);
	grid.addEventListener("contextmenu", (e) => {
		if (mode === "draw") e.preventDefault();
	});

	mirrorBtn.addEventListener("click", () => {
		mirror = !mirror;
		mirrorBtn.textContent = "Mirror: " + (mirror ? "on" : "off");
	});
	document.getElementById("fillBtn").addEventListener("click", () => {
		if (!editable()) return;
		snapshot();
		frames[cur].fill(brush);
		drawRender();
	});
	document.getElementById("clearFrameBtn").addEventListener("click", () => {
		if (!editable()) return;
		snapshot();
		frames[cur].fill(0);
		drawRender();
	});
	document.getElementById("undoBtn").addEventListener("click", () => {
		if (!editable() || !undoStack.length) return;
		const st = JSON.parse(undoStack.pop());
		frames = st.frames;
		cur = Math.min(st.cur, frames.length - 1);
		drawRender();
	});
	document.getElementById("prevFrameBtn").addEventListener("click", () => {
		if (!editable()) return;
		cur = (cur - 1 + frames.length) % frames.length;
		drawRender();
	});
	document.getElementById("nextFrameBtn").addEventListener("click", () => {
		if (!editable()) return;
		cur = (cur + 1) % frames.length;
		drawRender();
	});
	document.getElementById("newFrameBtn").addEventListener("click", () => {
		if (!editable() || frames.length >= 200) return;
		snapshot();
		frames.splice(cur + 1, 0, new Array(64).fill(0));
		cur++;
		drawRender();
	});
	document.getElementById("copyFrameBtn").addEventListener("click", () => {
		if (!editable() || frames.length >= 200) return;
		snapshot();
		frames.splice(cur + 1, 0, frames[cur].slice());
		cur++;
		drawRender();
	});
	document.getElementById("delFrameBtn").addEventListener("click", () => {
		if (!editable()) return;
		snapshot();
		if (frames.length > 1) {
			frames.splice(cur, 1);
			cur = Math.min(cur, frames.length - 1);
		} else frames[0].fill(0);
		drawRender();
	});
	playBtn.addEventListener("click", () => {
		if (mode !== "draw") return;
		if (playTimer) stopPlay();
		else startPlay();
	});
	document.getElementById("exportBtn").addEventListener("click", () => {
		const blob = new Blob(
			[JSON.stringify({ app: "launchpad-mk1-draw", version: 1, frames })],
			{ type: "application/json" }
		);
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = "launchpad-drawing.json";
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	});
	document
		.getElementById("importBtn")
		.addEventListener("click", () => importFile.click());
	importFile.addEventListener("change", () => {
		const file = importFile.files && importFile.files[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			try {
				const d = JSON.parse(reader.result);
				if (!validFrames(d)) throw new Error("not a valid drawing file");
				snapshot();
				stopPlay();
				frames = d.frames;
				cur = 0;
				drawRender();
				setStatus("Imported " + frames.length + " frame(s).", "ok");
			} catch (err) {
				setStatus("Import failed: " + err.message, "bad");
			}
			importFile.value = "";
		};
		reader.readAsText(file);
	});
	buildDrawPalette();

	connectBtn.addEventListener("click", connectMIDI);
	startBtn.addEventListener("click", () => start(true));
	previewBtn.addEventListener("click", () => start(false));
	stopBtn.addEventListener("click", () => {
		const wasPreview = !hwMode;
		stop();
		if (wasPreview) renderPreviewOnly();
		setStatus("Marquee stopped.", "");
	});
	fxInput.addEventListener("change", () => {
		fxReset();
		if (!timer) renderPreviewOnly();
	});
	clearBtn.addEventListener("click", clearLEDs);
	outputSelect.addEventListener("change", () => {
		startBtn.disabled = !selectedOutput() || !!timer;
		if (mode === "draw") {
			sent.fill(-1);
			drawRender();
		}
	});
	speedInput.addEventListener("input", () => {
		document.getElementById("speedValue").textContent = speedInput.value + " ms";
		if (playTimer) startPlay();
		if (timer) {
			window.clearInterval(timer);
			timer = window.setInterval(renderFrame, Number(speedInput.value));
		}
	});
	brightnessInput.addEventListener("input", () => {
		document.getElementById("brightnessValue").textContent =
			brightnessInput.value + "%";
		if (mode === "draw") {
			drawRender();
			return;
		}
		updateTextPreview();
		if (!timer) renderPreviewOnly();
	});
	colorInput.addEventListener("change", () => {
		updateTextPreview();
		if (!timer) renderPreviewOnly();
	});
	messageInput.addEventListener("input", () => {
		updateTextPreview();
		if (!timer) {
			offset = 0;
			renderPreviewOnly();
		}
	});
	dirInput.addEventListener("change", () => {
		offset = 0;
		if (!timer) renderPreviewOnly();
	});
	chipsEl.addEventListener("mousedown", (e) => e.preventDefault()); // keep text selection
	chipsEl.addEventListener("click", (e) => {
		const btn = e.target.closest("button[data-tag]");
		if (btn) insertTag(btn.dataset.tag);
	});

	if (!("requestMIDIAccess" in navigator)) {
		setStatus("Web MIDI unsupported here. Use Chrome or Edge on desktop.", "bad");
	} else {
		setStatus("Ready. Click “Connect MIDI” to choose your Launchpad.");
	}
	buildChips();
	updateTextPreview();
	renderPreviewOnly();
})();