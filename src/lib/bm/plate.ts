/* ============================================================
   Bitcoin Magazine — the drawn plate.
   An article with no photograph of its own gets a plate drawn
   from its own data: the section picks the motif (each section
   has two, alternated down its list), the block the story was
   filed at seeds the drawing, so no two are the same.
   Everything is SVG in a 1600 × 900 box, coloured only with the
   theme tokens (ink or paper, plus the orange accent). The middle
   of the box carries the motif, so it survives being cropped to a
   square thumbnail.
   ============================================================ */

const W = 1600, H = 900;
const FG = 'var(--fg)', AC = 'var(--accent)', BG = 'var(--card)';
const n = (v: number) => Math.round(v * 10) / 10;
// where the motif sits: left, middle or right of the part that survives a square crop
const place = (r: () => number) => [570, 800, 1030][Math.floor(r() * 3)];

// small seeded generator (mulberry32): the same block always draws the same plate
function rng(seed: number) {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Markets: a price line that stops at "now", with the last price ruled across. */
function markets(r: () => number) {
	const end = 1190, steps = 46;
	let y = 640 + r() * 60;
	const pts: [number, number][] = [];
	for (let i = 0; i <= steps; i++) {
		pts.push([n(-40 + (i * (end + 40)) / steps), n(y)]);
		y = Math.min(740, Math.max(190, y + (r() - 0.57) * 62));
	}
	const [lx, ly] = pts[pts.length - 1];
	const line = pts.map(([x, py], i) => `${i ? 'L' : 'M'}${x} ${py}`).join('');
	let out = '';
	for (let g = 180; g <= 780; g += 150) out += `<path d="M0 ${g}H${W}" style="stroke:${FG};stroke-opacity:.12;stroke-width:2.5;stroke-dasharray:4 14"/>`;
	for (let x = 60; x < W; x += 110) out += `<path d="M${x} 842v22" style="stroke:${FG};stroke-opacity:.3;stroke-width:2.5"/>`;
	out += `<path d="${line}L${lx} ${H}L-40 ${H}Z" style="fill:${AC};fill-opacity:.14"/>`;
	out += `<path d="M${lx} ${ly}H${W}" style="stroke:${AC};stroke-width:3;stroke-dasharray:14 12"/>`;
	out += `<path d="${line}" style="fill:none;stroke:${AC};stroke-width:7;stroke-linejoin:round;stroke-linecap:round"/>`;
	out += `<circle cx="${lx}" cy="${ly}" r="34" style="fill:${AC};fill-opacity:.22"/><circle cx="${lx}" cy="${ly}" r="15" style="fill:${AC}"/>`;
	return out;
}

/** Policy: a page of ruled text, some of it struck through, under a seal. */
function policy(r: () => number) {
	let out = '';
	for (let y = 118; y < 800; y += 62) {
		let x = 110 + (r() < 0.2 ? 70 : 0);
		const stop = 1490 - r() * 260;
		while (x < stop) {
			const w = 50 + r() * 190;
			const struck = r() < 0.1;
			out += `<rect x="${n(x)}" y="${y}" width="${n(Math.min(w, stop - x))}" height="${struck ? 22 : 14}" rx="2" style="fill:${FG};fill-opacity:${struck ? 0.78 : 0.16}"/>`;
			x += w + 24;
		}
	}
	const cx = place(r), cy = 450 + (r() - 0.5) * 120;
	const solid = r() < 0.5; // stamped in solid colour, or in outline
	out += `<circle cx="${cx}" cy="${n(cy)}" r="218" style="fill:${BG}"/>`;
	out += `<circle cx="${cx}" cy="${n(cy)}" r="196" style="fill:${solid ? AC : 'none'};stroke:${AC};stroke-width:8"/>`;
	out += `<circle cx="${cx}" cy="${n(cy)}" r="164" style="fill:none;stroke:${solid ? 'var(--on-accent)' : AC};stroke-width:3;stroke-dasharray:3 13"/>`;
	out += `<text x="${cx}" y="${n(cy + 92)}" text-anchor="middle" style="font:500 290px var(--serif);fill:${solid ? 'var(--on-accent)' : AC}">§</text>`;
	return out;
}

/** Technology: a field of bits, a few of them set. */
function technology(r: () => number) {
	let out = '';
	const pitch = 50;
	for (let row = 0; row < 18; row++)
		for (let col = 0; col < 32; col++) {
			const v = r();
			const cx = col * pitch + 25, cy = row * pitch + 25;
			const s = v < 0.3 ? 30 : 8;
			const fill = v < 0.045 ? `fill:${AC}` : `fill:${FG};fill-opacity:${v < 0.3 ? 0.55 : 0.16}`;
			out += `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="2" style="${fill}"/>`;
		}
	return out;
}

/** Mining: the search for a hash under the target, as rings swept from the centre. */
function mining(r: () => number) {
	const cx = place(r), cy = 450 + (r() - 0.5) * 160;
	const arc = (rad: number, from: number, len: number) => {
		const p = (a: number) => `${n(cx + rad * Math.cos(a))} ${n(cy + rad * Math.sin(a))}`;
		return `M${p(from)}A${rad} ${rad} 0 ${len > Math.PI ? 1 : 0} 1 ${p(from + len)}`;
	};
	const dial = 70 + (3 + Math.floor(r() * 4)) * 62 + 8;
	let out = '';
	for (let i = 0; i < 19; i++) out += `<circle cx="${cx}" cy="${n(cy)}" r="${70 + i * 62}" style="fill:none;stroke:${FG};stroke-opacity:.15;stroke-width:2.5"/>`;
	for (let a = 0; a < 360; a += 5) {
		const t = (a * Math.PI) / 180, long = a % 30 === 0;
		const r1 = dial, r2 = long ? dial + 28 : dial + 14;
		out += `<path d="M${n(cx + r1 * Math.cos(t))} ${n(cy + r1 * Math.sin(t))}L${n(cx + r2 * Math.cos(t))} ${n(cy + r2 * Math.sin(t))}" style="stroke:${FG};stroke-opacity:${long ? 0.5 : 0.25};stroke-width:3"/>`;
	}
	for (let i = 0; i < 5; i++) {
		const rad = 70 + Math.floor(r() * 9) * 62;
		out += `<path d="${arc(rad, r() * 6.28, 0.5 + r() * 1.6)}" style="fill:none;stroke:${FG};stroke-opacity:.6;stroke-width:7;stroke-linecap:round"/>`;
	}
	const hit = 70 + (2 + Math.floor(r() * 3)) * 62;
	out += `<path d="${arc(hit, r() * 6.28, 1.1 + r() * 1.4)}" style="fill:none;stroke:${AC};stroke-width:13;stroke-linecap:round"/>`;
	out += `<circle cx="${cx}" cy="${n(cy)}" r="${n(18 + r() * 26)}" style="fill:${AC}"/>`;
	return out;
}

/** Culture: three discs off the press — a flat colour, a keyline and a halftone — with registration marks. */
function culture(r: () => number) {
	const j = () => (r() - 0.5) * 70;
	const a = { x: 640 + j(), y: 430 + j(), r: 236 };
	const b = { x: 940 + j(), y: 400 + j(), r: 236 };
	const c = { x: 810 + j(), y: 580 + j(), r: 200 };
	let out = `<circle cx="${n(a.x)}" cy="${n(a.y)}" r="${a.r}" style="fill:${AC}"/>`;
	const pitch = 27;
	for (let y = c.y - c.r; y <= c.y + c.r; y += pitch)
		for (let x = c.x - c.r; x <= c.x + c.r; x += pitch) {
			const d = Math.hypot(x - c.x, y - c.y);
			if (d > c.r) continue;
			out += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(3.5 + 6.5 * (1 - d / c.r))}" style="fill:${FG};fill-opacity:.82"/>`;
		}
	out += `<circle cx="${n(b.x)}" cy="${n(b.y)}" r="${b.r}" style="fill:none;stroke:${FG};stroke-width:5"/>`;
	for (const [x, y] of [[150, 130], [1450, 770]]) {
		out += `<circle cx="${x}" cy="${y}" r="24" style="fill:none;stroke:${FG};stroke-opacity:.45;stroke-width:3"/>`;
		out += `<path d="M${x - 42} ${y}h84M${x} ${y - 42}v84" style="stroke:${FG};stroke-opacity:.45;stroke-width:3"/>`;
	}
	out += `<path d="M1390 130h120M1450 70v120M90 770h120M150 710v120" style="stroke:${FG};stroke-opacity:.2;stroke-width:3"/>`;
	return out;
}

/** Opinion: the quotation mark the column hangs from, over the rules of a column. */
function opinion(r: () => number) {
	let out = '';
	for (let y = 150; y < 820; y += 74) {
		const short = r() < 0.3;
		out += `<path d="M${short ? 260 : 120} ${y}H${n(1480 - r() * (short ? 500 : 160))}" style="stroke:${FG};stroke-opacity:.13;stroke-width:3"/>`;
	}
	// drawn rather than set in type, so it sits in the same place whatever font has loaded
	const mark = (x: number, y: number, s: number) =>
		`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-58 0-100-44-100-108 0-106 72-200 196-246l22 40c-70 34-108 78-116 132 62 0 104 38 104 90 0 54-44 92-106 92z" style="fill:${AC}"/>`;
	const x = place(r) - 110, s = 1.15 + r() * 0.45, y = 500 + s * 70 + (r() - 0.5) * 80;
	out += mark(n(x - s * 115), n(y), n(s)) + mark(n(x + s * 115), n(y), n(s));
	return out;
}

/** Learn: blocks in a chain, each pointing at the one before it. */
function learn(r: () => number) {
	const size = 210, gap = 100, cy = 380 + Math.floor(r() * 3) * 70, at = Math.floor(r() * 3) - 1;
	let out = `<path d="M0 ${cy}H${W}" style="stroke:${FG};stroke-opacity:.45;stroke-width:4"/>`;
	for (let i = -3; i <= 3; i++) {
		const x = 800 + i * (size + gap) - size / 2, y = cy - size / 2;
		const tip = i === at;
		out += `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="6" style="fill:${tip ? AC : BG};stroke:${tip ? AC : FG};stroke-opacity:${tip ? 1 : 0.55};stroke-width:4"/>`;
		const ink = tip ? 'fill:var(--on-accent);fill-opacity:.8' : `fill:${FG};fill-opacity:.3`;
		out += `<rect x="${x + 22}" y="${y + 22}" width="${size - 44}" height="26" rx="2" style="${ink}"/>`;
		const rows = 3 + Math.floor(r() * 3);
		for (let k = 0; k < rows; k++) out += `<rect x="${x + 22}" y="${y + 72 + k * 24}" width="${n(60 + r() * (size - 104))}" height="9" rx="2" style="${ink}"/>`;
		out += `<circle cx="${x}" cy="${cy}" r="9" style="fill:${tip ? AC : FG}"/>`;
	}
	for (let x = 40; x < W; x += 80) out += `<path d="M${x} 790v16M${x} 94v16" style="stroke:${FG};stroke-opacity:.2;stroke-width:3"/>`;
	return out;
}

/** Anything else (News): the columns of a front page. */
function news(r: () => number) {
	let out = `<rect x="110" y="120" width="${n(700 + r() * 500)}" height="46" rx="2" style="fill:${FG};fill-opacity:.8"/><path d="M110 210H1490" style="stroke:${AC};stroke-width:6"/>`;
	for (let col = 0; col < 4; col++)
		for (let y = 260; y < 800; y += 34) {
			const x = 110 + col * 356;
			out += `<rect x="${x}" y="${y}" width="${n(200 + r() * 112)}" height="12" rx="2" style="fill:${FG};fill-opacity:.16"/>`;
		}
	return out;
}

/* ---------- the second motif of each section ----------
   A section list is mostly one section, so one motif per section made a column of
   near-identical plates. Each section below has a second drawing of the same subject;
   bm-articles.ts alternates the two down a section's list (Article.motif). */

/** Markets, second: the day's flows as bars about a zero line, the latest one ruled across. */
function marketsBars(r: () => number) {
	const zero = 500 + (r() - 0.5) * 80, pitch = 58, last = 18;
	let out = '';
	for (let g = 140; g <= 800; g += 165) out += `<path d="M0 ${g}H${W}" style="stroke:${FG};stroke-opacity:.1;stroke-width:2.5;stroke-dasharray:4 14"/>`;
	let v = (r() - 0.5) * 200, top = zero;
	for (let i = 0; i < 28; i++) {
		const x = 36 + i * pitch;
		if (i > last) { out += `<rect x="${x}" y="${n(zero - 5)}" width="34" height="10" rx="2" style="fill:${FG};fill-opacity:.16"/>`; continue; }
		v = Math.max(-250, Math.min(330, v * 0.55 + (r() - 0.42) * 300));
		if (i === last) v = 190 + r() * 140; // the session being written about closes up
		const h = Math.max(14, Math.abs(v)), y = v >= 0 ? zero - h : zero;
		if (i === last) top = y;
		out += `<rect x="${x}" y="${n(y)}" width="34" height="${n(h)}" rx="3" style="fill:${i === last ? AC : FG};fill-opacity:${i === last ? 1 : v >= 0 ? 0.6 : 0.24}"/>`;
	}
	out += `<path d="M0 ${n(zero)}H${W}" style="stroke:${FG};stroke-opacity:.5;stroke-width:3"/>`;
	out += `<path d="M${36 + last * pitch + 34} ${n(top)}H${W}" style="stroke:${AC};stroke-width:3;stroke-dasharray:14 12"/>`;
	return out;
}

/** Policy, second: the front of the house where the rules are made, one column picked out. */
function policyHall(r: () => number) {
	const cx = 800 + Math.floor(r() * 3 - 1) * 70, cols = 5 + Math.floor(r() * 3), half = 380;
	const lit = Math.floor(r() * cols), apex = 150 + r() * 70, solid = r() < 0.5;
	let out = '';
	for (let y = 800; y < H; y += 30) out += `<path d="M0 ${y}H${W}" style="stroke:${FG};stroke-opacity:.12;stroke-width:2.5"/>`;
	out += `<path d="M${cx - half - 40} 372L${cx} ${n(apex)}L${cx + half + 40} 372Z" style="fill:${BG};stroke:${FG};stroke-opacity:.7;stroke-width:6;stroke-linejoin:round"/>`;
	out += `<circle cx="${cx}" cy="${n(apex + (372 - apex) * 0.62)}" r="38" style="fill:${solid ? AC : 'none'};stroke:${AC};stroke-width:7"/>`;
	out += `<rect x="${cx - half - 40}" y="372" width="${half * 2 + 80}" height="34" style="fill:${FG};fill-opacity:.8"/>`;
	const cw = 54, gap = (half * 2 - cw) / (cols - 1);
	for (let i = 0; i < cols; i++) {
		const x = cx - half + i * gap, on = i === lit;
		out += `<rect x="${n(x - 8)}" y="406" width="${cw + 16}" height="16" style="fill:${on ? AC : FG};fill-opacity:${on ? 1 : 0.55}"/>`;
		out += `<rect x="${n(x)}" y="422" width="${cw}" height="270" style="fill:${on ? AC : FG};fill-opacity:${on ? 1 : 0.2}"/>`;
		for (let f = 1; f < 4; f++) out += `<path d="M${n(x + (f * cw) / 4)} 430V684" style="stroke:${on ? 'var(--on-accent)' : FG};stroke-opacity:${on ? 0.35 : 0.3};stroke-width:2.5"/>`;
		out += `<rect x="${n(x - 8)}" y="692" width="${cw + 16}" height="16" style="fill:${on ? AC : FG};fill-opacity:${on ? 1 : 0.55}"/>`;
	}
	for (let k = 0; k < 3; k++) out += `<rect x="${cx - half - 40 - k * 44}" y="${708 + k * 28}" width="${half * 2 + 80 + k * 88}" height="28" style="fill:${BG};stroke:${FG};stroke-opacity:.45;stroke-width:3"/>`;
	return out;
}

/** Technology, second: nodes and the channels between them, one route lit. */
function technologyNet(r: () => number) {
	const colsN = 9, rowsN = 5, px = 200, py = 180;
	const at: [number, number][][] = [];
	for (let c = 0; c < colsN; c++) {
		at.push([]);
		for (let w = 0; w < rowsN; w++) at[c].push([n(c * px + (r() - 0.5) * 90), n(90 + w * py + (r() - 0.5) * 80)]);
	}
	const edge = (a: [number, number], b: [number, number], style: string) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" style="${style}"/>`;
	const thin = `stroke:${FG};stroke-opacity:.32;stroke-width:3.5`;
	let out = '';
	for (let c = 0; c < colsN; c++)
		for (let w = 0; w < rowsN; w++) {
			if (c + 1 < colsN && r() < 0.72) out += edge(at[c][w], at[c + 1][w], thin);
			if (w + 1 < rowsN && r() < 0.5) out += edge(at[c][w], at[c][w + 1], thin);
			if (c + 1 < colsN && w + 1 < rowsN && r() < 0.28) out += edge(at[c][w], at[c + 1][w + 1], thin);
		}
	// the route: one hop per column, drifting a row at a time
	let row = 1 + Math.floor(r() * 3);
	const route: [number, number][] = [];
	for (let c = 0; c < colsN; c++) {
		route.push(at[c][row]);
		row = Math.max(0, Math.min(rowsN - 1, row + Math.floor(r() * 3) - 1));
	}
	out += `<path d="${route.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')}" style="fill:none;stroke:${AC};stroke-width:8;stroke-linejoin:round;stroke-linecap:round"/>`;
	for (const col of at) for (const [x, y] of col) out += `<circle cx="${x}" cy="${y}" r="17" style="fill:${BG};stroke:${FG};stroke-opacity:.7;stroke-width:6"/>`;
	for (const [x, y] of route) out += `<circle cx="${x}" cy="${y}" r="24" style="fill:${AC}"/>`;
	return out;
}

/** Mining, second: a wall of machines with their fans, one of them holding the block. */
function miningRacks(r: () => number) {
	const pw = 290, ph = 290, w = 250, h = 250, shift = Math.floor(r() * 3 - 1) * 60;
	const hitC = 2 + Math.floor(r() * 2), hitR = Math.floor(r() * 3);
	let out = '';
	for (let c = 0; c < 6; c++)
		for (let w2 = 0; w2 < 3; w2++) {
			const cx = 800 + shift + (c - 2.5) * pw, cy = 450 + (w2 - 1) * ph;
			const hit = c === hitC && w2 === hitR, off = !hit && r() < 0.16, turn = r() * 90;
			const ink = hit ? `stroke:${AC}` : `stroke:${FG};stroke-opacity:${off ? 0.18 : 0.55}`;
			out += `<rect x="${n(cx - w / 2)}" y="${n(cy - h / 2)}" width="${w}" height="${h}" rx="10" style="fill:${hit ? AC : BG};fill-opacity:${hit ? 0.14 : 1};${ink};stroke-width:${hit ? 7 : 4}"/>`;
			out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="92" style="fill:none;${ink};stroke-width:${hit ? 9 : 5}"/>`;
			for (let b = 0; b < 3; b++) {
				const t = ((turn + b * 120) * Math.PI) / 180;
				out += `<path d="M${n(cx + 24 * Math.cos(t))} ${n(cy + 24 * Math.sin(t))}L${n(cx + 78 * Math.cos(t + 0.5))} ${n(cy + 78 * Math.sin(t + 0.5))}" style="${ink};stroke-width:${hit ? 16 : 12};stroke-linecap:round"/>`;
			}
			out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${hit ? 24 : 16}" style="fill:${hit ? AC : FG};fill-opacity:${hit ? 1 : off ? 0.18 : 0.55}"/>`;
			for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out += `<circle cx="${n(cx + dx * 104)}" cy="${n(cy + dy * 104)}" r="6" style="fill:${hit ? AC : FG};fill-opacity:${hit ? 1 : 0.3}"/>`;
		}
	return out;
}

/** Opinion, second: a statement and its answer, as two speech balloons over the column's rules. */
function opinionBalloons(r: () => number) {
	let out = '';
	for (let y = 150; y < 820; y += 74) {
		const short = r() < 0.3;
		out += `<path d="M${short ? 260 : 120} ${y}H${n(1480 - r() * (short ? 500 : 160))}" style="stroke:${FG};stroke-opacity:.13;stroke-width:3"/>`;
	}
	const cx = place(r), flip = r() < 0.5 ? -1 : 1, lift = (r() - 0.5) * 60;
	// a rounded balloon with its tail at the bottom, towards `dir`
	const balloon = (x: number, y: number, w: number, h: number, dir: number, style: string) => {
		const t = dir < 0 ? x + 120 : x + w - 120, rad = 44;
		return `<path d="M${n(x + rad)} ${n(y)}H${n(x + w - rad)}a${rad} ${rad} 0 0 1 ${rad} ${rad}V${n(y + h - rad)}a${rad} ${rad} 0 0 1 -${rad} ${rad}H${n(t + 44)}L${n(t + dir * 56)} ${n(y + h + 84)}L${n(t - 44)} ${n(y + h)}H${n(x + rad)}a${rad} ${rad} 0 0 1 -${rad} -${rad}V${n(y + rad)}a${rad} ${rad} 0 0 1 ${rad} -${rad}Z" style="${style}"/>`;
	};
	const ax = cx - 190 + flip * -120, ay = 190 + lift, bx = cx - 190 + flip * 120, by = 430 + lift;
	out += balloon(ax, ay, 420, 250, -flip, `fill:${AC}`);
	for (let k = 0; k < 3; k++) out += `<rect x="${n(ax + 52)}" y="${n(ay + 62 + k * 50)}" width="${n(k === 2 ? 150 + r() * 120 : 316)}" height="18" rx="3" style="fill:var(--on-accent);fill-opacity:.8"/>`;
	out += balloon(bx, by, 380, 210, flip, `fill:${BG};stroke:${FG};stroke-opacity:.8;stroke-width:6;stroke-linejoin:round`);
	for (let k = 0; k < 2; k++) out += `<rect x="${n(bx + 50)}" y="${n(by + 66 + k * 50)}" width="${n(k ? 120 + r() * 120 : 280)}" height="16" rx="3" style="fill:${FG};fill-opacity:.45"/>`;
	return out;
}

/** Learn, second: a merkle tree, the path from one transaction up to the root picked out. */
function learnTree(r: () => number) {
	const cx = 800, leaves = 8, gap = 122, ys = [700, 530, 360, 190], leaf = Math.floor(r() * leaves);
	const x = (lvl: number, i: number) => cx + (i - (leaves / 2 ** lvl - 1) / 2) * gap * 2 ** lvl;
	let lines = '', boxes = '';
	for (let lvl = 0; lvl < 4; lvl++) {
		const count = leaves / 2 ** lvl, size = 64 + lvl * 14;
		for (let i = 0; i < count; i++) {
			const on = leaf >> lvl === i, sib = !on && (leaf >> lvl) >> 1 === i >> 1 && lvl < 3;
			if (lvl < 3) lines += `<path d="M${x(lvl, i)} ${ys[lvl]}L${x(lvl + 1, i >> 1)} ${ys[lvl + 1]}" style="stroke:${on ? AC : FG};stroke-opacity:${on ? 1 : 0.4};stroke-width:${on ? 8 : 4}"/>`;
			boxes += `<rect x="${x(lvl, i) - size / 2}" y="${ys[lvl] - size / 2}" width="${size}" height="${size}" rx="6" style="fill:${on ? AC : BG};stroke:${on ? AC : FG};stroke-opacity:${on ? 1 : sib ? 0.95 : 0.5};stroke-width:${sib ? 7 : 4}"/>`;
			const ink = on ? 'fill:var(--on-accent);fill-opacity:.8' : `fill:${FG};fill-opacity:.3`;
			boxes += `<rect x="${x(lvl, i) - size / 2 + 14}" y="${ys[lvl] - 14}" width="${size - 28}" height="9" rx="2" style="${ink}"/><rect x="${x(lvl, i) - size / 2 + 14}" y="${ys[lvl] + 5}" width="${n((size - 28) * (0.4 + r() * 0.5))}" height="9" rx="2" style="${ink}"/>`;
		}
	}
	let out = '';
	for (let tx = 40; tx < W; tx += 80) out += `<path d="M${tx} 800v16M${tx} 84v16" style="stroke:${FG};stroke-opacity:.2;stroke-width:3"/>`;
	// the rest of the block's transactions, running off either side
	for (const side of [-1, 1]) for (let k = 1; k <= 3; k++) out += `<rect x="${x(0, side < 0 ? 0 : 7) + side * k * gap - 32}" y="${ys[0] - 32}" width="64" height="64" rx="6" style="fill:none;stroke:${FG};stroke-opacity:${n(0.3 - k * 0.07)};stroke-width:4"/>`;
	return out + lines + boxes;
}

/** Each section's motifs: the first is the original, the second its alternate. */
const MOTIFS: Record<string, ((r: () => number) => string)[]> = {
	Markets: [markets, marketsBars],
	Policy: [policy, policyHall],
	Technology: [technology, technologyNet],
	Mining: [mining, miningRacks],
	Culture: [culture],
	Opinion: [opinion, opinionBalloons],
	Learn: [learn, learnTree]
};

/** The inside of the plate's <svg viewBox="0 0 1600 900">. Deterministic, so server and browser agree.
 *  `motif` picks which of the section's drawings to use (it wraps, so any number is safe). */
export function plateSvg(cat: string, block: number, motif = 0): string {
	const set = MOTIFS[cat] ?? [news];
	return set[motif % set.length](rng(block));
}
