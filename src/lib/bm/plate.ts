/* ============================================================
   Bitcoin Magazine — the drawn plate.
   An article with no photograph of its own gets a plate drawn
   from its own data: the section picks the motif, the block the
   story was filed at seeds the drawing, so no two are the same.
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

const MOTIFS: Record<string, (r: () => number) => string> = {
	Markets: markets,
	Policy: policy,
	Technology: technology,
	Mining: mining,
	Culture: culture,
	Opinion: opinion,
	Learn: learn
};

/** The inside of the plate's <svg viewBox="0 0 1600 900">. Deterministic, so server and browser agree. */
export function plateSvg(cat: string, block: number): string {
	return (MOTIFS[cat] ?? news)(rng(block));
}
